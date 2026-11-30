# Track 4 · Analytics & Simulation UI (Anas)

Week of **30 Nov – 6 Dec 2026**. Charter: [team-charter.md](../team-charter.md). Gate anchor for Phase 4.

## Ownership

- React + TypeScript shell; Segment × Powertrain picker (Tier A active, Tier C data pending)
- Scenario Setup: coverage-gap run blocker, source badges, E20 / full-chain / occupancy toggles
- Comparison charts: 7-stage stacked bar with EoL credits below zero, tornado, breakeven
- Offline CACHED mode (LIVE | CACHED banner)
- Validation: frontend unit/state tests; LIVE | CACHED fallback verification
- Curation: assembly, logistics and maintenance records. Review: Track 5 records.

## This week

| Day | Date | Work | Status |
|---|---|---|---|
| 1 | Mon 30 Nov | Contract freeze with Track 3: propose run/result/comparison/tornado shapes (docs/api-contract.md) | Proposed, needs T3 sign-off |
| 1–2 | 30 Nov – 1 Dec | Design system from the UI/UX pack: tokens, type, components, validated chart colours | Done |
| 1–2 | 30 Nov – 1 Dec | App shell, routing, data-source layer (LIVE / CACHED / ILLUSTRATIVE) | Done |
| 2 | Tue 1 Dec | Assess flow: vehicle picker, parameters with sources and validation, coverage gaps, review and run | Done |
| 2–3 | 1 – 2 Dec | Results (5 tabs), Compare, charts with table twins, Source Inspector trigger contract for T5 | Done |
| 3 | Wed 2 Dec | **Phase 1 gate:** render the toy run from Track 3's `/runs` once it exists (swap ILLUSTRATIVE → LIVE) | Waiting on T2/T3 |
| 4–6 | 3 – 5 Dec | Curate assembly, logistics and maintenance records (drafts in `data/records/assembly-logistics/`); primary reads; hand to Track 3 for review | Drafts created, values pending |
| 4–6 | 3 – 5 Dec | Review Track 5's end-of-life and statutory-rule records | Waiting on T5 drafts |
| 6 | Sat 5 Dec | **Phase 2 gate:** seed-v0.1 published (V12) | — |
| 7+ | 6 Dec → | Phase 3: wire real `/variants`, `/parameters`, `/coverage`, `/runs` into the same screens; remove fixtures from the LIVE path | Next week |

## Handoffs

| To | What | Where |
|---|---|---|
| Track 3 | Proposed resource shapes for runs, results, comparisons, tornado, coverage | docs/api-contract.md § Proposed resources; `web/src/api/types.ts` |
| Track 5 | Inspector trigger contract: `inspect({kind: "parameter" \| "input" \| "stage" \| "run"})`; drawer shell renders real metadata today | `web/src/context/InspectorContext.tsx`, `web/src/components/SourceInspector.tsx` |
| Track 5 | CACHED store format for the offline capture | `data/cache/README.md` |
| Track 1 | Database Explorer needs process/factor listing, version history, licence audit endpoints | `web/src/pages/Database.tsx` |

## Verification

- `npm test`: 35 unit and component tests (equations, quality labels, illustrative-model integrity, hashing, mode banner, badges, stepper, stacked chart, LIVE → CACHED fallback, CACHED read-only).
- `npm run e2e`: home → assessment → coverage gaps → validation → run → five result tabs → inspector → stale state → reload → compare; full-chain blocking; database filters.
