-- MOBIUS · 0003_track1_team_decisions.sql
-- Owner: Track 1 (Data Core & Provenance)
--
-- Implements the team decisions of 3 Dec 2026:
--   1. V2  exchange.required_boundary_tag; boundary_violations(); mismatches block publication
--   2. V5  stable SQLSTATEs for the API (MB001–MB004) so Track 3 can map them to HTTP 409/404
--   3.     empty dataset versions cannot be published
--   4. V13 assert_comparable(): same segment, same subcategory, same functional unit;
--          powertrains may differ
--   5. V15 stays as in 0002 (database-level); the API adds its own check and acceptance test
--
-- SQLSTATE map (also in docs/integration/track1-db-contract.md):
--   MB001  PUBLISHED_IMMUTABLE   change to a published or retired row        → HTTP 409
--   MB002  PUBLISH_BLOCKED       draft → published refused by publish_blockers() → HTTP 409
--   MB003  NOT_COMPARABLE        assert_comparable() refused the pair        → HTTP 409
--   MB004  UNKNOWN_VARIANT       assert_comparable() could not find a variant → HTTP 404
--
-- Never edit this file after it is merged; add 0004_*.sql instead.

BEGIN;
SET search_path = mobius, public;

-- ---------------------------------------------------------------------------
-- 2. Stable SQLSTATE for immutability (was 23514 check_violation in 0001)
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION reject_change(tbl text, op text, rid text, msg text) RETURNS void
LANGUAGE plpgsql AS $$
BEGIN
    -- A refused change rolls back its own transaction, so it cannot be logged here.
    -- The API catches SQLSTATE MB001, rolls back, and writes audit_log in a new transaction.
    RAISE EXCEPTION 'PUBLISHED_IMMUTABLE: % on %(%) rejected: %', op, tbl, rid, msg
        USING ERRCODE = 'MB001',
              DETAIL = json_build_object('table', tbl, 'operation', op, 'row_id', rid,
                                         'reason', msg)::text;
END $$;

-- ---------------------------------------------------------------------------
-- 1. V2 · boundary tags on input slots
-- ---------------------------------------------------------------------------
-- The boundary the provider of this input must have. Exact match is required:
-- a combustion_only factor cannot fill a cradle_to_gate slot.
ALTER TABLE exchange
    ADD COLUMN required_boundary_tag boundary_tag,
    ADD CONSTRAINT exchange_boundary_tag_on_inputs CHECK (
        required_boundary_tag IS NULL OR direction = 'input');

-- One row per boundary problem in a version's links. Empty = V2 passes.
-- The API runs it before every calculation; publish_blockers() includes it.
CREATE FUNCTION boundary_violations(version_id uuid)
RETURNS TABLE (exchange_id uuid, process_code text, flow_code text,
               required_boundary boundary_tag, provider_code text,
               provider_boundary boundary_tag, problem text)
LANGUAGE sql STABLE AS $$
    SELECT x.id, p.code, x.flow_code, x.required_boundary_tag, pr.code, pr.boundary,
           CASE WHEN x.required_boundary_tag IS NULL THEN 'MISSING_REQUIRED_TAG'
                ELSE 'BOUNDARY_MISMATCH' END
    FROM mobius.exchange x
    JOIN mobius.process p  ON p.id = x.process_id
    JOIN mobius.process pr ON pr.id = x.provider_id
    WHERE p.dataset_version_id = version_id
      AND x.direction = 'input'
      AND (x.required_boundary_tag IS NULL OR x.required_boundary_tag <> pr.boundary)
$$;

-- ---------------------------------------------------------------------------
-- 3 + 1. Publication gate: add EMPTY_VERSION and V2 violations
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION publish_blockers(version_id uuid)
RETURNS TABLE (rule text, item text, detail text)
LANGUAGE sql STABLE AS $$
    -- A version must hold at least one process or parameter
    SELECT 'EMPTY_VERSION', d.label, 'version holds no processes or parameters'
    FROM mobius.dataset_version d
    WHERE d.id = version_id
      AND NOT EXISTS (SELECT 1 FROM mobius.process   WHERE dataset_version_id = version_id)
      AND NOT EXISTS (SELECT 1 FROM mobius.parameter WHERE dataset_version_id = version_id)
    UNION ALL
    SELECT 'NO_PLACEHOLDER', p.code, 'process is a PLACEHOLDER'
    FROM mobius.process p
    WHERE p.dataset_version_id = version_id AND p.publication_status = 'placeholder'
    UNION ALL
    SELECT 'NO_PLACEHOLDER', p.code, 'parameter is a PLACEHOLDER'
    FROM mobius.parameter p
    WHERE p.dataset_version_id = version_id AND p.publication_status = 'placeholder'
    UNION ALL
    SELECT 'NOT_REVIEWED', p.code, 'process status is ' || p.publication_status
    FROM mobius.process p
    WHERE p.dataset_version_id = version_id AND p.publication_status = 'draft'
    UNION ALL
    SELECT 'NOT_REVIEWED', p.code, 'parameter status is ' || p.publication_status
    FROM mobius.parameter p
    WHERE p.dataset_version_id = version_id AND p.publication_status = 'draft'
    UNION ALL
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
    SELECT DISTINCT 'LICENCE_FORBIDS_STORE', s.citation_key, 'licence ' || l.code
    FROM mobius.process p
    JOIN mobius.exchange x         ON x.process_id = p.id
    JOIN mobius.exchange_source es ON es.exchange_id = x.id
    JOIN mobius.source s           ON s.id = es.source_id
    JOIN mobius.licence l          ON l.id = s.licence_id
    WHERE p.dataset_version_id = version_id AND NOT l.may_store_values
    UNION ALL
    SELECT DISTINCT 'LICENCE_FORBIDS_STORE', s.citation_key, 'licence ' || l.code
    FROM mobius.parameter p
    JOIN mobius.source s  ON s.id = p.source_id
    JOIN mobius.licence l ON l.id = s.licence_id
    WHERE p.dataset_version_id = version_id AND NOT l.may_store_values
    UNION ALL
    SELECT 'MASS_BALANCE', b.model || ' ' || b.variant,
           'composition ' || round(b.composition_kg::numeric, 1) || ' kg vs kerb '
           || round(b.kerb_weight_kg::numeric, 1) || ' kg'
    FROM mobius.v_composition_balance b
    JOIN mobius.vehicle_variant v ON v.id = b.variant_id
    WHERE v.dataset_version_id = version_id AND b.rel_error > 0.03
    UNION ALL
    SELECT bv.problem, bv.process_code || ' ← ' || coalesce(bv.provider_code, '?'),
           'input ' || bv.flow_code || ' needs ' || coalesce(bv.required_boundary::text, '(no tag)')
           || ', provider is ' || bv.provider_boundary
    FROM mobius.boundary_violations(version_id) bv
$$;

-- Same guard as 0002, now raising MB002 (and MB001 via reject_change)
CREATE OR REPLACE FUNCTION trg_dataset_version_guard() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE
    b record;
    msg text := '';
    rules jsonb := '[]'::jsonb;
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
            rules := rules || jsonb_build_object('rule', b.rule, 'item', b.item, 'detail', b.detail);
        END LOOP;
        IF msg <> '' THEN
            RAISE EXCEPTION 'PUBLISH_BLOCKED: version %:%', NEW.label, msg
                USING ERRCODE = 'MB002',
                      DETAIL = jsonb_build_object('version_id', NEW.id, 'blockers', rules)::text,
                      HINT = 'SELECT * FROM mobius.publish_blockers(''' || NEW.id || ''')';
        END IF;
        NEW.published_at := coalesce(NEW.published_at, now());
        UPDATE mobius.process   SET publication_status = 'published' WHERE dataset_version_id = NEW.id;
        UPDATE mobius.parameter SET publication_status = 'published' WHERE dataset_version_id = NEW.id;
    END IF;
    RETURN NEW;
END $$;

-- ---------------------------------------------------------------------------
-- 4. V13 · comparability: same segment, same subcategory, same functional unit
-- ---------------------------------------------------------------------------
-- "Compatible subcategory" is implemented as the SAME subcategory (e.g. both
-- CAR_COMPACT_SUV). Powertrains may differ: Nexon petrol vs Nexon.ev is allowed.
CREATE OR REPLACE FUNCTION assert_comparable(variant_a uuid, variant_b uuid) RETURNS functional_unit
LANGUAGE plpgsql STABLE AS $$
DECLARE
    a record;
    b record;
BEGIN
    SELECT v.id, v.subcategory_code AS sub, s.segment_code AS seg, s.functional_unit AS fu
      INTO a
    FROM mobius.vehicle_variant v JOIN mobius.subcategory s ON s.code = v.subcategory_code
    WHERE v.id = variant_a;
    SELECT v.id, v.subcategory_code AS sub, s.segment_code AS seg, s.functional_unit AS fu
      INTO b
    FROM mobius.vehicle_variant v JOIN mobius.subcategory s ON s.code = v.subcategory_code
    WHERE v.id = variant_b;
    IF a.id IS NULL OR b.id IS NULL THEN
        RAISE EXCEPTION 'UNKNOWN_VARIANT: % or % not found', variant_a, variant_b
            USING ERRCODE = 'MB004';
    END IF;
    IF a.seg <> b.seg THEN
        RAISE EXCEPTION 'NOT_COMPARABLE: SEGMENT_MISMATCH % vs %', a.seg, b.seg
            USING ERRCODE = 'MB003',
                  DETAIL = json_build_object('reason', 'SEGMENT_MISMATCH', 'a', a.seg, 'b', b.seg)::text;
    END IF;
    IF a.sub <> b.sub THEN
        RAISE EXCEPTION 'NOT_COMPARABLE: SUBCATEGORY_MISMATCH % vs %', a.sub, b.sub
            USING ERRCODE = 'MB003',
                  DETAIL = json_build_object('reason', 'SUBCATEGORY_MISMATCH', 'a', a.sub, 'b', b.sub)::text;
    END IF;
    IF a.fu <> b.fu THEN
        RAISE EXCEPTION 'NOT_COMPARABLE: FUNCTIONAL_UNIT_MISMATCH % vs %', a.fu, b.fu
            USING ERRCODE = 'MB003',
                  DETAIL = json_build_object('reason', 'FUNCTIONAL_UNIT_MISMATCH', 'a', a.fu, 'b', b.fu)::text;
    END IF;
    RETURN a.fu;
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
