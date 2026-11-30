"""Deterministic UUIDv5 identifiers, identical to mobius_uuid5() in db/migrations/0001_init.sql."""

import uuid

MOBIUS_NAMESPACE = uuid.UUID("6d6f6269-7573-4c43-a000-000000000001")


def mobius_uuid5(natural_key: str) -> uuid.UUID:
    return uuid.uuid5(MOBIUS_NAMESPACE, natural_key)


def process_id(dataset_version: str, code: str) -> uuid.UUID:
    return mobius_uuid5(f"process:{dataset_version}:{code}")
