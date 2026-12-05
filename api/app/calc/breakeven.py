"""Breakeven distance, equation (4): d* = (F_EV − F_ICE) / (v_ICE − v_EV)."""

from collections.abc import Sequence
from dataclasses import dataclass
from enum import StrEnum
from itertools import pairwise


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
        if df < 0:
            return Breakeven(Outcome.EV_LOWER_FROM_START, 0.0, True)
        if df > 0:
            return Breakeven(Outcome.EV_NEVER_LOWER, None, None)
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


def numerical_breakeven(
    ev_points: Sequence[tuple[float, float]],
    ice_points: Sequence[tuple[float, float]],
) -> Breakeven:
    """Find the first sign change in piecewise-linear cumulative curves."""
    if len(ev_points) != len(ice_points) or len(ev_points) < 2:
        raise ValueError("aligned curves need at least two points")
    distances = [point[0] for point in ev_points]
    if distances != [point[0] for point in ice_points] or any(
        right <= left for left, right in pairwise(distances)
    ):
        raise ValueError("curves must share strictly increasing distances")
    differences = [ev[1] - ice[1] for ev, ice in zip(ev_points, ice_points, strict=True)]
    first_nonzero = next((value for value in differences if value != 0), None)
    if first_nonzero is None:
        return Breakeven(Outcome.NO_CROSSOVER, None, None)
    for index in range(1, len(distances)):
        previous, current = differences[index - 1], differences[index]
        if previous == 0 or current == 0 or previous * current > 0:
            continue
        distance = distances[index - 1] + (distances[index] - distances[index - 1]) * (
            -previous / (current - previous)
        )
        outcome = Outcome.EV_LOWER_BEYOND if first_nonzero > 0 else Outcome.EV_LOWER_UNTIL
        return Breakeven(outcome, distance, True)
    # Equality at a sampled point can separate opposite signs. A touch without
    # a sign change is not a breakeven.
    nonzero = [(index, value) for index, value in enumerate(differences) if value != 0]
    for (left_i, left), (right_i, right) in pairwise(nonzero):
        if left * right < 0:
            distance = next(distances[i] for i in range(left_i + 1, right_i) if differences[i] == 0)
            outcome = Outcome.EV_LOWER_BEYOND if first_nonzero > 0 else Outcome.EV_LOWER_UNTIL
            return Breakeven(outcome, distance, True)
    outcome = Outcome.EV_NEVER_LOWER if first_nonzero > 0 else Outcome.EV_LOWER_FROM_START
    return Breakeven(outcome, 0.0 if first_nonzero < 0 else None, first_nonzero < 0)
