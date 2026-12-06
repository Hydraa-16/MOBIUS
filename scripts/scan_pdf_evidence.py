"""Print numbered PDF pages and excerpts matching a research term."""

import argparse
import re
import sys
from pathlib import Path

import pymupdf

sys.stdout.reconfigure(encoding="utf-8")


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("pdf", type=Path)
    parser.add_argument("pattern")
    parser.add_argument("--context", type=int, default=160)
    parser.add_argument("--limit", type=int, default=25)
    args = parser.parse_args()
    pattern = re.compile(args.pattern, re.IGNORECASE)
    doc = pymupdf.open(args.pdf)
    count = 0
    for index, page in enumerate(doc):
        content = re.sub(r"\s+", " ", page.get_text())
        for match in pattern.finditer(content):
            excerpt = content[
                max(0, match.start() - args.context) : match.end() + args.context
            ]
            print(f"PDF page {index + 1}: {excerpt}")
            count += 1
            if count >= args.limit:
                return


if __name__ == "__main__":
    main()
