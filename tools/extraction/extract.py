"""AI-assisted extraction CLI (stub). Owner: Track 5.

Proposes values from a preserved source; never writes VERIFIED records.
"""

import argparse
import hashlib
import json
import sys
from pathlib import Path


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for block in iter(lambda: f.read(1 << 20), b""):
            h.update(block)
    return h.hexdigest()


def main() -> int:
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("document", type=Path)
    p.add_argument("--out", type=Path, default=Path("data/records/proposed"))
    args = p.parse_args()

    if not args.document.is_file():
        print(f"not a file: {args.document}", file=sys.stderr)
        return 2

    proposal = {
        "source_document_sha256": sha256(args.document),
        "verification": "unverified",
        "publication_status": "draft",
        "extraction": {"method": "ai", "status": "not implemented"},
        "values": [],
    }
    args.out.mkdir(parents=True, exist_ok=True)
    out = args.out / f"{args.document.stem}.proposal.json"
    out.write_text(json.dumps(proposal, indent=2) + "\n")
    print(f"wrote {out}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
