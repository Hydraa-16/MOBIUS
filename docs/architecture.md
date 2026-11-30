# Architecture

MOBIUS separates three things existing studies blur: **what a source published**, **what the team interpreted**, and **what the engine calculated**. Each is a recorded state in PostgreSQL, so every input walks back to a page or table of a source, and every result to the inputs and run that produced it.

## Components

```
┌────────────────────────── docker compose ──────────────────────────┐
│                                                                    │
│  web (React + TS, :5173) ──HTTP──► api (FastAPI, :8000)            │
│                                     │   │                          │
│                     SQLAlchemy/psql │   │ olca-ipc (JSON-RPC)      │
│                                     ▼   ▼                          │
│                            postgres :5432   openlca IPC :8080      │
│                            (source of truth)  (rebuilt per version)│
│                                     │                              │
│                                     └─► NumPy fallback (in-process)│
└────────────────────────────────────────────────────────────────────┘
```

| Layer | Choice | Reason |
|---|---|---|
| Frontend | React + TypeScript (Vite) | Interactive scenario and comparison views |
| API | FastAPI (Python 3.12) | Typed validation; same language as `olca-ipc` |
| Database | PostgreSQL 15+ | Constraints, triggers, JSONB snapshots, recursive queries |
| Engine | openLCA IPC server, `olca-ipc`, `olca-schema` | Unmodified engine; any run reproducible in openLCA Desktop |
| Packaging | Docker Compose + `make demo` | Runs offline |
| Engine fallback | NumPy matrix solver over the same exported model | Only if IPC misses its gate ([ADR 0003](adr/0003-numpy-fallback.md)) |

## Data flow

1. **Ingest.** A curator preserves the source document (private, `data/sources/`, git-ignored), records its licence, and enters values with page/table locators. AI-assisted extraction may *propose* values; nothing is accepted without two-person review.
2. **Review.** The curator and the reviewing track both read the value from the primary source. Records move draft → reviewed.
3. **Publish.** A `dataset_version` is published. A trigger blocks every later UPDATE/DELETE on it and its rows ([ADR 0002](adr/0002-postgres-source-of-truth.md)).
4. **Export.** The exporter writes the published version to openLCA JSON-LD with deterministic UUIDv5 identifiers, so the same record always maps to the same openLCA entity.
5. **Calculate.** The API builds a run snapshot (dataset version, parameters, library and engine versions), hashes it with SHA-256, and queues it on a single-worker queue. The engine calculates; results are stored append-only and disposed of in the engine.
6. **Interpret.** The dashboard shows stage contributions, tornado, breakeven and the quality banner, each bound to a stored run.

**The openLCA database is never edited by hand.** It is rebuilt from each published version. PostgreSQL is the only place data is edited.

## Engine integration rules

- Library and engine versions are pinned in a lock file; a run refuses to start on a version mismatch.
- One worker, 120 s timeout, one retry for connection errors only.
- Every result is labelled with the engine that produced it (`openlca-ipc` or `numpy-fallback`).
- **CACHED mode** (dashboard banner `LIVE | CACHED`) replays stored, verified run snapshots. It is a demonstration safety net, never a calculation path.

## Run snapshot

A snapshot is a canonical JSON document (sorted keys, no insignificant whitespace, UTF-8) containing:

```json
{
  "dataset_version": "seed-v0.1",
  "variants": ["nexon-petrol-…", "nexon-ev-45-…"],
  "parameters": {"lifetime_km": 150000, "...": "..."},
  "scenario": {"grid": "constant", "full_chain": false, "blend": "E20"},
  "characterisation": "IPCC-AR6-GWP100",
  "versions": {"olca-ipc": "…", "olca-schema": "…", "openlca": "…", "mobius-api": "…"}
}
```

Its SHA-256 is stored on `calc_run.snapshot_hash`. Rerunning from the snapshot must reproduce the same hash and values (V9, V18). See [`api/app/provenance/snapshot.py`](../api/app/provenance/snapshot.py).
