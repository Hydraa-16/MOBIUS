"""V1–V18 acceptance checks (docs/validation.md).

Each check is a test marked @pytest.mark.check("Vnn"). Replace the `pytest.skip` with the
real check when its owner implements it. Keep one test per check id at minimum; add more
tests with the same marker as needed.
"""

import os

import pytest

OPEN = "not implemented"


@pytest.mark.check("V1")
def test_v01_unit_conversions() -> None:
    """Owner: Adnan (2). Every unit family round-trips within 1e-9 relative."""
    pytest.skip(OPEN)


@pytest.mark.check("V2")
def test_v02_boundary_tags() -> None:
    """Owner: Susnata (1). Zero boundary-tag violations in any product system."""
    pytest.skip(OPEN)


@pytest.mark.check("V3")
def test_v03_provider_completeness() -> None:
    """Owner: Adnan (2). A run with an input lacking provider or cut-off is refused."""
    pytest.skip(OPEN)


@pytest.mark.check("V4")
def test_v04_stage_sums() -> None:
    """Owner: Adnan (2). Stage sums equal the total within 1e-6 relative."""
    pytest.skip(OPEN)


@pytest.mark.check("V5")
@pytest.mark.db
def test_v05_published_rows_immutable() -> None:
    """Owner: Susnata (1). Edits to published rows are rejected (and logged by the API)."""
    import sqlalchemy as sa

    url = os.environ["MOBIUS_TEST_DATABASE_URL"]
    eng = sa.create_engine(url)
    with eng.connect() as conn:
        tx = conn.begin()
        try:
            conn.execute(sa.text("INSERT INTO mobius.dataset_version(label) VALUES ('v5-test') "))
            conn.execute(
                sa.text(
                    "UPDATE mobius.dataset_version SET status='published' WHERE label='v5-test'"
                )
            )
            with pytest.raises(sa.exc.DBAPIError, match="PUBLISHED_IMMUTABLE"):
                nested = conn.begin_nested()
                try:
                    conn.execute(
                        sa.text(
                            "UPDATE mobius.dataset_version SET change_log='x' WHERE label='v5-test'"
                        )
                    )
                finally:
                    nested.rollback()
        finally:
            tx.rollback()


@pytest.mark.check("V6")
def test_v06_desktop_vs_ipc() -> None:
    """Owner: Adnan (2). openLCA Desktop and IPC totals and stages agree within 0.1%."""
    pytest.skip(OPEN)


@pytest.mark.check("V7")
def test_v07_perturbation_direction() -> None:
    """Owner: Udarsh (3). Sign of each parameter's effect matches the hand calculation."""
    pytest.skip(OPEN)


@pytest.mark.check("V8")
def test_v08_engine_failures() -> None:
    """Owner: Adnan (2). Engine down, timeout and bad input give the right error; no stuck jobs."""
    pytest.skip(OPEN)


@pytest.mark.check("V9")
def test_v09_rerun_from_snapshot() -> None:
    """Owner: Udarsh (3). Rerunning from a snapshot gives the same hash and values."""
    pytest.skip(OPEN)


@pytest.mark.check("V10")
def test_v10_use_stage_hand_check() -> None:
    """Owner: Udarsh (3). Engine use stage within 0.1% of app.calc.use_phase."""
    pytest.skip(OPEN)


@pytest.mark.check("V11")
def test_v11_quality_shares() -> None:
    """Owner: Udarsh (3). Each quality field's shares sum to 100%."""
    pytest.skip(OPEN)


@pytest.mark.check("V12")
def test_v12_licence_audit() -> None:
    """Owner: Susnata (1). No source without a licence record (v_licence_audit empty)."""
    pytest.skip(OPEN)


@pytest.mark.check("V13")
def test_v13_taxonomy_functional_unit() -> None:
    """Owner: Susnata (1). Cross-functional-unit comparison refused."""
    pytest.skip(OPEN)


@pytest.mark.check("V14")
def test_v14_independent_hand_calculation() -> None:
    """Owner: Udarsh (3). Total within 0.5%; each stage within 1% (0.1 kg floor under 10 kg)."""
    pytest.skip(OPEN)


@pytest.mark.check("V15")
def test_v15_composition_mass_balance() -> None:
    """Owner: Susnata (1). Composition within 3% of kerb weight (v_composition_balance)."""
    pytest.skip(OPEN)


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
    """Owner: Udarsh (3). Pinned reference product system gives the same result and hash."""
    pytest.skip(OPEN)
