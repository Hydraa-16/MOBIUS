"""Breakeven distance, equation (4): d* = (F_EV − F_ICE) / (v_ICE − v_EV)."""

from dataclasses import dataclass
from enum import StrEnum


class Outcome(StrEnum):
    EV_LOWER_BEYOND = "ev_lower_beyond_d"
    EV_LOWER_FROM_START = "ev_lower_from_first_km"
    EV_LOWER_UNTIL = "ev_lower_only_up_to_d"
    EV_NEVER_LOWER = "ev_never_lower"
    NO_CROSSOVER = "no_crossover"


@dataclass(frozen=True)
class Breakeven:
    outcome: Outcome
    d_star_km: float | None
    within_lifetime: bool | None


def breakeven(
    f_ev: float, v_ev: float, f_ice: float, v_ice: float, lifetime_km: float | None = None
) -> Breakeven:
    """Analytical crossover for constant per-km emissions (sign table in methodology §2.3).

    With a year-by-year grid or a battery replacement, use the numerical crossover on the
    cumulative curves instead.
    """
    dv = v_ice - v_ev
    df = f_ev - f_ice
    if dv == 0:
        return Breakeven(Outcome.NO_CROSSOVER, None, None)
    if dv > 0:
        if df <= 0:
            return Breakeven(Outcome.EV_LOWER_FROM_START, 0.0, True)
        outcome = Outcome.EV_LOWER_BEYOND
    else:
        if df >= 0:
            return Breakeven(Outcome.EV_NEVER_LOWER, None, None)
        outcome = Outcome.EV_LOWER_UNTIL
    d = df / dv
    within = None if lifetime_km is None else d <= lifetime_km
    return Breakeven(outcome, d, within)
