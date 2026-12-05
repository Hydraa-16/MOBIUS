-- MOBIUS · 0004_track1_drop_second_review.sql
-- Owner: Track 1 (Data Core & Provenance)
-- Team decision (4 Dec 2026): drop the second-person review.
--
-- The team decided that values are checked against the primary source by the
-- curator only. This migration removes the review gate added in 0002/0003:
--   * the two-person CHECK constraints (reviewed_by <> curated_by)
--   * the rule that 'verified' rows must name a reviewer
--   * the NOT_REVIEWED publish blocker (draft rows no longer block publishing)
-- Kept unchanged: NOT_VERIFIED (the curator marks a value 'verified' after
-- reading it from the source), placeholders, licences, V2 boundary rules,
-- mass balance, empty versions, and V5 immutability of published versions.
-- The curated_by / reviewed_by / reviewed_at columns stay as optional fields
-- so a later review can still be recorded without a schema change.

BEGIN;

SET search_path = mobius, public;

ALTER TABLE process   DROP CONSTRAINT process_two_person_review;
ALTER TABLE process   DROP CONSTRAINT process_verified_needs_review;
ALTER TABLE parameter DROP CONSTRAINT parameter_two_person_review;
ALTER TABLE parameter DROP CONSTRAINT parameter_verified_needs_review;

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

ALTER FUNCTION publish_blockers(uuid) SET search_path = mobius, public;

COMMIT;
