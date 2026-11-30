"""Reference use-phase equations (2) and (3) from docs/methodology.md.

These document the method and back the hand checks (V10, V14). They do not replace the
engine: production results always come from openLCA (or the labelled NumPy fallback).
"""

from collections.abc import Sequence


def tailpipe_factor_kg_per_l(
    ef_kg_co2_per_gj: float,
    ncv_mj_per_kg: float,
    density_kg_per_l: float,
    petrol_volume_share: float = 1.0,
) -> float:
    """Fossil tailpipe CO2 per litre of blended fuel.

    EF_tailpipe = EF(kg CO2/GJ) × NCV(MJ/kg) × density(kg/L) × petrol share / 1000.
    Use the density and NCV of the petrol component so only fossil carbon is counted.
    IPCC 2006 defaults (69.3, 44.3) at 0.752 kg/L give ≈ 2.31 kg CO2/L for E0.
    """
    if not 0.0 <= petrol_volume_share <= 1.0:
        raise ValueError("petrol_volume_share must be within [0, 1]")
    return ef_kg_co2_per_gj * ncv_mj_per_kg * density_kg_per_l * petrol_volume_share / 1000.0


def use_phase_ev(
    distance_by_year_km: Sequence[float],
    grid_factor_by_year: Sequence[float],
    eta_batt_km_per_kwh: float,
    eta_chg: float,
    lambda_td: float,
    k_rw: float = 1.0,
) -> float:
    """Equation (2): Σ_y L_y / (η_batt·k_rw) · 1/η_chg · 1/(1−λ_T&D) · EF_grid(y).

    k_rw must be 1 when η_batt is already a real-world measurement (applied once only).
    """
    if len(distance_by_year_km) != len(grid_factor_by_year):
        raise ValueError("distance and grid-factor series must have the same length")
    if not (0 < eta_chg <= 1 and 0 <= lambda_td < 1 and eta_batt_km_per_kwh > 0 and k_rw > 0):
        raise ValueError("efficiency or loss parameter out of range")
    total = 0.0
    for l_y, ef_y in zip(distance_by_year_km, grid_factor_by_year, strict=True):
        battery_kwh = l_y / (eta_batt_km_per_kwh * k_rw)
        generated_kwh = battery_kwh / eta_chg / (1.0 - lambda_td)
        total += generated_kwh * ef_y
    return total


def use_phase_ice(
    lifetime_km: float,
    fe_test_km_per_l: float,
    ef_tailpipe_kg_per_l: float,
    ef_wtt_kg_per_l: float = 0.0,
    k_rw: float = 1.0,
) -> float:
    """Equation (3): L / (FE_test·k_rw) · (EF_tailpipe + EF_WTT). EF_WTT = 0 in the base case."""
    if fe_test_km_per_l <= 0 or k_rw <= 0:
        raise ValueError("fuel economy and k_rw must be positive")
    return lifetime_km / (fe_test_km_per_l * k_rw) * (ef_tailpipe_kg_per_l + ef_wtt_kg_per_l)


def even_distance(lifetime_km: float, years: int) -> list[float]:
    """Split a lifetime distance evenly across years (Σ L_y = L)."""
    if years <= 0:
        raise ValueError("years must be positive")
    return [lifetime_km / years] * years
