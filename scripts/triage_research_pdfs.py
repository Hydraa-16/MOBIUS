"""Print a compact title/keyword index for unread local PDF evidence."""

import csv
import re
import sys
from pathlib import Path

import pymupdf

sys.stdout.reconfigure(encoding="utf-8")

INVENTORY = Path("docs/tracks/track-3/source_inventory.csv")
ROOT = Path("D:/MOBIUS")
TERMS = re.compile(
    r"\b(?:LFP|NMC|lithium.ion|battery|Nexon|polymer|tyre|rubber|refrigerant|vehicle composition|bill of materials)\b",
    re.IGNORECASE,
)


def main() -> None:
    with INVENTORY.open(encoding="utf-8-sig", newline="") as source:
        rows = list(csv.DictReader(source))
    for row in rows:
        name = row["relative_path"]
        if (
            row["inspected"] == "true"
            or not name.lower().endswith(".pdf")
            or "!/" in name
        ):
            continue
        if "EPD document" in name:
            continue
        path = ROOT / name
        if not path.exists():
            print(name, "MISSING", sep=" | ")
            continue
        try:
            doc = pymupdf.open(path)
            first = " ".join(doc[i].get_text() for i in range(min(2, len(doc))))
            title = re.sub(r"\s+", " ", first[:500])[:180]
            matches = sorted({m.group().lower() for m in TERMS.finditer(first)})
            print(name, len(doc), ",".join(matches), title, sep=" | ")
        except (OSError, RuntimeError) as exc:
            print(name, type(exc).__name__, str(exc)[:80], sep=" | ")


if __name__ == "__main__":
    main()
