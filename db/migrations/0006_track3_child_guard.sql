-- Check both sides of a child move; 0005 checked only the destination.
BEGIN;
ALTER TABLE mobius.vehicle_product_system
  ADD COLUMN model_content_sha256 char(64)
  CHECK (model_content_sha256 ~ '^[0-9a-f]{64}$');
CREATE OR REPLACE FUNCTION mobius.trg_track3_variant_child_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = mobius, public AS $$
DECLARE
    old_version uuid;
    new_version uuid;
    new_synthetic boolean;
BEGIN
    IF TG_OP <> 'INSERT' THEN
        SELECT dataset_version_id INTO old_version
        FROM mobius.vehicle_variant WHERE id = OLD.variant_id;
        IF mobius.is_published(old_version) THEN
            PERFORM mobius.reject_change(TG_TABLE_NAME, TG_OP, OLD.variant_id::text,
                                         'row belongs to a published dataset version');
        END IF;
    END IF;
    IF TG_OP <> 'DELETE' THEN
        SELECT v.dataset_version_id, d.is_synthetic INTO new_version, new_synthetic
        FROM mobius.vehicle_variant v
        JOIN mobius.dataset_version d ON d.id = v.dataset_version_id
        WHERE v.id = NEW.variant_id;
        IF mobius.is_published(new_version) THEN
            PERFORM mobius.reject_change(TG_TABLE_NAME, TG_OP, NEW.variant_id::text,
                                         'row belongs to a published dataset version');
        END IF;
        IF TG_TABLE_NAME = 'vehicle_product_system' THEN
            IF NEW.synthetic <> new_synthetic THEN
                RAISE EXCEPTION 'synthetic product system and dataset version must agree'
                  USING ERRCODE = 'check_violation';
            END IF;
        END IF;
        RETURN NEW;
    END IF;
    RETURN OLD;
END $$;
CREATE OR REPLACE FUNCTION mobius.trg_composition_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = mobius, public AS $$
BEGIN
    IF TG_OP <> 'INSERT' AND mobius.is_published(
        (SELECT dataset_version_id FROM mobius.vehicle_variant WHERE id = OLD.variant_id)
    ) THEN
        PERFORM mobius.reject_change('vehicle_composition', TG_OP, OLD.id::text,
                                     'original variant belongs to a published dataset version');
    END IF;
    IF TG_OP <> 'DELETE' AND mobius.is_published(
        (SELECT dataset_version_id FROM mobius.vehicle_variant WHERE id = NEW.variant_id)
    ) THEN
        PERFORM mobius.reject_change('vehicle_composition', TG_OP, NEW.id::text,
                                     'destination variant belongs to a published dataset version');
    END IF;
    IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
    RETURN NEW;
END $$;
COMMIT;
