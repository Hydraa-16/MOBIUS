"""Track 1 record names and units resolve to the exact solver inputs."""

from pathlib import Path

import pytest
import yaml

from app.parameter_resolution import canonical_parameter, slider_step

RECORDS = Path(__file__).resolve().parents[2] / "data" / "records" / "parameters"


@pytest.mark.parametrize(
    ("source", "target", "base", "unit"),
    [
        ("charging_efficiency", "eta_chg", 0.870, "fraction"),
        ("td_loss_share", "lambda_td", 0.1763, "fraction"),
        ("petrol_density", "density", 0.7475, "kg/L"),
        ("petrol_ncv", "ncv", 44.3, "MJ/kg"),
        ("petrol_co2_ef", "ef_fuel", 69.3, "kg CO2/GJ"),
    ],
)
def test_actual_track1_record_units(source: str, target: str, base: float, unit: str) -> None:
    record = yaml.safe_load((RECORDS / f"{source}.yaml").read_text())
    row = canonical_parameter(
        {
            "code": record["code"],
            "unit_symbol": record["unit"],
            "base_value": record["value"],
            "low_value": record["range"]["low"],
            "high_value": record["range"]["high"],
            "locator": record["source"]["locator"],
        }
    )
    assert row["code"] == target
    assert row["base_value"] == pytest.approx(base)
    assert row["unit_symbol"] == unit
    assert row["original_code"] == source
    assert row["locator"] == record["source"]["locator"]


def test_unknown_unit_fails_closed() -> None:
    with pytest.raises(ValueError, match="unsupported unit"):
        canonical_parameter({"code": "petrol_density", "unit_symbol": "gallon"})


@pytest.mark.parametrize(
    ("low", "high", "step"),
    [(0.8, 0.95, 0.001), (150_000, 200_000, 100), (13, 17.44, 0.01), (None, 1, 0), (2, 2, 0)],
)
def test_slider_step_spans_about_one_hundred_positions(
    low: float | None, high: float | None, step: float
) -> None:
    assert slider_step(low, high) == pytest.approx(step)
