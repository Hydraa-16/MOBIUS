"""Read-only catalogue behavior on a disposable PostgreSQL test database."""

import os
from uuid import uuid4

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, text

from app.config import get_settings
from app.execution import ExecutionService
from app.main import app

pytestmark = pytest.mark.db


def test_catalogue_coverage_and_run_gate(monkeypatch: pytest.MonkeyPatch) -> None:
    url = os.environ["MOBIUS_TEST_DATABASE_URL"]
    monkeypatch.setenv("MOBIUS_DATABASE_URL", url)
    get_settings.cache_clear()
    original_execution = app.state.execution
    app.state.execution = ExecutionService.production(url)
    engine = create_engine(url)
    dataset_id, variant_id = uuid4(), uuid4()
    label = f"track3-test-{dataset_id}"
    try:
        with engine.begin() as db:
            db.execute(
                text("INSERT INTO mobius.dataset_version (id, label) VALUES (:id, :label)"),
                {"id": dataset_id, "label": label},
            )
            db.execute(
                text("""
                    INSERT INTO mobius.vehicle_variant
                      (id, dataset_version_id, subcategory_code, powertrain_code,
                       model, variant, kerb_weight_kg)
                    VALUES (:id, :dataset_id, 'CAR_COMPACT_SUV', 'BEV',
                            'Track 3 test vehicle', 'synthetic', 1500)
                """),
                {"id": variant_id, "dataset_id": dataset_id},
            )
        client = TestClient(app)
        versions = client.get("/api/v1/dataset-versions")
        assert versions.status_code == 200
        assert any(row["label"] == label for row in versions.json())
        variants = client.get("/api/v1/variants", params={"subcategory": "CAR_COMPACT_SUV"})
        assert variants.status_code == 200
        assert any(row["id"] == str(variant_id) for row in variants.json())
        coverage = client.get(f"/api/v1/variants/{variant_id}/coverage")
        assert coverage.status_code == 200
        assert coverage.json()["complete"] is False
        assert {gap["code"] for gap in coverage.json()["gaps"]} >= {
            "dataset_version",
            "vehicle_composition",
            "product_system",
        }
        scenario = {
            "dataset_version": label,
            "lifetime_km": 150000,
            "years": 10,
            "grid_scenario": "constant",
            "blend": "E20",
            "full_chain": False,
            "occupancy": 1,
            "battery_replacement": 0,
            "cell_country": "IN",
            "overrides": {},
            "user_assumptions": [],
        }
        blocked = client.post(
            "/api/v1/runs", json={"variant_id": str(variant_id), "scenario": scenario}
        )
        assert blocked.status_code == 409
        assert blocked.json()["error"]["code"] == "SOURCE_REQUIRED"
        scenario["dataset_version"] = "wrong"
        mismatch = client.post(
            "/api/v1/runs", json={"variant_id": str(variant_id), "scenario": scenario}
        )
        assert mismatch.status_code == 409
        assert mismatch.json()["error"]["code"] == "VERSION_MISMATCH"
    finally:
        with engine.begin() as db:
            db.execute(
                text("DELETE FROM mobius.vehicle_variant WHERE id = :id"), {"id": variant_id}
            )
            db.execute(
                text("DELETE FROM mobius.dataset_version WHERE id = :id"), {"id": dataset_id}
            )
        engine.dispose()
        app.state.execution.engine.dispose()
        app.state.execution = original_execution
        get_settings.cache_clear()
