-- MOBIUS · 0001_init.sql
-- Owner: Track 1 (Data Core & Provenance)
-- Baseline schema: provenance, inventory, classification and calculation groups.
-- Method rules are enforced here (ADR 0002), not in application code.

BEGIN;

CREATE EXTENSION IF NOT EXISTS pgcrypto;     -- gen_random_uuid(), digest()
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";  -- uuid_generate_v5()

CREATE SCHEMA IF NOT EXISTS mobius;
SET search_path = mobius, public;

-- ---------------------------------------------------------------------------
-- Deterministic IDs (UUIDv5) for records mapped to openLCA.
-- Namespace is fixed for the project; never change it.
-- ---------------------------------------------------------------------------
CREATE FUNCTION mobius_namespace() RETURNS uuid
LANGUAGE sql IMMUTABLE AS $$ SELECT '6d6f6269-7573-4c43-a000-000000000001'::uuid $$;

CREATE FUNCTION mobius_uuid5(natural_key text) RETURNS uuid
LANGUAGE sql IMMUTABLE STRICT AS $$ SELECT uuid_generate_v5(mobius_namespace(), natural_key) $$;

-- ---------------------------------------------------------------------------
-- Enumerations
-- ---------------------------------------------------------------------------
CREATE TYPE source_type        AS ENUM ('government', 'peer_reviewed', 'industry', 'manufacturer', 'team');
CREATE TYPE verification       AS ENUM ('verified', 'unverified');
CREATE TYPE origin             AS ENUM ('india', 'foreign_or_generic');
CREATE TYPE transformation     AS ENUM ('none', 'derived', 'adapted');
CREATE TYPE estimation_basis   AS ENUM ('measured', 'estimated');
CREATE TYPE publication_status AS ENUM ('draft', 'reviewed', 'published', 'placeholder');
CREATE TYPE version_status     AS ENUM ('draft', 'published', 'retired');
CREATE TYPE boundary_tag       AS ENUM ('combustion_only', 'well_to_tank', 'well_to_wheel',
                                        'cradle_to_gate', 'gate_to_gate', 'cradle_to_grave', 'end_of_life');
CREATE TYPE gas_basis          AS ENUM ('co2', 'co2e');
CREATE TYPE exchange_direction AS ENUM ('input', 'output');
CREATE TYPE source_role        AS ENUM ('primary', 'supporting', 'rejected_alternative');
CREATE TYPE lca_stage          AS ENUM ('materials', 'components', 'assembly', 'distribution',
                                        'use', 'maintenance', 'end_of_life');
CREATE TYPE functional_unit    AS ENUM ('vehicle_km', 'passenger_km', 'tonne_km');
CREATE TYPE tier               AS ENUM ('A', 'B', 'C');
CREATE TYPE run_status         AS ENUM ('queued', 'running', 'succeeded', 'failed');
CREATE TYPE engine_kind        AS ENUM ('openlca-ipc', 'numpy-fallback');

-- ===========================================================================
-- Group 1 · Provenance
-- ===========================================================================
CREATE TABLE licence (
    id                          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    code                        text NOT NULL UNIQUE,           -- e.g. 'CC0-1.0', 'GOI-PUBLICATION'
    original_licence            text NOT NULL,
    may_store_values            boolean NOT NULL,
    may_transform_values        boolean NOT NULL,
    may_redistribute_values     boolean NOT NULL,
    may_redistribute_documents  boolean NOT NULL,
    attribution                 text NOT NULL,
    reviewed_on                 date NOT NULL,
    notes                       text
);

CREATE TABLE source (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    citation_key    text NOT NULL UNIQUE,                       -- e.g. 'cea-co2-v22'
    title           text NOT NULL,
    publisher       text,
    source_type     source_type NOT NULL,
    edition         text,                                       -- e.g. 'V22.0'
    published_on    date,
    url             text,
    doi             text,
    licence_id      uuid NOT NULL REFERENCES licence(id),       -- V12: no source without a licence
    accessed_on     date,
    created_at      timestamptz NOT NULL DEFAULT now()
);

-- Preserved original document. The file itself lives outside git (data/sources/).
CREATE TABLE source_document (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    source_id       uuid NOT NULL REFERENCES source(id),
    sha256          char(64) NOT NULL UNIQUE CHECK (sha256 ~ '^[0-9a-f]{64}$'),
    storage_path    text NOT NULL,
    media_type      text NOT NULL,
    preserved_on    date NOT NULL DEFAULT current_date
);

CREATE TABLE dataset_version (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    label           text NOT NULL UNIQUE,                       -- e.g. 'seed-v0.1'
    status          version_status NOT NULL DEFAULT 'draft',
    parent_id       uuid REFERENCES dataset_version(id),
    change_log      text,
    published_at    timestamptz,
    published_by    text,
    created_at      timestamptz NOT NULL DEFAULT now(),
    CHECK ((status = 'draft') = (published_at IS NULL))
);

CREATE TABLE audit_log (
    id              bigserial PRIMARY KEY,
    at              timestamptz NOT NULL DEFAULT now(),
    actor           text NOT NULL DEFAULT current_user,
    table_name      text NOT NULL,
    operation       text NOT NULL,
    row_id          text,
    outcome         text NOT NULL,                              -- 'rejected' | 'ok'
    detail          jsonb
);

-- ===========================================================================
-- Group 2 · Inventory
-- ===========================================================================
CREATE TABLE unit_family (
    id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    dataset_version_id  uuid NOT NULL REFERENCES dataset_version(id),
    code                text NOT NULL,                          -- 'mass', 'energy', 'distance', ...
    reference_unit      text NOT NULL,
    UNIQUE (dataset_version_id, code)
);

CREATE TABLE unit (
    id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    dataset_version_id  uuid NOT NULL REFERENCES dataset_version(id),
    family_id           uuid NOT NULL REFERENCES unit_family(id),
    symbol              text NOT NULL,
    factor_to_reference double precision NOT NULL CHECK (factor_to_reference > 0),
    UNIQUE (dataset_version_id, symbol)
);

CREATE TABLE process (
    id                  uuid PRIMARY KEY,                       -- UUIDv5, see mobius_uuid5()
    dataset_version_id  uuid NOT NULL REFERENCES dataset_version(id),
    code                text NOT NULL,
    name                text NOT NULL,
    stage               lca_stage,
    boundary            boundary_tag NOT NULL,
    gas_basis           gas_basis NOT NULL,
    gwp_set             text,                                   -- required when gas_basis = 'co2e'
    embeds_electricity  boolean NOT NULL DEFAULT false,
    geography           text NOT NULL,
    reference_year      integer,
    -- six independent quality fields (docs/data-quality.md)
    source_type         source_type NOT NULL,
    verification        verification NOT NULL DEFAULT 'unverified',
    origin              origin NOT NULL,
    origin_geography    text,
    origin_year         integer,
    transformation      transformation NOT NULL DEFAULT 'none',
    transformation_note text,
    estimation_basis    estimation_basis NOT NULL,
    estimation_method   text,
    publication_status  publication_status NOT NULL DEFAULT 'draft',
    allocation          jsonb,                                  -- co-product allocation factors (never in exchange_source)
    UNIQUE (dataset_version_id, code),
    CHECK (gas_basis = 'co2' OR gwp_set IS NOT NULL),
    CHECK (transformation = 'none' OR transformation_note IS NOT NULL),
    CHECK (estimation_basis = 'measured' OR estimation_method IS NOT NULL)
);

CREATE TABLE exchange (
    id                  uuid PRIMARY KEY,
    process_id          uuid NOT NULL REFERENCES process(id),
    direction           exchange_direction NOT NULL,
    flow_code           text NOT NULL,
    is_reference        boolean NOT NULL DEFAULT false,
    is_elementary       boolean NOT NULL DEFAULT false,
    amount              double precision NOT NULL,
    unit_id             uuid NOT NULL REFERENCES unit(id),
    provider_id         uuid REFERENCES process(id),
    is_cutoff           boolean NOT NULL DEFAULT false,
    cutoff_reason       text,
    CHECK (NOT is_reference OR direction = 'output'),
    -- V3: every technosphere input has a provider or an explicit cut-off
    CHECK (direction = 'output' OR is_elementary OR provider_id IS NOT NULL OR is_cutoff),
    CHECK (NOT is_cutoff OR cutoff_reason IS NOT NULL)
);
-- One reference output per process
CREATE UNIQUE INDEX exchange_one_reference ON exchange (process_id) WHERE is_reference;

CREATE TABLE exchange_source (
    exchange_id         uuid NOT NULL REFERENCES exchange(id),
    source_id           uuid NOT NULL REFERENCES source(id),
    role                source_role NOT NULL,
    attribution_weight  double precision CHECK (attribution_weight BETWEEN 0 AND 1),
    locator             text NOT NULL,                          -- page / table / figure
    source_document_id  uuid REFERENCES source_document(id),
    reported_value      double precision,
    reported_unit       text,
    rejection_reason    text,
    PRIMARY KEY (exchange_id, source_id, role),
    CHECK (role <> 'rejected_alternative' OR rejection_reason IS NOT NULL)
);

CREATE TABLE parameter (
    id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    dataset_version_id  uuid NOT NULL REFERENCES dataset_version(id),
    code                text NOT NULL,                          -- 'lifetime_km', 'eta_chg', 'lambda_td', ...
    description         text NOT NULL,
    unit_symbol         text NOT NULL,
    base_value          double precision NOT NULL,
    low_value           double precision,
    high_value          double precision,
    distribution        text,                                   -- 'lognormal' | 'normal_trunc' | 'triangular' | 'uniform'
    source_id           uuid REFERENCES source(id),
    locator             text,
    assumption_note     text,
    publication_status  publication_status NOT NULL DEFAULT 'draft',
    UNIQUE (dataset_version_id, code),
    CHECK (source_id IS NOT NULL OR assumption_note IS NOT NULL),
    CHECK (low_value IS NULL OR high_value IS NULL OR low_value <= high_value)
);

-- ===========================================================================
-- Group 3 · Classification
-- ===========================================================================
CREATE TABLE segment (
    code                text PRIMARY KEY,                       -- '2W', '3W', 'CAR', 'BUS', 'LGV', 'MHGV'
    name                text NOT NULL,
    regulatory_codes    text[] NOT NULL,                        -- CMVR / AIS-053
    tier                tier NOT NULL,
    sort_order          integer NOT NULL
);

CREATE TABLE subcategory (
    code                text PRIMARY KEY,
    segment_code        text NOT NULL REFERENCES segment(code),
    parent_code         text REFERENCES subcategory(code),
    name                text NOT NULL,
    functional_unit     functional_unit NOT NULL,
    is_leaf             boolean NOT NULL DEFAULT true
);

CREATE TABLE powertrain (
    code                text PRIMARY KEY,
    name                text NOT NULL,
    sort_order          integer NOT NULL
);

CREATE TABLE category_powertrain (
    subcategory_code    text NOT NULL REFERENCES subcategory(code),
    powertrain_code     text NOT NULL REFERENCES powertrain(code),
    tier                tier NOT NULL DEFAULT 'C',
    status_note         text,
    PRIMARY KEY (subcategory_code, powertrain_code)
);

CREATE TABLE category_profile (
    subcategory_code    text NOT NULL REFERENCES subcategory(code),
    powertrain_code     text NOT NULL REFERENCES powertrain(code),
    required_parameters text[] NOT NULL,
    composition_template jsonb,
    concerns            text,
    PRIMARY KEY (subcategory_code, powertrain_code),
    FOREIGN KEY (subcategory_code, powertrain_code)
        REFERENCES category_powertrain(subcategory_code, powertrain_code)
);

CREATE TABLE vehicle_variant (
    id                  uuid PRIMARY KEY,
    dataset_version_id  uuid NOT NULL REFERENCES dataset_version(id),
    subcategory_code    text NOT NULL,
    powertrain_code     text NOT NULL,
    sub_type            text,                                   -- chemistry / blend / hybrid degree
    model               text NOT NULL,
    variant             text NOT NULL,
    model_year          integer,
    kerb_weight_kg      double precision CHECK (kerb_weight_kg > 0),
    use_profile         text NOT NULL DEFAULT 'private_mixed',
    -- V13: pair must be valid
    FOREIGN KEY (subcategory_code, powertrain_code)
        REFERENCES category_powertrain(subcategory_code, powertrain_code)
);

CREATE TABLE vehicle_composition (
    id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    variant_id          uuid NOT NULL REFERENCES vehicle_variant(id),
    material_process_id uuid NOT NULL REFERENCES process(id),
    component           text NOT NULL,
    mass_kg             double precision NOT NULL CHECK (mass_kg >= 0),
    mass_low_kg         double precision,
    mass_high_kg        double precision,
    basis               estimation_basis NOT NULL,
    origin              origin NOT NULL,
    method_note         text,
    CHECK (basis = 'measured' OR method_note IS NOT NULL)
);

-- ===========================================================================
-- Group 4 · Calculation
-- ===========================================================================
CREATE TABLE calc_run (
    id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    dataset_version_id  uuid NOT NULL REFERENCES dataset_version(id),
    variant_id          uuid NOT NULL REFERENCES vehicle_variant(id),
    snapshot            jsonb NOT NULL,
    snapshot_hash       char(64) NOT NULL CHECK (snapshot_hash ~ '^[0-9a-f]{64}$'),
    engine              engine_kind NOT NULL,
    status              run_status NOT NULL DEFAULT 'queued',
    error               jsonb,
    created_at          timestamptz NOT NULL DEFAULT now(),
    finished_at         timestamptz
);
CREATE INDEX calc_run_snapshot_hash ON calc_run (snapshot_hash);

CREATE TABLE result (
    id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    run_id              uuid NOT NULL UNIQUE REFERENCES calc_run(id),
    total_kg_co2e       double precision NOT NULL,
    eol_credit_kg_co2e  double precision NOT NULL DEFAULT 0 CHECK (eol_credit_kg_co2e <= 0),
    quality_shares      jsonb NOT NULL,
    created_at          timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE result_stage (
    result_id           uuid NOT NULL REFERENCES result(id),
    stage               lca_stage NOT NULL,
    kg_co2e             double precision NOT NULL,
    PRIMARY KEY (result_id, stage)
);

CREATE TABLE correction (
    id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    code                text NOT NULL UNIQUE,                   -- 'C-001'
    found_on            date NOT NULL,
    old_dataset_version_id uuid REFERENCES dataset_version(id),
    new_dataset_version_id uuid REFERENCES dataset_version(id),
    item                text NOT NULL,
    problem             text NOT NULL,
    evidence            text NOT NULL,
    resolution          text,
    affected_run_ids    uuid[] NOT NULL DEFAULT '{}'
);

-- ===========================================================================
-- Immutability (V5) and append-only results (V9, V18)
-- ===========================================================================
CREATE FUNCTION is_published(version_id uuid) RETURNS boolean
LANGUAGE sql STABLE AS $$
    SELECT EXISTS (SELECT 1 FROM mobius.dataset_version WHERE id = version_id AND status <> 'draft')
$$;

CREATE FUNCTION reject_change(tbl text, op text, rid text, msg text) RETURNS void
LANGUAGE plpgsql AS $$
BEGIN
    -- Logged via a separate transaction is not possible in plain plpgsql; log to the server log
    -- and raise. The API also writes an audit_log row when it receives this error.
    RAISE EXCEPTION 'PUBLISHED_IMMUTABLE: % on %(%) rejected: %', op, tbl, rid, msg
        USING ERRCODE = 'check_violation';
END $$;

-- dataset_version: only draft → published/retired transitions; nothing changes after publication
CREATE FUNCTION trg_dataset_version_guard() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
    IF TG_OP = 'DELETE' THEN
        IF OLD.status <> 'draft' THEN
            PERFORM reject_change('dataset_version', TG_OP, OLD.id::text, 'published versions cannot be deleted');
        END IF;
        RETURN OLD;
    END IF;
    IF OLD.status = 'published' AND NOT (NEW.status = 'retired'
            AND (to_jsonb(NEW) - 'status') = (to_jsonb(OLD) - 'status')) THEN
        PERFORM reject_change('dataset_version', TG_OP, OLD.id::text, 'published versions are immutable');
    END IF;
    IF OLD.status = 'retired' THEN
        PERFORM reject_change('dataset_version', TG_OP, OLD.id::text, 'retired versions are immutable');
    END IF;
    IF OLD.status = 'draft' AND NEW.status = 'published' THEN
        -- No PLACEHOLDER may be published
        IF EXISTS (SELECT 1 FROM mobius.process
                   WHERE dataset_version_id = NEW.id AND publication_status = 'placeholder')
           OR EXISTS (SELECT 1 FROM mobius.parameter
                   WHERE dataset_version_id = NEW.id AND publication_status = 'placeholder') THEN
            RAISE EXCEPTION 'PLACEHOLDER_PRESENT: version % contains PLACEHOLDER rows', NEW.label
                USING ERRCODE = 'check_violation';
        END IF;
        NEW.published_at := coalesce(NEW.published_at, now());
        UPDATE mobius.process   SET publication_status = 'published' WHERE dataset_version_id = NEW.id;
        UPDATE mobius.parameter SET publication_status = 'published' WHERE dataset_version_id = NEW.id;
    END IF;
    RETURN NEW;
END $$;

CREATE TRIGGER dataset_version_guard
    BEFORE UPDATE OR DELETE ON dataset_version
    FOR EACH ROW EXECUTE FUNCTION trg_dataset_version_guard();

-- Child rows of a published version are frozen. Works for tables with a dataset_version_id column.
CREATE FUNCTION trg_versioned_row_guard() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE
    v_id uuid;
BEGIN
    IF TG_OP = 'INSERT' THEN
        v_id := NEW.dataset_version_id;
    ELSE
        v_id := OLD.dataset_version_id;
    END IF;
    -- Allow the publish transition itself to stamp publication_status
    IF TG_OP = 'UPDATE' AND pg_trigger_depth() > 1 THEN
        RETURN NEW;
    END IF;
    IF is_published(v_id) THEN
        PERFORM reject_change(TG_TABLE_NAME, TG_OP, coalesce(OLD.id, NEW.id)::text,
                              'row belongs to a published dataset version');
    END IF;
    IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
    RETURN NEW;
END $$;

DO $$
DECLARE t text;
BEGIN
    FOREACH t IN ARRAY ARRAY['unit_family', 'unit', 'process', 'parameter', 'vehicle_variant'] LOOP
        EXECUTE format('CREATE TRIGGER %I_version_guard BEFORE INSERT OR UPDATE OR DELETE ON %I
                        FOR EACH ROW EXECUTE FUNCTION trg_versioned_row_guard()', t, t);
    END LOOP;
END $$;

-- exchange and vehicle_composition inherit their version through a parent row
CREATE FUNCTION trg_exchange_guard() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE p uuid;
BEGIN
    p := CASE WHEN TG_OP = 'INSERT' THEN NEW.process_id ELSE OLD.process_id END;
    IF is_published((SELECT dataset_version_id FROM mobius.process WHERE id = p)) THEN
        PERFORM reject_change('exchange', TG_OP, coalesce(OLD.id, NEW.id)::text,
                              'process belongs to a published dataset version');
    END IF;
    IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
    RETURN NEW;
END $$;
CREATE TRIGGER exchange_version_guard BEFORE INSERT OR UPDATE OR DELETE ON exchange
    FOR EACH ROW EXECUTE FUNCTION trg_exchange_guard();

CREATE FUNCTION trg_composition_guard() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE v uuid;
BEGIN
    v := CASE WHEN TG_OP = 'INSERT' THEN NEW.variant_id ELSE OLD.variant_id END;
    IF is_published((SELECT dataset_version_id FROM mobius.vehicle_variant WHERE id = v)) THEN
        PERFORM reject_change('vehicle_composition', TG_OP, coalesce(OLD.id, NEW.id)::text,
                              'variant belongs to a published dataset version');
    END IF;
    IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
    RETURN NEW;
END $$;
CREATE TRIGGER vehicle_composition_version_guard BEFORE INSERT OR UPDATE OR DELETE ON vehicle_composition
    FOR EACH ROW EXECUTE FUNCTION trg_composition_guard();

-- vehicle_variant must sit on a leaf subcategory (V13)
CREATE FUNCTION trg_variant_leaf() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
    IF NOT (SELECT is_leaf FROM mobius.subcategory WHERE code = NEW.subcategory_code) THEN
        RAISE EXCEPTION 'NOT_LEAF: subcategory % is not a leaf', NEW.subcategory_code
            USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
END $$;
CREATE TRIGGER vehicle_variant_leaf BEFORE INSERT OR UPDATE ON vehicle_variant
    FOR EACH ROW EXECUTE FUNCTION trg_variant_leaf();

-- calc_run: snapshot and hash are write-once; status may advance. result tables: append-only.
CREATE FUNCTION trg_calc_run_guard() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
    IF TG_OP = 'DELETE' THEN
        PERFORM reject_change('calc_run', TG_OP, OLD.id::text, 'runs are never deleted');
    END IF;
    IF NEW.snapshot IS DISTINCT FROM OLD.snapshot
       OR NEW.snapshot_hash IS DISTINCT FROM OLD.snapshot_hash
       OR NEW.dataset_version_id IS DISTINCT FROM OLD.dataset_version_id
       OR NEW.variant_id IS DISTINCT FROM OLD.variant_id
       OR NEW.engine IS DISTINCT FROM OLD.engine THEN
        PERFORM reject_change('calc_run', TG_OP, OLD.id::text, 'snapshot fields are write-once');
    END IF;
    IF OLD.status IN ('succeeded', 'failed') THEN
        PERFORM reject_change('calc_run', TG_OP, OLD.id::text, 'finished runs are immutable');
    END IF;
    RETURN NEW;
END $$;
CREATE TRIGGER calc_run_guard BEFORE UPDATE OR DELETE ON calc_run
    FOR EACH ROW EXECUTE FUNCTION trg_calc_run_guard();

CREATE FUNCTION trg_append_only() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
    PERFORM reject_change(TG_TABLE_NAME, TG_OP, NULL, 'table is append-only');
    RETURN NULL;
END $$;
CREATE TRIGGER result_append_only       BEFORE UPDATE OR DELETE ON result
    FOR EACH ROW EXECUTE FUNCTION trg_append_only();
CREATE TRIGGER result_stage_append_only BEFORE UPDATE OR DELETE ON result_stage
    FOR EACH ROW EXECUTE FUNCTION trg_append_only();
CREATE TRIGGER audit_log_append_only    BEFORE UPDATE OR DELETE ON audit_log
    FOR EACH ROW EXECUTE FUNCTION trg_append_only();

-- ===========================================================================
-- Views used by validation checks
-- ===========================================================================
-- V12: sources used by any exchange or parameter without a licence that allows storing values
CREATE VIEW v_licence_audit AS
SELECT s.id AS source_id, s.citation_key, l.code AS licence_code, l.may_store_values
FROM source s
JOIN licence l ON l.id = s.licence_id
WHERE NOT l.may_store_values;

-- V15: composition mass balance per variant
CREATE VIEW v_composition_balance AS
SELECT v.id AS variant_id, v.model, v.variant, v.kerb_weight_kg,
       sum(c.mass_kg) AS composition_kg,
       abs(sum(c.mass_kg) - v.kerb_weight_kg) / v.kerb_weight_kg AS rel_error
FROM vehicle_variant v
JOIN vehicle_composition c ON c.variant_id = v.id
GROUP BY v.id;

-- Pin search_path on every function so triggers and helpers work regardless of the
-- caller's search_path (and cannot be hijacked by objects in other schemas).
DO $$
DECLARE f regprocedure;
BEGIN
    FOR f IN SELECT p.oid::regprocedure FROM pg_proc p
             JOIN pg_namespace n ON n.oid = p.pronamespace WHERE n.nspname = 'mobius' LOOP
        EXECUTE format('ALTER FUNCTION %s SET search_path = mobius, public', f);
    END LOOP;
END $$;

COMMIT;
