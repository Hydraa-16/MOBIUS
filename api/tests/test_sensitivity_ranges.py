"""Source-backed ranges for the inputs consumed by each vehicle."""

from contextlib import nullcontext
from uuid import uuid4

import pytest
from fastapi.testclient import TestClient

from app.engine_adapter import SyntheticMatrixAdapter
from app.execution import get_execution
from app.main import app
from app.routers.analysis import _supported_range


def snapshot(
    code: str,
    low: float | None,
    high: float | None,
    base: float = 5,
    unit: str = "kg",
    basis: str = "mass",
    powertrain: str = "BEV",
) -> dict:
    return {
        "synthetic": True,
        "variant": {"powertrain_code": powertrain},
        "scenario": {"lifetime_km": 150000},
        "parameters": {code: base},
        "parameter_defs": {
            code: {
                "low": low,
                "high": high,
                "unit": unit,
                "measurement_basis": basis,
                "label": code,
                "source_id": "x",
            }
        },
    }


@pytest.mark.parametrize(
    ("ev_bounds", "ice_bounds", "reason"),
    [
        ((None, 8), (2, 9), "No distinct sourced range"),
        ((1, 8), (2, None), "No distinct sourced range"),
        ((None, None), (None, None), "No distinct sourced range"),
        ((1, 3), (4, 8), "Sourced ranges do not overlap"),
    ],
)
def test_shared_range_exclusions(ev_bounds, ice_bounds, reason):
    ev = snapshot("lifetime_km", *ev_bounds, base=150000)
    ice = snapshot("lifetime_km", *ice_bounds, base=150000, powertrain="ICE_PETROL")
    _, actual = _supported_range("lifetime_km", ev, ice)
    assert actual == reason


def test_shared_range_intersects_and_checks_compatibility():
    ev = snapshot("lifetime_km", 100000, 200000, base=150000)
    ice = snapshot("lifetime_km", 120000, 180000, base=150000, powertrain="ICE_PETROL")
    result, reason = _supported_range("lifetime_km", ev, ice)
    assert reason is None and result is not None
    assert (result["low"], result["high"]) == (120000, 180000)
    ice["parameter_defs"]["lifetime_km"]["unit"] = "mile"
    assert _supported_range("lifetime_km", ev, ice)[1] == "Shared parameter units differ"
    ice["parameter_defs"]["lifetime_km"]["unit"] = "kg"
    ice["scenario"]["lifetime_km"] = 170000
    assert _supported_range("lifetime_km", ev, ice)[1] == "Shared effective baselines differ"


@pytest.mark.parametrize(("code", "powertrain"), [("grid_ef", "BEV"), ("fe_test", "ICE_PETROL")])
def test_vehicle_specific_range(code, powertrain):
    ev = snapshot(code, 1, 9, powertrain="BEV")
    ice = snapshot(code, 1, 9, powertrain="ICE_PETROL")
    selected, reason = _supported_range(code, ev, ice)
    assert reason is None and selected is not None
    assert (selected["low"], selected["high"]) == (1, 9)


def test_production_range_requires_source_permission_for_applicable_vehicle():
    ev = snapshot("grid_ef", 1, 9)
    ev["synthetic"] = False
    ice = snapshot("grid_ef", 1, 9, powertrain="ICE_PETROL")
    assert _supported_range("grid_ef", ev, ice)[1] == (
        "Source permission unavailable for an applicable vehicle"
    )
    ev["parameter_defs"]["grid_ef"]["source_permissions"] = {
        "store": True,
        "transform": True,
        "display": True,
    }
    assert _supported_range("grid_ef", ev, ice)[1] is None


def test_tornado_api_missing_bound_returns_source_required(monkeypatch):
    from app.routers import analysis

    ev = snapshot("lifetime_km", None, 200000, base=150000)
    ice = snapshot("lifetime_km", 100000, 200000, base=150000, powertrain="ICE_PETROL")
    for item in (ev, ice):
        item["versions"] = {"engine": "synthetic-matrix-v1"}
        item["scenario"]["user_assumptions"] = []

    class Service:
        adapter = SyntheticMatrixAdapter()
        timeout_s = 1

        def db(self):
            return nullcontext(None)

        def calculation_guard(self):
            return nullcontext()

    def pair(db, ids, execution):
        return (({"snapshot": ev}, {}), ({"snapshot": ice}, {}))

    monkeypatch.setattr(analysis, "_pair", pair)
    app.dependency_overrides[get_execution] = Service
    try:
        ids = [str(uuid4()), str(uuid4())]
        response = TestClient(app).post("/api/v1/sensitivity/tornado", json={"run_ids": ids})
        assert response.status_code == 409
        assert response.json()["error"]["code"] == "SOURCE_REQUIRED"
    finally:
        app.dependency_overrides.clear()
