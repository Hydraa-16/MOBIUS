import math

import pytest

from app.provenance.ids import MOBIUS_NAMESPACE, mobius_uuid5, process_id
from app.provenance.snapshot import canonical_json, snapshot_hash


def test_hash_ignores_key_order() -> None:
    a = {"dataset_version": "seed-v0.1", "parameters": {"lifetime_km": 150000, "eta_chg": 0.9}}
    b = {"parameters": {"eta_chg": 0.9, "lifetime_km": 150000}, "dataset_version": "seed-v0.1"}
    assert snapshot_hash(a) == snapshot_hash(b)


def test_hash_changes_with_any_value() -> None:
    a = {"parameters": {"lifetime_km": 150000}}
    b = {"parameters": {"lifetime_km": 150001}}
    assert snapshot_hash(a) != snapshot_hash(b)


def test_canonical_form_is_compact() -> None:
    assert canonical_json({"b": 1, "a": [1, 2]}) == '{"a":[1,2],"b":1}'


def test_nan_rejected() -> None:
    with pytest.raises(ValueError):
        snapshot_hash({"x": math.nan})


def test_uuid5_matches_postgres_golden_value() -> None:
    # Value computed by mobius.mobius_uuid5() in db/migrations/0001_init.sql
    assert str(process_id("seed-v0.1", "grid-cea-v22")) == "69a717d6-92dd-5d49-8777-dcf4090a2ef8"
    assert mobius_uuid5("x").version == 5
    assert str(MOBIUS_NAMESPACE) == "6d6f6269-7573-4c43-a000-000000000001"
