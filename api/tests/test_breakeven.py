import pytest

from app.calc.breakeven import Outcome, breakeven, numerical_breakeven


@pytest.mark.parametrize(
    ("f_ev", "v_ev", "f_ice", "v_ice", "outcome", "d"),
    [
        (12_000, 0.10, 6_000, 0.16, Outcome.EV_LOWER_BEYOND, 100_000),
        (5_000, 0.10, 6_000, 0.16, Outcome.EV_LOWER_FROM_START, 0.0),
        (5_000, 0.20, 6_000, 0.16, Outcome.EV_LOWER_UNTIL, 25_000),
        (7_000, 0.20, 6_000, 0.16, Outcome.EV_NEVER_LOWER, None),
        (7_000, 0.16, 6_000, 0.16, Outcome.EV_NEVER_LOWER, None),
        (5_000, 0.16, 6_000, 0.16, Outcome.EV_LOWER_FROM_START, 0.0),
        (6_000, 0.16, 6_000, 0.16, Outcome.NO_CROSSOVER, None),
    ],
)
def test_sign_table(
    f_ev: float, v_ev: float, f_ice: float, v_ice: float, outcome: Outcome, d: float | None
) -> None:
    r = breakeven(f_ev, v_ev, f_ice, v_ice)
    assert r.outcome is outcome
    if d is None:
        assert r.d_star_km is None
    else:
        assert r.d_star_km == pytest.approx(d)


def test_beyond_lifetime_flagged() -> None:
    r = breakeven(12_000, 0.10, 6_000, 0.16, lifetime_km=80_000)
    assert r.within_lifetime is False


def test_numerical_first_crossover_and_later_reversal() -> None:
    result = numerical_breakeven(
        [(0, 10), (10, 0), (20, -10), (30, 10)],
        [(0, 0), (10, 0), (20, 0), (30, 0)],
    )
    assert result.outcome is Outcome.MULTIPLE_CROSSOVERS
    assert result.d_star_km == 10
    assert result.crossovers_km == (10, 25)


def test_numerical_equality_interval_uses_first_equal_distance() -> None:
    result = numerical_breakeven(
        [(0, 1), (10, 0), (20, 0), (30, -1)],
        [(0, 0), (10, 0), (20, 0), (30, 0)],
    )
    assert result.d_star_km == 10


def test_numerical_endpoint_equality_does_not_claim_future_advantage() -> None:
    result = numerical_breakeven([(0, 2), (10, 1), (20, 0)], [(0, 0), (10, 0), (20, 0)])
    assert result.outcome is Outcome.ENDPOINT_EQUALITY
    assert result.d_star_km == 20
    assert result.crossovers_km == (20,)


@pytest.mark.parametrize("invalid", [float("nan"), float("inf"), -float("inf")])
def test_numerical_rejects_nonfinite(invalid: float) -> None:
    with pytest.raises(ValueError, match="finite"):
        numerical_breakeven([(0, 1), (10, invalid)], [(0, 0), (10, 0)])


def test_numerical_without_crossing_matches_analytical_reading() -> None:
    never = numerical_breakeven([(0, 2), (10, 3)], [(0, 0), (10, 0)])
    assert never.outcome is Outcome.EV_NEVER_LOWER
    assert never.d_star_km is None and never.within_lifetime is None
    start = numerical_breakeven([(0, -2), (10, -3)], [(0, 0), (10, 0)])
    assert start.outcome is Outcome.EV_LOWER_FROM_START
    assert start.d_star_km == 0.0 and start.within_lifetime is True
