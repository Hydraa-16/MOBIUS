import os

import pytest
from fastapi.testclient import TestClient

from app.execution import ExecutionService
from app.main import app, create_app

client = TestClient(app)


def test_health_reports_degraded_without_services() -> None:
    r = client.get("/health")
    assert r.status_code == 200
    body = r.json()
    assert body["status"] in {"ok", "degraded"}
    assert body["engine"] in {"openlca-ipc", "numpy-fallback"}
    assert body["production_executable"] is False
    assert body["synthetic_executable"] is False
    assert body["adapter_available"] is False


@pytest.mark.db
def test_taxonomy_has_six_segments_and_nine_powertrains() -> None:
    service = ExecutionService.production(os.environ["MOBIUS_TEST_DATABASE_URL"])
    catalog = TestClient(create_app(service))
    assert len(catalog.get("/api/v1/taxonomy/segments").json()) == 6
    assert len(catalog.get("/api/v1/taxonomy/powertrains").json()) == 9
    service.engine.dispose()


@pytest.mark.db
def test_tier_a_pair_is_the_nexon_comparison() -> None:
    service = ExecutionService.production(os.environ["MOBIUS_TEST_DATABASE_URL"])
    pairs = TestClient(create_app(service)).get("/api/v1/taxonomy/pairs").json()
    tier_a = {(p["subcategory_code"], p["powertrain_code"]) for p in pairs if p["tier"] == "A"}
    assert tier_a == {("CAR_COMPACT_SUV", "ICE_PETROL"), ("CAR_COMPACT_SUV", "BEV")}
    service.engine.dispose()
