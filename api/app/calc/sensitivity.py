"""Deterministic one-at-a-time sensitivity over a two-run difference."""

from collections.abc import Callable, Sequence
from dataclasses import dataclass
from math import isfinite


@dataclass(frozen=True)
class ParameterRange:
    code: str
    label: str
    unit: str
    base: float
    low: float
    high: float


@dataclass(frozen=True)
class TornadoBar:
    code: str
    label: str
    unit: str
    low_value: float
    high_value: float
    low_difference: float
    high_difference: float


def tornado(
    ranges: Sequence[ParameterRange],
    difference_at: Callable[[str, float], float],
    baseline_difference: float | None = None,
) -> tuple[float, list[TornadoBar]]:
    """Evaluate low/base/high for each parameter and sort by largest absolute effect.

    `difference_at` must rerun both vehicles whenever a parameter is shared. It returns
    EV minus ICE in kg CO2e under the same functional unit and boundary.
    """
    if not ranges:
        raise ValueError("at least one sourced parameter range is required")
    if len({item.code for item in ranges}) != len(ranges):
        raise ValueError("parameter codes must be unique")
    for item in ranges:
        if not all(isfinite(value) for value in (item.low, item.base, item.high)):
            raise ValueError("parameter range must be finite")
        if not item.low <= item.base <= item.high:
            raise ValueError(f"invalid range for {item.code}")
    if baseline_difference is None:
        baselines = [difference_at(item.code, item.base) for item in ranges]
        if not all(isfinite(value) for value in baselines):
            raise ValueError("baseline difference must be finite")
        baseline = baselines[0]
        if any(abs(value - baseline) > max(1e-9, abs(baseline) * 1e-9) for value in baselines[1:]):
            raise ValueError("parameter baselines are not the same scenario")
    else:
        if not isfinite(baseline_difference):
            raise ValueError("baseline difference must be finite")
        baseline = baseline_difference
    bars = []
    for item in ranges:
        low = difference_at(item.code, item.low)
        high = difference_at(item.code, item.high)
        if not isfinite(low) or not isfinite(high):
            raise ValueError("sensitivity difference must be finite")
        bars.append(TornadoBar(item.code, item.label, item.unit, item.low, item.high, low, high))
    bars.sort(
        key=lambda bar: (
            -max(abs(bar.low_difference - baseline), abs(bar.high_difference - baseline)),
            bar.code,
        )
    )
    return baseline, bars
