"""Draft ingestion is repeatable, source-aware and publication-safe."""

import os
from uuid import uuid4

import pytest
from pydantic import ValidationError
from sqlalchemy import create_engine, text
from sqlalchemy.exc import IntegrityError, SQLAlchemyError

from app.vehicle_ingest import Composition, Specification, VariantDraft, ingest_variant
from tests.synthetic_fixture import QUALITY, seed_synthetic

pytestmark = pytest.mark.db


def test_ingestion_replaces_draft_children_and_blocks_publication() -> None:
    engine = create_engine(os.environ["MOBIUS_TEST_DATABASE_URL"])
    label = f"synthetic-ingest-{uuid4()}"
    with engine.begin() as db:
        version, _, _ = seed_synthetic(db, label)
        process = db.execute(
            text("SELECT id FROM mobius.process WHERE dataset_version_id = :id"),
            {"id": version},
        ).scalar_one()
        draft = VariantDraft(
            dataset_version=label,
            synthetic=True,
            subcategory_code="CAR_COMPACT_SUV",
            powertrain_code="BEV",
            make="Synthetic",
            model="Ingestion probe",
            variant="BEV",
            model_year=2026,
            kerb_weight_kg=1000,
            specifications=[
                Specification(
                    code="probe",
                    value=1,
                    unit="fixture",
                    assumption_note="Controlled synthetic test",
                    quality=QUALITY,
                )
            ],
            composition=[
                Composition(
                    component="aggregate",
                    material_process_id=process,
                    mass_kg=1000,
                    basis="estimated",
                    origin="india",
                    method_note="Controlled synthetic test",
                )
            ],
            engine="numpy-fallback",
            engine_version="synthetic-matrix-v1",
            model_ref="synthetic-seven-stage-v1",
            boundary="combustion_only",
            characterisation="synthetic-gwp100",
        )
        variant = ingest_variant(db, draft)
        assert ingest_variant(db, draft) == variant
        assert (
            db.execute(
                text("SELECT count(*) FROM mobius.vehicle_composition WHERE variant_id = :id"),
                {"id": variant},
            ).scalar_one()
            == 1
        )
        assert (
            db.execute(
                text("SELECT count(*) FROM mobius.vehicle_specification WHERE variant_id = :id"),
                {"id": variant},
            ).scalar_one()
            == 1
        )
        ingest_variant(db, draft.model_copy(update={"specifications": []}))
        assert (
            db.execute(
                text("SELECT count(*) FROM mobius.vehicle_specification WHERE variant_id = :id"),
                {"id": variant},
            ).scalar_one()
            == 0
        )
        with pytest.raises(ValueError, match="different-version"):
            ingest_variant(
                db,
                draft.model_copy(
                    update={
                        "composition": [
                            draft.composition[0].model_copy(update={"material_process_id": uuid4()})
                        ]
                    }
                ),
            )
        with pytest.raises(SQLAlchemyError), db.begin_nested():
            db.execute(
                text("UPDATE mobius.dataset_version SET status = 'published' WHERE id = :id"),
                {"id": version},
            )
        with pytest.raises(IntegrityError), db.begin_nested():
            db.execute(
                text(
                    "INSERT INTO mobius.dataset_version "
                    "(id, label, status, is_synthetic) VALUES "
                    "(:id, :label, 'published', true)"
                ),
                {"id": uuid4(), "label": f"forbidden-{uuid4()}"},
            )
    engine.dispose()


def test_ingestion_rejects_missing_provenance_and_mass_imbalance() -> None:
    with pytest.raises(ValidationError, match="specification needs source"):
        Specification(code="x", value=1, unit="kg", quality=QUALITY)
    with pytest.raises(ValidationError, match="estimated composition needs"):
        Composition(
            component="x",
            material_process_id=uuid4(),
            mass_kg=100,
            basis="estimated",
            origin="india",
        )
    with pytest.raises(ValidationError, match="composition mass differs"):
        VariantDraft(
            dataset_version="synthetic-test",
            synthetic=True,
            subcategory_code="CAR_COMPACT_SUV",
            powertrain_code="BEV",
            make="Synthetic",
            model="Probe",
            variant="BEV",
            kerb_weight_kg=1000,
            specifications=[],
            composition=[
                Composition(
                    component="x",
                    material_process_id=uuid4(),
                    mass_kg=900,
                    basis="estimated",
                    origin="india",
                    method_note="test",
                )
            ],
            engine="numpy-fallback",
            engine_version="synthetic-matrix-v1",
            model_ref="synthetic-seven-stage-v1",
            boundary="combustion_only",
            characterisation="synthetic-gwp100",
        )
