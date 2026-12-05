-- Track 3 additive execution and vehicle-specification storage.
-- Existing provenance and immutability triggers remain in force.
BEGIN;
SET search_path = mobius, public;

ALTER TABLE dataset_version
  ADD COLUMN is_synthetic boolean NOT NULL DEFAULT false,
  ADD CONSTRAINT synthetic_versions_remain_draft CHECK (NOT is_synthetic OR status = 'draft');

ALTER TABLE vehicle_variant ADD COLUMN make text;

CREATE TABLE vehicle_specification (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    variant_id uuid NOT NULL REFERENCES vehicle_variant(id),
    code text NOT NULL,
    value double precision NOT NULL
        CHECK (value > '-Infinity'::double precision AND value < 'Infinity'::double precision),
    unit_symbol text NOT NULL,
    source_id uuid REFERENCES source(id),
    locator text,
    assumption_note text,
    quality jsonb NOT NULL,
    UNIQUE (variant_id, code),
    CHECK ((source_id IS NOT NULL AND locator IS NOT NULL)
           OR assumption_note IS NOT NULL)
);

ALTER TABLE vehicle_composition
  ADD COLUMN source_id uuid REFERENCES source(id),
  ADD COLUMN locator text;

CREATE TABLE vehicle_product_system (
    variant_id uuid PRIMARY KEY REFERENCES vehicle_variant(id),
    engine engine_kind NOT NULL,
    engine_version text NOT NULL,
    model_ref text NOT NULL,
    boundary text NOT NULL,
    characterisation text NOT NULL,
    synthetic boolean NOT NULL DEFAULT false
);

ALTER TABLE calc_run
  ADD COLUMN worker_token uuid,
  ADD COLUMN claimed_at timestamptz,
  ADD COLUMN lease_until timestamptz,
  ADD COLUMN attempt_count integer NOT NULL DEFAULT 0 CHECK (attempt_count >= 0);

ALTER TABLE result
  ADD COLUMN payload jsonb,
  ADD COLUMN process_contributions jsonb;

CREATE INDEX calc_run_claimable ON calc_run (created_at, id) WHERE status = 'queued';
CREATE INDEX calc_run_expired ON calc_run (lease_until) WHERE status = 'running';

-- Child rows inherit publication protection from their variant. A synthetic
-- product system is permitted only inside a synthetic, permanently draft version.
CREATE FUNCTION trg_track3_variant_child_guard() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE
    v uuid := coalesce(NEW.variant_id, OLD.variant_id);
    version_id uuid;
    synthetic_version boolean;
BEGIN
    SELECT x.dataset_version_id, d.is_synthetic INTO version_id, synthetic_version
    FROM mobius.vehicle_variant x
    JOIN mobius.dataset_version d ON d.id = x.dataset_version_id
    WHERE x.id = v;
    IF mobius.is_published(version_id) THEN
        PERFORM mobius.reject_change(TG_TABLE_NAME, TG_OP, v::text,
                                     'row belongs to a published dataset version');
    END IF;
    IF TG_TABLE_NAME = 'vehicle_product_system' AND TG_OP <> 'DELETE' THEN
        IF NEW.synthetic <> synthetic_version THEN
            RAISE EXCEPTION 'synthetic product system and dataset version must agree'
              USING ERRCODE = 'check_violation';
        END IF;
    END IF;
    IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
    RETURN NEW;
END $$;

CREATE TRIGGER vehicle_specification_version_guard
  BEFORE INSERT OR UPDATE OR DELETE ON vehicle_specification
  FOR EACH ROW EXECUTE FUNCTION trg_track3_variant_child_guard();
CREATE TRIGGER vehicle_product_system_version_guard
  BEFORE INSERT OR UPDATE OR DELETE ON vehicle_product_system
  FOR EACH ROW EXECUTE FUNCTION trg_track3_variant_child_guard();

ALTER FUNCTION trg_track3_variant_child_guard() SET search_path = mobius, public;
COMMIT;
