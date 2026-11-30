# 16-day roadmap

Build window **30 November – 16 December 2026**. Grand Finale **16–18 December 2026**. This compresses the Round 1 seven-week plan. Every exit gate is called at **11:00 PM** on its date by the gate anchor ([team-charter.md](team-charter.md#gate-anchors)).

Track tasks are tracked as GitHub issues labelled `track-1` … `track-5` and `phase-1` … `phase-5`.

## Phase 1 · Architecture lock & end-to-end spike (Days 1–3 · 30 Nov – 2 Dec)

| Track | Task |
|---|---|
| 1 | PostgreSQL 15+ schema, relational constraints, immutability triggers, UUIDv5 mapping functions |
| 2 | openLCA IPC server with pinned library versions; minimal JSON-LD round-trip exporter |
| 3 | FastAPI `/api/v1` scaffold, Pydantic schemas, single-worker run queue, SHA-256 snapshot hashing |
| 4 | React + TypeScript workspace, routing, typed API client, wireframe shells for Scenario Setup and Comparison |
| 5 | Root `docker-compose.yml` (postgres, api, openlca, web), `make demo`, Source Inspector drawer shell |

**Exit gate (2 Dec):** one toy process runs end to end: Postgres → JSON-LD → openLCA IPC → FastAPI snapshot → React UI.
**Fallback rule:** if openLCA IPC is unstable by the night of 2 Dec, Track 2 switches primary execution to the NumPy matrix solver on the morning of 3 Dec and keeps debugging IPC in parallel ([ADR 0003](adr/0003-numpy-fallback.md)).

## Phase 2 · Seed dataset `seed-v0.1` & two-person review (Days 4–6 · 3 – 5 Dec)

- **All tracks:** confirm the remaining Nexon petrol figures (kerb weight, AC refrigerant charge, test basis) and E20 economy adjustment bounds. Each track ingests its ~6 records plus 2–3 parameters (~30 core records, 10–15 parameters in total) with preserved source files, page locators, licence records and the six quality fields.
- **Track 5:** run the AI-assisted extraction script on a labelled sample to produce the precision and locator-accuracy benchmark for disclosure.
- **Review ring:** 1 → 2 → 3 → 4 → 5 → 1 before any record is promoted to VERIFIED.

**Exit gate (5 Dec):** `seed-v0.1` is frozen and published in PostgreSQL with zero PLACEHOLDER values and 100% licence coverage (V12 passes).

## Phase 3 · Full 7-stage Nexon model & interactive UI (Days 7–10 · 6 – 9 Dec)

| Track | Task |
|---|---|
| 1 | Seed all 6 segments × 9 powertrains (`category_powertrain` valid pairs), category profiles, BOM composition templates |
| 2 | Complete 7-stage product systems for Nexon petrol and Nexon.ev (45 kWh LFP), EoL credits kept separate and below zero; cross-verify IPC vs openLCA Desktop |
| 3 | Year-by-year EV grid trajectory, E20 fossil-fraction derivation, breakeven (d\*), OAT tornado, full-chain and occupancy toggles |
| 4 | Real API data in Scenario Setup (runs disabled while SOURCE REQUIRED gaps remain) and Comparison charts (stages, tornado, breakeven, quality-share banner) |
| 5 | Source Inspector wired (any row opens its locator and licence terms); Curator Review / Version Correction diff workflow |

**Exit gate (9 Dec):** full Nexon petrol vs Nexon.ev comparison runs live in the browser, and openLCA Desktop vs IPC agree within 0.1% (V6).
**Tier B go/no-go:** attempt the scooter pair only if Tier A passes here; otherwise Tier B is locked as data pending.

## Phase 4 · Validation suite V1–V18, Monte Carlo & freeze (Days 11–13 · 10 – 12 Dec)

- **Tracks 1, 2, 3, 5:** automated pytest suites for all 18 checks ([validation.md](validation.md)); Track 3's independent spreadsheet hand calculation across all seven stages (V14).
- **Track 3 (should-have):** 10,000-sample Monte Carlo (fixed seed, Iman–Conover rank correlation) once V1–V18 pass on Day 11.
- **Tracks 4 & 5:** capture verified LIVE run snapshots into the offline CACHED store; verify a clean boot with Wi-Fi disabled via `make demo`.

**Exit gate (12 Dec):** all 18 acceptance checks pass. **Hard code and feature freeze.**

## Phase 5 · Real results & finale rehearsals (Days 14–16 · 13 – 15 Dec)

| Track | Task |
|---|---|
| 1 | Final database/provenance architecture diagrams, licence audit log, national scalability roadmap |
| 2 | Methodology sections 3 and 7 updated with real 7-stage totals and openLCA Desktop parity proof |
| 3 | Tornado rankings, breakeven curves, V14 hand-check table, Abdul-Manan et al. (2022) benchmark comparison |
| 4 | Demo walkthrough slides: scenario exploration, parameter uncertainty, limitation disclosures |
| 5 | 3-minute backup demo video (with the live source-version correction) and offline laptop packaging check |

**Exit gate (15 Dec):** two timed, offline dress rehearsals, with all five members presenting their own track.

## Build priority if time runs short

1. Nexon petrol vs Nexon.ev
2. All seven stages calculated
3. Source Inspector
4. Sensitivity analysis
5. Independent validation (V14) and the live source-correction demo: change one value's source version and show the original source, the old dataset version, the corrected value, the affected runs and the reproduced original run
6. Scooter pair, only once 1–5 pass

## Principal risks

| Risk | L/I | Mitigation | Early signal |
|---|---|---|---|
| openLCA IPC integration slower than planned | M/H | Day-3 end-to-end gate; pinned versions; NumPy fallback; cached demo mode | No toy calculation by 2 Dec |
| Wrong value reaches a published version | M/H | Two-person review; corrections register; hand checks | V10 or V14 mismatch |
| Restricted data enters the repository | L/H | Licence table; V12; `data/sources/` git-ignored | Source without licence record |
| Scope creep from the broader taxonomy | H/M | Tiered coverage; Tier B behind a gate | Features added after Phase 3 |
| Part-time schedule and examinations | H/M | Strict MVP; daily sync; role cover | Two gates slip |
| Demo hardware or network failure | M/H | Local stack; offline CACHED mode; recorded video | Failure in rehearsal |
