# Track 3 status — 6 December 2026

**Verdict: corrected and synthetic end-to-end validated; production scientific acceptance remains blocked.** Local branch: `track3/backend-sensitivity`. This audit was continued from `76cf5dded902ab6343abbf0cb4345138e0f6a7a4`. No GitHub push or merge was performed during this correction pass.

## Implemented

- `GET /api/v1/dataset-versions`, `/variants`, `/parameters`, `/variants/{id}/coverage`, `/runs/{id}`, `/runs/{id}/snapshot`, `/runs/{id}/results`; `POST /api/v1/runs`, `/runs/{id}/rerun`, `/comparisons`, `/sensitivity/tornado`.
- PostgreSQL-backed queued/running/succeeded/failed states, mode-filtered atomic FIFO claims, lease tokens, configured transient timeout retry, interrupted-worker recovery, database advisory execution lock, child-process engine timeout, atomic result/stage/process/payload writes and FastAPI lifespan worker.
- Immutable resolved snapshots with dataset, engine version, full vehicle configuration, specification units, composition rows, relevant process exchanges, source-document hashes, parameter ranges and product-system content hash. The synthetic adapter checks its pinned structural hash. Reruns use the stored snapshot despite later default changes.
- Comparison uses persisted runs, EV minus petrol ordering, the database comparability guard, analytical or chronological numerical breakeven with multiple crossings, and cumulative curves whose endpoints equal totals. Tornado perturbs the input each vehicle actually consumes, including scenario lifetime distance, and reuses the stored baseline.
- Repeatable draft variant/specification/composition/product-system ingestion; model-year-specific variant IDs; OLD and NEW ownership checks for published child moves. Synthetic versions cannot be published. The production adapter fails closed because no validated Track 2 product system is installed.
- Two synthetic vehicle fixtures, seven-stage NumPy matrix solve, source-linked contribution inputs, strict six-field impact-weighted quality shares and isolated PostgreSQL API and browser end-to-end demonstrations. Track 1 parameter aliases and units are normalized, including the grid factor stored as a process record. Unsupported scientific scenario settings are explicitly blocked.

## Independent audit correction matrix

| Finding | Correction and regression | Actual result | Remaining limitation |
|---|---|---|---|
| Validation error serialization and non-finite inputs | Safe 422 envelope without non-finite request echoes; effective parameter, specification, composition and result checks; `test_api_serializes_invalid_physical_inputs_as_422` | 5 malformed-request cases pass | Production source values still require curation |
| First numerical crossover wrong | Distance-ordered crossing search, equality interval and reversal reporting; `test_numerical_first_crossover_and_later_reversal` | First crossing 10 km; later crossing 25 km | Analytical method applies only to constant rates |
| Lifetime sensitivity ignored | `perturb_snapshots` changes scenario distance; low/base/high API integration assertion | ±50,000 km produces the expected EV-minus-ICE slope | Unsupported ranges reported as exclusions |
| Track 1 aliases and process grid factor | Canonical name/unit resolver, process exchange lookup; tests read actual Track 1 YAML values | Five alias/unit cases pass | Production process chain still requires Track 2 model |
| Boundary, licence and publication guards | `boundary_violations` before calculation; per-source store/transform/display gate; migration 0006 checks both child owners; published move regression | PostgreSQL migration and move tests pass | Source redistribution rights for newly found OEM PDFs unreviewed |
| Snapshot and mode isolation | Pinned composition, process inputs, document hashes and model content hash; filtered claims, global lock and hash check | Historical rerun and worker isolation tests pass | Production adapter has no executable validated model |
| Quality and API contracts | Strict quality categories, finite contribution checks, typed result/comparison/tornado models, separate LIVE-shaped fixtures | Contract fixtures and synthetic workflow pass | Illustrative public examples remain explicitly illustrative |
| Dataset catalogue and scenario coverage | Single-version parameter list, normalized displayed values, DB taxonomy, scenario-aware coverage check | Backend catalogue and frontend tests pass | Full production coverage blocked by source and model gaps |
| Nexon.ev research | 2026 OEM brochure/manual page inspection; draft YAML and evidence CSV updated | 45 kWh LFP; 1,585 kg kerb; 489 km MIDC identified as model-level candidates | Exact persona, usable energy, composition, matched petrol trim and human review missing |

## Measured verification

| Check | Result |
|---|---:|
| Backend with disposable PostgreSQL 16, latest full run | 126 passed, 7 skipped; 11/18 acceptance checks |
| Ruff, formatting, mypy | passed |
| Frontend unit tests | 46 passed |
| Frontend lint, typecheck, production build | passed |
| Existing illustrative Playwright suite | 18 passed |
| Live synthetic Playwright suite | 1 passed |

The synthetic API workflow evidence is [synthetic_e2e_evidence.json](synthetic_e2e_evidence.json). The current regression reruns the same controlled workflow and checks the lifetime-distance tornado bar. It is **not** a Nexon result.

V2, V5, V7, V9, V10, V11, V12, V13, V14, V15 and V18 pass at the available implementation or synthetic level. V1, V3, V4, V6, V8, V16 and V17 remain open as full production scientific acceptance checks under their respective track ownership. V9 is marked by the PostgreSQL synthetic end-to-end acceptance test.

## Research and production boundary

The supplied ICCT 2021 paper supports a historical Nexon BEV usable battery capacity of 30.2 kWh and an **estimated** 15.9 kWh/100 km wall electricity use; those cannot be assigned to the 45 kWh variant. Newly found 2026 OEM documents support a 45 kWh LFP Nexon.ev and model-level 1,585 kg kerb mass; see [TRACK3_DATA_EVIDENCE.md](TRACK3_DATA_EVIDENCE.md), [vehicle_evidence_candidates.csv](vehicle_evidence_candidates.csv) and [vehicle_draft_candidates.yaml](vehicle_draft_candidates.yaml). The source inventory now has 193 rows; 12 are marked inspected, and the two new OEM rows are **not** marked independently human-verified. Matched petrol trim, material masses, exact persona, usable battery energy, licence clearance and stage product systems remain unverified. No production vehicle row was invented or published.

Production calculation requires a validated seven-stage Track 2 engine/product-system adapter, evidence-backed complete vehicle records with licences and source review, and human independent scientific validation. The synthetic adapter is injectable for tests only; a production request remains `SOURCE_REQUIRED` or `ENGINE_UNAVAILABLE` until those dependencies exist.
