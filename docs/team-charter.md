# Team charter

Team **KillCode** (TM-E2A8A7A3CD8). Five equal, peer-owned tracks with no hierarchy. Every member writes production code, owns a slice of the 18 acceptance checks, curates about six seed records, and peer-reviews one partner track's records.

## Tracks

| Track | Member | Code ownership | Validation ownership | Curates | Reviews |
|---|---|---|---|---|---|
| **1 · Data Core & Provenance** | Susnata Mandal | PostgreSQL 15+ schema (all four table groups); immutability triggers on published `dataset_version`; append-only results; deterministic UUIDv5 mapping generator; migrations and seed scripts | V2, V5, V12, V13, V15 | Energy & grid (CEA V20–V22, T&D losses, E20 / petrol specs) | Track 2 |
| **2 · LCA Engine & Exporter** | Shaikh Adnan Ahmad | openLCA IPC server (`olca-ipc`, `olca-schema`); PostgreSQL → JSON-LD exporter; 7-stage product system builder; engine version-pinning guard; NumPy matrix fallback | V1, V3, V4, V6, V8, V16 | Metals & battery (steel, aluminium, LFP/NMC packs) | Track 3 |
| **3 · Backend API & Sensitivity** | Udarsh Goyal | FastAPI `/api/v1`; Pydantic unit and boundary validators; single-worker async run queue; SHA-256 snapshot serializer and rerun endpoint; breakeven (d\*) solver; tornado OAT sensitivity; optional Monte Carlo | V7, V9, V10, V11, V14, V18 | Vehicle specs & BOM (Nexon variants, polymers, glass, copper, AC refrigerant) | Track 4 |
| **4 · Analytics & Simulation UI** | Anas Arfeen | React + TypeScript shell; Segment × Powertrain picker; Scenario Setup (coverage-gap blocker, source badges, E20 / full-chain / occupancy toggles); comparison charts (7-stage stacked bar with EoL credits below zero, tornado, breakeven); offline CACHED mode | Frontend unit/state tests; LIVE \| CACHED fallback verification | Assembly, logistics & maintenance | Track 5 |
| **5 · Source Inspector, AI & DevOps** | Siddharth Jain | Source Inspector drawer (metadata, licence permissions, locator, SHA-256); Curator Review & Version Diff UI; AI-assisted extraction CLI and benchmark; Docker Compose + `make demo` offline packaging | V17, AI extraction accuracy benchmark, Docker offline clean-boot | End of life & statutory rules (ELV Rules 2025, Battery Waste Management Rules 2022) | Track 1 |

## Review ring

Track 1 → 2 → 3 → 4 → 5 → 1. A record becomes **VERIFIED** only after its curator and the reviewing track have both read it from the primary source. Code PRs need one approval from a track other than the author's.

## Gate anchors

Each phase has one member who calls the exit gate (pass or slip) at 11:00 PM on its deadline.

| Phase | Gate anchor |
|---|---|
| 1 · Architecture lock & spike | Susnata |
| 2 · Seed dataset & review | Adnan |
| 3 · Full 7-stage model & UI | Udarsh |
| 4 · Validation suite & freeze | Anas |
| 5 · Results & rehearsals | Siddharth |

> The charter PDF names gate anchors for phases 2–5. Phase 1 has no anchor in the PDF; Susnata is assigned here to complete the rotation. Change it if the team agrees otherwise.

## Coordination rules (non-negotiable)

1. **Daily 15-minute sync at 9:30 PM.** No status speeches. Review blockers against the next exit gate and merge pull requests.
2. **Contract-first integration (Day 1, 30 Nov).** Tracks 1–4 freeze the OpenAPI schema ([api-contract.md](api-contract.md)) and the PostgreSQL table names ([data-model.md](data-model.md)). Frontend, engine and backend then develop against mock fixtures in parallel.
3. **Strict scope discipline.** Follow the build priority in [roadmap.md](roadmap.md#build-priority-if-time-runs-short). No time goes into calculating Tier C segments or extra impact categories before V1–V18 and the live source-correction demo are verified.
