# mobius-web

React + TypeScript dashboard. Owners: **Track 4** (design system, app shell, Assess flow, Results, Compare, charts, LIVE | CACHED) and **Track 5** (Source Inspector contents, Curator Review).

**How to change things: [GUIDE.md](GUIDE.md).** Design direction and decisions: [`docs/design/`](../docs/design/) (start with [13_Decisions.md](../docs/design/13_Decisions.md)).

```bash
npm install
npm run dev         # auto mode: LIVE if /health is ok, else CACHED
npm run dev:mock    # ILLUSTRATIVE mode: in-browser fixtures, no API needed (/app/dev = component gallery)
npm test            # unit + component tests (Vitest)
npm run e2e         # end-to-end flow (Playwright, ILLUSTRATIVE mode)
npm run lint && npm run typecheck
```

`npm run e2e` needs a browser: `npx playwright install chromium`, or point at a system Chromium with `CHROMIUM_PATH=/usr/bin/chromium-browser`. Set `SHOTS_DIR=/some/dir` to save full-page screenshots of each step.

## Data modes

| Mode | When | Banner |
|---|---|---|
| LIVE | `/health` reports `ok` | `LIVE` |
| CACHED | API unreachable or degraded; replays `data/cache/` (served at `/cache/`) | `CACHED` |
| ILLUSTRATIVE | `VITE_DATA_MODE=mock`, or `?data=illustrative` in dev builds | `ILLUSTRATIVE` + chart watermark |

All three implement one interface, `DataSource` in `src/data/source.ts`. ILLUSTRATIVE uses `src/data/model.ts`. Its use stage follows methodology equations (2)–(3) with the documented Round 1 inputs; every other stage uses unsourced placeholders. **Never quote its numbers, and never ship it in the finale build.**

## Structure

| Path | Purpose |
|---|---|
| `src/api/types.ts` | `/api/v1` contract types (incl. the Track 4 proposal in docs/api-contract.md) |
| `src/data/` | `source.ts` (LIVE, CACHED), `mockSource.ts` + `model.ts` + `fixtures.ts` (ILLUSTRATIVE) |
| `src/context/` | Data mode, catalogue, assessment state (persisted), Source Inspector trigger |
| `src/lib/` | Formatting, quality-label derivation, canonical JSON + SHA-256, equation twins |
| `src/components/` | Design-system pieces (`ui.tsx`, `Icon.tsx`), `AppShell`, `SourceInspector` (T5) |
| `src/components/charts/` | Stacked stages (credits below zero), stage bars, tornado, breakeven; every chart has a table view |
| `src/pages/` | Home, Overview, Assess (vehicle → parameters → review), Results (5 tabs), Compare, Database, Methodology |
| `src/styles/` | `tokens.css` (brand + validated chart colours), components, layout |
| `e2e/` | Playwright flows |

## Rules the UI enforces

- Nothing computed is shown without its dataset version, run ID, snapshot hash and quality shares.
- A run is blocked while any input is SOURCE REQUIRED. Exploratory runs may fill a gap with an explicit, labelled user assumption.
- EoL credits are drawn below zero and never netted into the total.
- A difference or percentage appears only when both runs share a functional unit, lifetime, boundary and dataset version.
- Colour is never the only carrier of meaning: every badge carries its word, every chart has a legend and a table twin.
- `prefers-reduced-motion` stops the hero drift and panel motion.
