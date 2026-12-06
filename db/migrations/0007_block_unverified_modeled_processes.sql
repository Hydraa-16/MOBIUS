-- Source-derived modeled processes require the same curator verification as measured ones.
BEGIN;
SET search_path = mobius, public;

CREATE OR REPLACE FUNCTION publish_blockers(version_id uuid)
RETURNS TABLE (rule text, item text, detail text)
LANGUAGE sql STABLE AS $$
    SELECT 'EMPTY_VERSION', d.label, 'version holds no processes or parameters'
    FROM mobius.dataset_version d
    WHERE d.id = version_id
      AND NOT EXISTS (SELECT 1 FROM mobius.process WHERE dataset_version_id = version_id)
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
      AND p.source_type <> 'team'
    UNION ALL
    SELECT 'NOT_VERIFIED', p.code, 'source-derived parameter not verified'
    FROM mobius.parameter p
    WHERE p.dataset_version_id = version_id AND p.verification = 'unverified'
      AND p.source_id IS NOT NULL
    UNION ALL
    SELECT DISTINCT 'LICENCE_FORBIDS_STORE', s.citation_key, 'licence ' || l.code
    FROM mobius.process p
    JOIN mobius.exchange x ON x.process_id = p.id
    JOIN mobius.exchange_source es ON es.exchange_id = x.id
    JOIN mobius.source s ON s.id = es.source_id
    JOIN mobius.licence l ON l.id = s.licence_id
    WHERE p.dataset_version_id = version_id AND NOT l.may_store_values
    UNION ALL
    SELECT DISTINCT 'LICENCE_FORBIDS_STORE', s.citation_key, 'licence ' || l.code
    FROM mobius.parameter p
    JOIN mobius.source s ON s.id = p.source_id
    JOIN mobius.licence l ON l.id = s.licence_id
    WHERE p.dataset_version_id = version_id AND NOT l.may_store_values
    UNION ALL
    SELECT DISTINCT 'LICENCE_FORBIDS_REDISTRIBUTE', s.citation_key, 'licence ' || l.code
    FROM mobius.process p
    JOIN mobius.exchange x ON x.process_id = p.id
    JOIN mobius.exchange_source es ON es.exchange_id = x.id
    JOIN mobius.source s ON s.id = es.source_id
    JOIN mobius.licence l ON l.id = s.licence_id
    WHERE p.dataset_version_id = version_id AND NOT l.may_redistribute_values
    UNION ALL
    SELECT DISTINCT 'LICENCE_FORBIDS_REDISTRIBUTE', s.citation_key, 'licence ' || l.code
    FROM mobius.parameter p
    JOIN mobius.source s ON s.id = p.source_id
    JOIN mobius.licence l ON l.id = s.licence_id
    WHERE p.dataset_version_id = version_id AND NOT l.may_redistribute_values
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
