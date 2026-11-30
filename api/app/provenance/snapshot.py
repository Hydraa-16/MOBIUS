"""Run snapshots: canonical JSON and SHA-256 hashing (V9, V18).

The canonical form is: keys sorted, no insignificant whitespace, UTF-8, floats in
shortest round-trip repr, NaN/Infinity rejected. Identical inputs always hash identically.
"""

import hashlib
import json
from typing import Any


def canonical_json(obj: Any) -> str:
    return json.dumps(
        obj, sort_keys=True, separators=(",", ":"), ensure_ascii=False, allow_nan=False
    )


def snapshot_hash(snapshot: dict[str, Any]) -> str:
    return hashlib.sha256(canonical_json(snapshot).encode("utf-8")).hexdigest()


def file_sha256(path: str, chunk: int = 1 << 20) -> str:
    """Hash a preserved source document (stored on source_document.sha256)."""
    h = hashlib.sha256()
    with open(path, "rb") as f:
        while block := f.read(chunk):
            h.update(block)
    return h.hexdigest()
