# Track 3 status — 5 December 2026

**Verdict: implemented and synthetic end-to-end validated; production dependencies remain.** Local branch: `track3/backend-sensitivity`. Starting HEAD: `652f5c7d0f882f8ae90bacb06adb1a3633594723`. No GitHub push or merge was performed.

## Implemented

- `GET /api/v1/dataset-versions`, `/variants`, `/parameters`, `/variants/{id}/coverage`, `/runs/{id}`, `/runs/{id}/snapshot`, `/runs/{id}/results`; `POST /api/v1/runs`, `/runs/{id}/rerun`, `/comparisons`, `/sensitivity/tornado`.
- PostgreSQL-backed queued/running/succeeded/failed states, atomic FIFO claims, lease tokens, one retry after an interrupted worker, terminal structured failure, child-process engine timeout, atomic result/stage/process/payload writes and FastAPI lifespan worker.
- Immutable resolved snapshots with dataset, engine version, source references, parameter ranges, composition mass balance and product-system identity. Reruns use the stored snapshot despite later default changes.
- Comparison uses persisted runs, EV minus petrol ordering, the database comparability guard, analytical or numerical breakeven, and cumulative curves whose endpoints equal totals. Tornado recalculates both snapshots under a shared calculation lock.
- Repeatable draft variant/specification/composition/product-system ingestion. Synthetic versions cannot be published; synthetic catalogue records are visible only under the injected test adapter. The official production adapter fails closed because no validated Track 2 product system is installed.
- Two synthetic vehicle fixtures, seven-stage NumPy matrix solve, source-linked contribution inputs, six-field impact-weighted quality shares and isolated PostgreSQL API and browser end-to-end demonstrations.

## Measured verification

| Check | Result |
|---|---:|
| Backend with disposable PostgreSQL 16, latest full run | 101 passed, 8 skipped; 11/18 acceptance checks |
| Ruff, formatting, mypy | passed |
| Frontend unit tests | 46 passed |
| Frontend lint, typecheck, production build | passed |
| Existing illustrative Playwright suite | 18 passed |
| Live synthetic Playwright suite | 1 passed |

The synthetic API workflow evidence is [synthetic_e2e_evidence.json](synthetic_e2e_evidence.json). It records two queued and completed runs, result retrieval, EV-minus-petrol comparison, a 59,154.93 km breakeven, 11 tornado bars, unchanged historical rerun, changed current-default run and structured full-chain rejection. It is controlled integration evidence, **not** a Nexon result.

V2, V5, V7, V9, V10, V11, V12, V13, V14, V15 and V18 pass at the available implementation or synthetic level. V1, V3, V4, V6, V8, V16 and V17 remain open as full production scientific acceptance checks under their respective track ownership. V9 is marked by the PostgreSQL synthetic end-to-end acceptance test.

## Research and production boundary

The supplied ICCT 2021 paper supports a historical Nexon BEV usable battery capacity of 30.2 kWh and an **estimated** 15.9 kWh/100 km wall electricity use; see [TRACK3_DATA_EVIDENCE.md](TRACK3_DATA_EVIDENCE.md) and [vehicle_evidence_candidates.csv](vehicle_evidence_candidates.csv). Those cannot be assigned to a current Nexon.ev trim. A generic ICCT SUV petrol value and ITF/refrigerant assumptions are marked as variant mismatches. Kerb masses, matched petrol trim, complete composition, battery chemistry/mass and stage product systems remain unverified. No production vehicle row was invented or published.

Production calculation requires a validated seven-stage Track 2 engine/product-system adapter, evidence-backed complete vehicle records with licences and source review, and human independent scientific validation. The synthetic adapter is injectable for tests only; a production request remains `SOURCE_REQUIRED` or `ENGINE_UNAVAILABLE` until those dependencies exist.
