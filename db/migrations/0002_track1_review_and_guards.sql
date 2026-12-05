-- MOBIUS · 0002_track1_review_and_guards.sql
-- Owner: Track 1 (Data Core & Provenance)
--
-- What this migration adds (each item names the check it serves):
--   1. exchange_source rows are frozen once their process is published          (V5)
--   2. The publish-time bypass in trg_versioned_row_guard is narrowed so that
--      only the publication_status stamp can pass, nothing else                 (V5)
--   3. Fiscal-year period and import basis on process and parameter, so grid
--      factors are stored by CEA version, fiscal year and import basis          (abstract §4, C-001)
--   4. Two-person review fields; 'reviewed' and 'published' rows must name a
--      curator and a different reviewer                                         (abstract §4.6, §4.3)
--   5. Publishing a dataset_version is refused unless every process and
--      parameter row is reviewed, source-derived rows are VERIFIED, every cited
--      licence allows storing values, and every composition balances within 3%  (V5, V12, V15)
--   6. assert_comparable(): refuses a comparison across functional units        (V13)
--
-- Never edit this file after it is merged; add 0003_*.sql instead.

BEGIN;
SET search_path = mobius, public;

-- ---------------------------------------------------------------------------
-- 3. Fiscal-year period and import basis
-- ---------------------------------------------------------------------------
-- reference_period holds a fiscal year ('FY2025-26') or a calendar year ('2024').
-- reference_year (integer, from 0001) stays for calendar-year data.
CREATE TYPE import_basis AS ENUM ('incl_imports', 'excl_imports', 'not_applicable');

ALTER TABLE process
    ADD COLUMN reference_period text
        CHECK (reference_period ~ '^(FY[0-9]{4}-[0-9]{2}|[0-9]{4})$'),
    ADD COLUMN import_basis import_basis NOT NULL DEFAULT 'not_applicable';

ALTER TABLE parameter
    ADD COLUMN reference_period text
        CHECK (reference_period ~ '^(FY[0-9]{4}-[0-9]{2}|[0-9]{4})$');

-- ---------------------------------------------------------------------------
-- 4. Two-person review fields
-- ---------------------------------------------------------------------------
-- parameter had no verification field in 0001; parameters such as T&D loss
-- share are source-derived values and need the same VERIFIED rule.
ALTER TABLE parameter
    ADD COLUMN verification verification NOT NULL DEFAULT 'unverified';

ALTER TABLE process
    ADD COLUMN curated_by  text,
    ADD COLUMN reviewed_by text,
    ADD COLUMN reviewed_at timestamptz,
    ADD CONSTRAINT process_two_person_review CHECK (
        publication_status NOT IN ('reviewed', 'published')
        OR (curated_by IS NOT NULL AND reviewed_by IS NOT NULL
            AND reviewed_at IS NOT NULL AND reviewed_by <> curated_by)),
    ADD CONSTRAINT process_verified_needs_review CHECK (
        verification = 'unverified' OR reviewed_by IS NOT NULL);

ALTER TABLE parameter
    ADD COLUMN curated_by  text,
    ADD COLUMN reviewed_by text,
    ADD COLUMN reviewed_at timestamptz,
    ADD CONSTRAINT parameter_two_person_review CHECK (
        publication_status NOT IN ('reviewed', 'published')
        OR (curated_by IS NOT NULL AND reviewed_by IS NOT NULL
            AND reviewed_at IS NOT NULL AND reviewed_by <> curated_by)),
    ADD CONSTRAINT parameter_verified_needs_review CHECK (
        verification = 'unverified' OR reviewed_by IS NOT NULL);

-- ---------------------------------------------------------------------------
-- 1. exchange_source is frozen with its process
-- ---------------------------------------------------------------------------
CREATE FUNCTION trg_exchange_source_guard() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE e uuid;
BEGIN
    e := CASE WHEN TG_OP = 'INSERT' THEN NEW.exchange_id ELSE OLD.exchange_id END;
    IF is_published((SELECT p.dataset_version_id
                     FROM mobius.exchange x JOIN mobius.process p ON p.id = x.process_id
                     WHERE x.id = e)) THEN
        PERFORM reject_change('exchange_source', TG_OP, e::text,
                              'exchange belongs to a published dataset version');
    END IF;
    IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
    RETURN NEW;
END $$;
CREATE TRIGGER exchange_source_version_guard
    BEFORE INSERT OR UPDATE OR DELETE ON exchange_source
    FOR EACH ROW EXECUTE FUNCTION trg_exchange_source_guard();

-- ---------------------------------------------------------------------------
-- 2. Narrow the publish-time bypass
-- ---------------------------------------------------------------------------
-- 0001 let any UPDATE fired from inside another trigger through. Now it passes
-- only if the sole change is publication_status becoming 'published'.
CREATE OR REPLACE FUNCTION trg_versioned_row_guard() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE
    v_id uuid;
BEGIN
    IF TG_OP = 'INSERT' THEN
        v_id := NEW.dataset_version_id;
    ELSE
        v_id := OLD.dataset_version_id;
    END IF;
    -- Nested IFs on purpose: PL/pgSQL does not short-circuit AND, and tables
    -- other than process/parameter have no publication_status column.
    IF TG_OP = 'UPDATE' AND pg_trigger_depth() > 1
       AND TG_TABLE_NAME IN ('process', 'parameter') THEN
        IF to_jsonb(NEW) ->> 'publication_status' = 'published'
           AND (to_jsonb(NEW) - 'publication_status') = (to_jsonb(OLD) - 'publication_status') THEN
            RETURN NEW;
        END IF;
    END IF;
    IF is_published(v_id) THEN
        PERFORM reject_change(TG_TABLE_NAME, TG_OP, coalesce(OLD.id, NEW.id)::text,
                              'row belongs to a published dataset version');
    END IF;
    IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
    RETURN NEW;
END $$;

-- ---------------------------------------------------------------------------
-- 5. Publication gate
-- ---------------------------------------------------------------------------
-- Returns one row per reason a draft version cannot be published. Empty = ready.
-- The API and curators can call it before attempting to publish.
CREATE FUNCTION publish_blockers(version_id uuid)
RETURNS TABLE (rule text, item text, detail text)
LANGUAGE sql STABLE AS $$
    -- PLACEHOLDER rows (rule from 0001, reported here too)
    SELECT 'NO_PLACEHOLDER', p.code, 'process is a PLACEHOLDER'
    FROM mobius.process p
    WHERE p.dataset_version_id = version_id AND p.publication_status = 'placeholder'
    UNION ALL
    SELECT 'NO_PLACEHOLDER', p.code, 'parameter is a PLACEHOLDER'
    FROM mobius.parameter p
    WHERE p.dataset_version_id = version_id AND p.publication_status = 'placeholder'
    UNION ALL
    -- Every row reviewed by a second person
    SELECT 'NOT_REVIEWED', p.code, 'process status is ' || p.publication_status
    FROM mobius.process p
    WHERE p.dataset_version_id = version_id AND p.publication_status = 'draft'
    UNION ALL
    SELECT 'NOT_REVIEWED', p.code, 'parameter status is ' || p.publication_status
    FROM mobius.parameter p
    WHERE p.dataset_version_id = version_id AND p.publication_status = 'draft'
    UNION ALL
    -- Source-derived values must be VERIFIED (read from the primary source by two
    -- members). Team estimates have no primary source to read, so they need review
    -- and a stated method (enforced in 0001) instead of VERIFIED.
    SELECT 'NOT_VERIFIED', p.code, 'source-derived process not verified'
    FROM mobius.process p
    WHERE p.dataset_version_id = version_id AND p.verification = 'unverified'
      AND p.estimation_basis = 'measured' AND p.source_type <> 'team'
    UNION ALL
    SELECT 'NOT_VERIFIED', p.code, 'source-derived parameter not verified'
    FROM mobius.parameter p
    WHERE p.dataset_version_id = version_id AND p.verification = 'unverified'
      AND p.source_id IS NOT NULL
    UNION ALL
    -- V12: every cited source's licence allows storing values
    SELECT DISTINCT 'LICENCE_FORBIDS_STORE', s.citation_key, 'licence ' || l.code
    FROM mobius.process p
    JOIN mobius.exchange x        ON x.process_id = p.id
    JOIN mobius.exchange_source es ON es.exchange_id = x.id
    JOIN mobius.source s          ON s.id = es.source_id
    JOIN mobius.licence l         ON l.id = s.licence_id
    WHERE p.dataset_version_id = version_id AND NOT l.may_store_values
    UNION ALL
    SELECT DISTINCT 'LICENCE_FORBIDS_STORE', s.citation_key, 'licence ' || l.code
    FROM mobius.parameter p
    JOIN mobius.source s  ON s.id = p.source_id
    JOIN mobius.licence l ON l.id = s.licence_id
    WHERE p.dataset_version_id = version_id AND NOT l.may_store_values
    UNION ALL
    -- V15: composition mass within 3% of kerb weight, where a composition exists
    SELECT 'MASS_BALANCE', b.model || ' ' || b.variant,
           'composition ' || round(b.composition_kg::numeric, 1) || ' kg vs kerb '
           || round(b.kerb_weight_kg::numeric, 1) || ' kg'
    FROM mobius.v_composition_balance b
    JOIN mobius.vehicle_variant v ON v.id = b.variant_id
    WHERE v.dataset_version_id = version_id AND b.rel_error > 0.03
$$;

-- Same guard as 0001, with publish_blockers() as the gate at draft → published.
CREATE OR REPLACE FUNCTION trg_dataset_version_guard() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE
    b record;
    msg text := '';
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
        FOR b IN SELECT * FROM mobius.publish_blockers(NEW.id) LOOP
            msg := msg || format(' [%s %s: %s]', b.rule, b.item, b.detail);
        END LOOP;
        IF msg <> '' THEN
            RAISE EXCEPTION 'PUBLISH_BLOCKED: version %:%', NEW.label, msg
                USING ERRCODE = 'check_violation',
                      HINT = 'SELECT * FROM mobius.publish_blockers(''' || NEW.id || ''')';
        END IF;
        NEW.published_at := coalesce(NEW.published_at, now());
        UPDATE mobius.process   SET publication_status = 'published' WHERE dataset_version_id = NEW.id;
        UPDATE mobius.parameter SET publication_status = 'published' WHERE dataset_version_id = NEW.id;
    END IF;
    RETURN NEW;
END $$;

-- ---------------------------------------------------------------------------
-- 6. V13: comparisons only within one functional unit
-- ---------------------------------------------------------------------------
-- The API calls this before building a comparison; it raises if the two
-- variants sit in subcategories with different functional units.
CREATE FUNCTION assert_comparable(variant_a uuid, variant_b uuid) RETURNS functional_unit
LANGUAGE plpgsql STABLE AS $$
DECLARE
    fu_a mobius.functional_unit;
    fu_b mobius.functional_unit;
BEGIN
    SELECT s.functional_unit INTO fu_a
    FROM mobius.vehicle_variant v JOIN mobius.subcategory s ON s.code = v.subcategory_code
    WHERE v.id = variant_a;
    SELECT s.functional_unit INTO fu_b
    FROM mobius.vehicle_variant v JOIN mobius.subcategory s ON s.code = v.subcategory_code
    WHERE v.id = variant_b;
    IF fu_a IS NULL OR fu_b IS NULL THEN
        RAISE EXCEPTION 'UNKNOWN_VARIANT: % or % not found', variant_a, variant_b
            USING ERRCODE = 'no_data_found';
    END IF;
    IF fu_a <> fu_b THEN
        RAISE EXCEPTION 'FUNCTIONAL_UNIT_MISMATCH: % vs %', fu_a, fu_b
            USING ERRCODE = 'check_violation';
    END IF;
    RETURN fu_a;
END $$;

-- Pin search_path on every mobius function, including the new ones.
DO $$
DECLARE f regprocedure;
BEGIN
    FOR f IN SELECT p.oid::regprocedure FROM pg_proc p
             JOIN pg_namespace n ON n.oid = p.pronamespace WHERE n.nspname = 'mobius' LOOP
        EXECUTE format('ALTER FUNCTION %s SET search_path = mobius, public', f);
    END LOOP;
END $$;

COMMIT;
