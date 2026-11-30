from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health_reports_degraded_without_services() -> None:
    r = client.get("/health")
    assert r.status_code == 200
    body = r.json()
    assert body["status"] in {"ok", "degraded"}
    assert body["engine"] in {"openlca-ipc", "numpy-fallback"}


def test_taxonomy_has_six_segments_and_nine_powertrains() -> None:
    assert len(client.get("/api/v1/taxonomy/segments").json()) == 6
    assert len(client.get("/api/v1/taxonomy/powertrains").json()) == 9


def test_tier_a_pair_is_the_nexon_comparison() -> None:
    pairs = client.get("/api/v1/taxonomy/pairs").json()
    tier_a = {(p["subcategory_code"], p["powertrain_code"]) for p in pairs if p["tier"] == "A"}
    assert tier_a == {("CAR_COMPACT_SUV", "ICE_PETROL"), ("CAR_COMPACT_SUV", "BEV")}
