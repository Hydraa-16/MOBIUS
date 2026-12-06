"""Track 3 numerical and contract checks independent of production engine data."""

import json
from uuid import uuid4

import pytest
from fastapi.testclient import TestClient
from pydantic import ValidationError

from app.calc.breakeven import Outcome, numerical_breakeven
from app.calc.quality import FIELDS, quality_shares
from app.calc.sensitivity import ParameterRange, tornado
from app.main import app
from app.provenance.snapshot import snapshot_hash
from app.routers.analysis import perturb_snapshots
from app.schemas import PairOfRuns, Scenario
from app.vehicle_ingest import Quality


def scenario(**changes: object) -> dict[str, object]:
    data: dict[str, object] = {
        "dataset_version": "seed-v0.1",
        "lifetime_km": 150000,
        "years": 10,
        "grid_scenario": "constant",
        "blend": "E20",
        "full_chain": False,
        "occupancy": 1,
        "battery_replacement": 0,
        "cell_country": "IN",
        "overrides": {"eta_chg": 0.9},
        "user_assumptions": ["eta_chg"],
    }
    return {**data, **changes}


def test_scenario_contract_and_hash_are_deterministic() -> None:
    parsed = Scenario.model_validate(scenario())
    assert parsed.blend == "E20"
    assert snapshot_hash(parsed.model_dump(mode="json")) == snapshot_hash(
        Scenario.model_validate(scenario()).model_dump(mode="json")
    )


@pytest.mark.parametrize(
    "changes",
    [
        {"lifetime_km": 0},
        {"years": 0},
        {"occupancy": 0},
        {"overrides": {"eta_chg": 0}},
        {"overrides": {}, "user_assumptions": ["eta_chg"]},
        {"grid_scenario": "user_defined"},
        {"user_assumptions": ["eta_chg", "eta_chg"]},
    ],
)
def test_invalid_scenario_is_rejected(changes: dict[str, object]) -> None:
    with pytest.raises(ValidationError):
        Scenario.model_validate(scenario(**changes))


def test_comparison_requires_distinct_runs() -> None:
    run_id = uuid4()
    with pytest.raises(ValidationError):
        PairOfRuns(run_ids=(run_id, run_id))


def test_numerical_breakeven_interpolates_and_checks_units() -> None:
    ev = [(0, 100), (100, 140), (200, 180)]
    ice = [(0, 0), (100, 100), (200, 200)]
    result = numerical_breakeven(ev, ice)
    assert result.outcome == Outcome.EV_LOWER_BEYOND
    assert result.d_star_km == pytest.approx(166.66666666666666)
    with pytest.raises(ValueError, match="aligned"):
        numerical_breakeven(ev, ice[:-1])


@pytest.mark.parametrize(
    ("differences", "outcome", "distance"),
    [
        ([0, 0, 0], Outcome.NO_CROSSOVER, None),
        ([1, 0, 1], Outcome.EV_NEVER_LOWER, None),
        ([1, 0, -1], Outcome.EV_LOWER_BEYOND, 100),
        ([-1, 0, 1], Outcome.EV_LOWER_UNTIL, 100),
        ([0, -1, -2], Outcome.EV_LOWER_FROM_START, 0),
        ([1, -1, 1], Outcome.MULTIPLE_CROSSOVERS, 50),
    ],
)
def test_numerical_breakeven_edge_cases(
    differences: list[float], outcome: Outcome, distance: float | None
) -> None:
    ice = [(index * 100, 0.0) for index in range(len(differences))]
    ev = [(index * 100, value) for index, value in enumerate(differences)]
    result = numerical_breakeven(ev, ice)
    assert result.outcome == outcome
    assert result.d_star_km == distance


def test_quality_shares_each_field_sums_to_one_and_flags_overlap() -> None:
    base = {
        "source_type": "government",
        "verification": "verified",
        "origin": "india",
        "transformation": "none",
        "estimation_basis": "measured",
        "publication_status": "published",
    }
    proxy = {
        **base,
        "origin": "foreign_or_generic",
        "transformation": "adapted",
        "estimation_basis": "estimated",
    }
    result = quality_shares(
        [
            {"code": "grid_ef", "value": 80, "quality": base},
            {"code": "battery_ef", "value": 20, "quality": proxy},
        ],
        100,
        {"battery_ef"},
    )
    for field in FIELDS:
        assert sum(result["by_field"][field].values()) == pytest.approx(1)
    assert result["proxy"] == 0
    assert result["adapted"] == result["estimated"] == 0.2
    assert result["user_assumption"] == 0.2
    with pytest.raises(ValueError, match="do not sum"):
        quality_shares([{"code": "x", "value": 80, "quality": base}], 100, set())
    with pytest.raises(ValidationError):
        Quality.model_validate({**base, "source_type": "unknown"})
    with pytest.raises(ValidationError):
        quality_shares(
            [{"code": "x", "value": 100, "quality": {**base, "origin": "wrong"}}], 100, set()
        )
    with pytest.raises(ValueError, match="negative contributions"):
        quality_shares([{"code": "x", "value": -1, "quality": base}], 100, set())
    with pytest.raises(ValueError, match="negative contributions"):
        quality_shares([{"code": "x", "value": float("inf"), "quality": base}], 100, set())
    with pytest.raises(ValueError, match="positive gross"):
        quality_shares([{"code": "x", "value": 0, "quality": base}], 0, set())
    with pytest.raises(ValueError, match="do not sum"):
        quality_shares([{"code": "x", "value": 101, "quality": base}], 100, set())


def test_api_rejects_bad_scenario_before_database_access() -> None:
    response = TestClient(app).post(
        "/api/v1/runs", json={"variant_id": str(uuid4()), "scenario": scenario(years=0)}
    )
    assert response.status_code == 422
    assert response.json()["error"]["code"] == "VALIDATION_ERROR"


@pytest.mark.parametrize(
    "change",
    [
        {"overrides": {"eta_chg": 0}},
        {"overrides": {"eta_batt": 0}},
        {"lifetime_km": float("inf")},
        {"lifetime_km": float("nan")},
        {"occupancy": float("inf")},
    ],
)
def test_api_serializes_invalid_physical_inputs_as_422(change: dict[str, object]) -> None:
    response = TestClient(app).post(
        "/api/v1/runs",
        content=json.dumps({"variant_id": str(uuid4()), "scenario": scenario(**change)}),
        headers={"content-type": "application/json"},
    )
    assert response.status_code == 422
    assert response.json()["error"]["code"] == "VALIDATION_ERROR"


def test_tornado_ranks_by_largest_effect_and_perturbs_shared_input() -> None:
    ranges = [
        ParameterRange("shared", "Shared factor", "kg/km", 1, 0.5, 1.5),
        ParameterRange("ev_only", "EV factor", "kg/km", 1, 0, 2),
    ]

    def difference(code: str, value: float) -> float:
        shared = value if code == "shared" else 1
        ev_factor = value if code == "ev_only" else 1
        ev = 100 + 10 * shared + 20 * ev_factor
        ice = 80 + 5 * shared
        return ev - ice

    baseline, bars = tornado(ranges, difference)
    assert baseline == 45
    assert [bar.code for bar in bars] == ["ev_only", "shared"]
    assert bars[1].low_difference == pytest.approx(42.5)
    assert bars[1].high_difference == pytest.approx(47.5)
    with pytest.raises(ValueError, match="baselines"):
        tornado(ranges, lambda code, value: value + (1 if code == "shared" else 0))


def test_quality_foreign_adapted_is_not_proxy() -> None:
    quality = {
        "source_type": "peer_reviewed",
        "verification": "unverified",
        "origin": "foreign_or_generic",
        "transformation": "adapted",
        "estimation_basis": "measured",
        "publication_status": "draft",
    }
    result = quality_shares([{"code": "x", "value": 10, "quality": quality}], 10, set())
    assert result["proxy"] == 0
    assert result["adapted"] == 1


def test_lifetime_perturbation_reaches_both_scenarios_without_mutation() -> None:
    ev = {
        "synthetic": True,
        "variant": {"powertrain_code": "BEV"},
        "scenario": {"lifetime_km": 150000},
        "parameters": {"lifetime_km": 150000},
    }
    ice = {
        "synthetic": True,
        "variant": {"powertrain_code": "ICE_PETROL"},
        "scenario": {"lifetime_km": 150000},
        "parameters": {"lifetime_km": 150000},
    }
    low_ev, low_ice = perturb_snapshots(ev, ice, "lifetime_km", 100000)
    high_ev, high_ice = perturb_snapshots(ev, ice, "lifetime_km", 200000)
    assert low_ev["scenario"]["lifetime_km"] == low_ice["scenario"]["lifetime_km"] == 100000
    assert high_ev["scenario"]["lifetime_km"] == high_ice["scenario"]["lifetime_km"] == 200000
    assert ev["scenario"]["lifetime_km"] == ice["scenario"]["lifetime_km"] == 150000
