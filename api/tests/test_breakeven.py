import pytest

from app.calc.breakeven import Outcome, breakeven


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
