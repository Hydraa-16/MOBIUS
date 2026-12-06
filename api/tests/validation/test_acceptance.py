"""V1–V18 acceptance checks (docs/validation.md).

Each check is a test marked @pytest.mark.check("Vnn"). Replace the `pytest.skip` with the
real check when its owner implements it. Track 1's V2, V5, V12, V13 and V15 live in
test_track1_data_core.py. Keep one test per check id at minimum; add more
tests with the same marker as needed.
"""

import pytest

from app.calc.quality import FIELDS, quality_shares
from app.calc.use_phase import use_phase_ev
from app.engine_adapter import SYNTHETIC_MODEL_SHA256, SyntheticMatrixAdapter
from app.provenance.snapshot import snapshot_hash

OPEN = "not implemented"


@pytest.mark.check("V1")
def test_v01_unit_conversions() -> None:
    """Owner: Adnan (2). Every unit family round-trips within 1e-9 relative."""
    pytest.skip(OPEN)


@pytest.mark.check("V3")
def test_v03_provider_completeness() -> None:
    """Owner: Adnan (2). A run with an input lacking provider or cut-off is refused."""
    pytest.skip(OPEN)


@pytest.mark.check("V4")
def test_v04_stage_sums() -> None:
    """Owner: Adnan (2). Stage sums equal the total within 1e-6 relative."""
    pytest.skip(OPEN)


@pytest.mark.check("V6")
def test_v06_desktop_vs_ipc() -> None:
    """Owner: Adnan (2). openLCA Desktop and IPC totals and stages agree within 0.1%."""
    pytest.skip(OPEN)


@pytest.mark.check("V7")
def test_v07_perturbation_direction() -> None:
    """Owner: Udarsh (3). Sign of each parameter's effect matches the hand calculation."""
    baseline = use_phase_ev([15000] * 10, [0.675] * 10, 7.785, 0.9, 0.1763)
    assert use_phase_ev([15000] * 10, [0.727] * 10, 7.785, 0.9, 0.1763) > baseline
    assert use_phase_ev([15000] * 10, [0.675] * 10, 7.785, 0.8, 0.1763) > baseline
    assert use_phase_ev([15000] * 10, [0.675] * 10, 7.9, 0.9, 0.1763) < baseline


@pytest.mark.check("V8")
def test_v08_engine_failures() -> None:
    """Owner: Adnan (2). Engine down, timeout and bad input give the right error; no stuck jobs."""
    pytest.skip(OPEN)


def synthetic_reference() -> dict:
    """Frozen seven-stage input with no dependency on the calculation functions."""
    quality = {
        "source_type": "team",
        "verification": "unverified",
        "origin": "india",
        "transformation": "none",
        "estimation_basis": "estimated",
        "publication_status": "draft",
    }
    return {
        "model_ref": "synthetic-seven-stage-v1",
        "model_content_sha256": SYNTHETIC_MODEL_SHA256,
        "variant": {"powertrain_code": "BEV"},
        "scenario": {
            "lifetime_km": 100000,
            "years": 10,
            "grid_scenario": "constant",
            "blend": "E20",
            "user_assumptions": [],
        },
        "parameters": {
            "grid_ef": 0.3,
            "eta_batt": 5.0,
            "eta_chg": 0.8,
            "lambda_td": 0.1,
            "battery_ef": 80.0,
        },
        "specifications": {
            "materials_kg_co2e": 2000,
            "components_kg_co2e": 500,
            "assembly_kg_co2e": 300,
            "distribution_kg_co2e": 100,
            "eol_kg_co2e": 200,
            "eol_credit_kg_co2e": -300,
            "maintenance_kg_per_km": 0.005,
            "battery_kwh": 30,
        },
        "quality": quality,
    }


@pytest.mark.check("V10")
def test_v10_use_stage_hand_check() -> None:
    """Synthetic: independent wall-side electricity calculation."""
    result = SyntheticMatrixAdapter().calculate(synthetic_reference()).engine_result
    expected_kwh = 100000 / 5 / 0.8 / (1 - 0.1)
    assert result.stages["use"] == pytest.approx(expected_kwh * 0.3, rel=0.001)


@pytest.mark.check("V11")
def test_v11_quality_shares() -> None:
    """Owner: Udarsh (3). Each quality field's shares sum to 100%."""
    quality = {
        "source_type": "team",
        "verification": "unverified",
        "origin": "india",
        "transformation": "none",
        "estimation_basis": "estimated",
        "publication_status": "draft",
    }
    result = quality_shares([{"code": "x", "value": 100, "quality": quality}], 100, set())
    assert all(sum(result["by_field"][field].values()) == 1 for field in FIELDS)
    assert result["estimated"] == 1


@pytest.mark.check("V14")
def test_v14_independent_hand_calculation() -> None:
    """Synthetic: independently known seven process contributions."""
    result = SyntheticMatrixAdapter().calculate(synthetic_reference()).engine_result
    expected = {
        "materials": 2000,
        "components": 500 + 30 * 80,
        "assembly": 300,
        "distribution": 100,
        "use": 100000 / 5 / 0.8 / 0.9 * 0.3,
        "maintenance": 100000 * 0.005,
        "end_of_life": 200,
    }
    for stage, value in expected.items():
        assert result.stages[stage] == pytest.approx(value, rel=0.01, abs=0.1)
    assert result.total_kg_co2e == pytest.approx(sum(expected.values()), rel=0.005)
    assert result.eol_credit_kg_co2e == -300


@pytest.mark.check("V16")
def test_v16_flow_integrity() -> None:
    """Owner: Adnan (2). No missing or duplicated flows."""
    pytest.skip(OPEN)


@pytest.mark.check("V17")
def test_v17_no_double_credit() -> None:
    """Owner: Siddharth (5). Recycled content and EoL credit never both at full value."""
    pytest.skip(OPEN)


@pytest.mark.check("V18")
def test_v18_regression_reference_system() -> None:
    """Synthetic: frozen fixture fingerprint and expected total."""
    reference = synthetic_reference()
    assert (
        snapshot_hash(reference)
        == "a217675bb74e3122d0a1688a3a836250ee657acfd523fcdcf73f74f9bd871092"
    )
    assert SyntheticMatrixAdapter().calculate(
        reference
    ).engine_result.total_kg_co2e == pytest.approx(14333.333333333334)
