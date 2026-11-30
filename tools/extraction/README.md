# AI-assisted extraction (should-have)

Owner: Track 5 (Siddharth).

A language model **proposes** a value, unit, boundary and page locator from a preserved source document. **Nothing is accepted without the two-person review.** No language model is added to the calculation engine.

## Workflow

```bash
python -I tools/extraction/extract.py data/sources/<file>.pdf --out data/records/proposed/
```

Output is a draft record in the [record format](../../data/records/README.md) with `verification: unverified` and `extraction: {method: ai, model: ..., prompt_sha256: ...}`.

## Benchmark (Phase 2, due 5 Dec)

Against a human-labelled set, report separately for **tables**, **prose** and **scanned pages**:

| Metric | Definition |
|---|---|
| Exact value match | Proposed value equals the labelled value |
| Unit accuracy | Proposed unit equals the labelled unit |
| Boundary classification | Proposed boundary tag equals the label |
| Locator accuracy | Page/table locator points at the labelled location |
| False-acceptance rate | Wrong proposals that passed a single reviewer |

Until the benchmark runs, accuracy is reported as **"not yet evaluated"**.
