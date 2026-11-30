# Frontend guide: how to change things

Short recipes for the common changes. Read [README.md](README.md) first for the layout and data modes.

## Run it

```bash
make web-mock        # http://localhost:5173 with ILLUSTRATIVE data, no backend needed
make web-dev         # LIVE against the API on :8000 (falls back to CACHED)
make web-check       # lint + types + unit tests + build: run before every PR
make e2e             # browser flows (CHROMIUM_PATH=/usr/bin/chromium-browser if needed)
```

In ILLUSTRATIVE mode, **Load example** in the empty cockpit fills the Nexon pair and its four open gaps; press **Run scenario**. In dev builds, `/app/dev` shows every component and chart in its states.

## Switch a screen from fixtures to the real API

Screens never call `fetch` directly; they call the `DataSource` from `useSource()`.

1. Track 3 ships the endpoint with the shape in `docs/api-examples/`.
2. If the path differs, change only `LiveSource` in `src/data/source.ts`.
3. Run `make web-dev` with the API up. The banner reads **LIVE** and the same screen now shows real data.
4. Nothing else changes. If a field is renamed, change `src/api/types.ts` and fix the type errors it reports.

## Change an API shape

1. Edit `src/api/types.ts`.
2. Update `src/data/mockSource.ts` / `model.ts` until `npm run typecheck` passes.
3. `npx vitest run -u` regenerates `docs/api-examples/*.json`. Review the diff.
4. Update `docs/api-contract.md`. A contract change needs Track 3 **and** Track 4 approval.

## Add a parameter

1. Add a `ParameterDef` to `src/data/fixtures.ts` (with `source`, six-field `quality`, `why`, `low`/`high` if a sourced range exists). In LIVE it comes from `/api/v1/parameters`.
2. Add its code to a group in `GROUPS` in `src/pages/cockpit/params.ts`.
3. Add physical bounds for its unit to `BOUNDS` there if the unit is new.
4. If it affects the illustrative model, use it in `breakdown()` in `src/data/model.ts`.
5. If it has a range it appears in the tornado automatically.

## Add a coverage gap

Add it to `COVERAGE` in `src/data/fixtures.ts` with `assumable` (can an exploratory run fill it?) and `unit`. The run blocker, the Coverage section of the Scenario panel and the Assumptions tab pick it up. Scenario-wide gaps (like full chain) go in `scenarioGaps()` in `src/data/mockSource.ts`.

## Add a page

1. Create `src/pages/MyPage.tsx` that returns `<Page title="…" crumbs={…}>…</Page>`. `Page` renders the glass top bar (title, mode pill), sets the document title and moves focus to the heading after navigation. Wrap content in `<Panel>`.
2. Register it in `src/App.tsx` with `lazy(...)` and a `<Route>` under `/app`.
3. Add it to `NAV` in `src/components/AppShell.tsx` (icon + label) if it belongs in the rail.

## Add a chart

1. Wrap it in `ChartFrame` (glass panel, legend, **table view**, ILLUSTRATIVE tag). Use `useTooltip()`'s `width` as the drawing width so text stays at 11px.
2. Use `linear`, `niceTicks` / `signedDomain` and `hbar` from `charts/common.tsx`; bars ≤ 24px with a 4px rounded data end; lines 2px; markers ≥ 8px with a surface ring.
3. Colours: `--series-ice` / `--series-ev` for vehicles, `--stage-*` for stages. Text never takes a series colour. In-fill labels use `#0b0b0b`.
4. Every mark gets a hit area with `tabIndex={0}`, an `aria-label`, and the tooltip on hover and focus (`useTooltip`).
5. Clicking a mark calls `inspect(...)` so the Source Inspector opens.
6. Mark stage-coloured marks with `data-stage` / `data-on` and pass `lens` to `ChartFrame` so the stage lens dims them.
7. New colours must pass the dataviz validator against `#14281E` (see docs/design/13_Decisions.md).

## Open the Source Inspector from anything

```ts
const { inspect } = useInspector();
inspect({ kind: "parameter", parameter });        // or "input" | "stage" | "run"
```

Track 5 owns what the drawer renders (`src/components/SourceInspector.tsx`).

## Rules checklist (from the methodology)

- Show dataset version, run ID and snapshot hash next to any computed number.
- No percentage or difference unless both runs share a functional unit, lifetime, boundary and dataset version.
- EoL credits below zero, never netted.
- Every badge carries its word; colour never carries meaning alone.
- ILLUSTRATIVE output is labelled, watermarked, and never committed to `data/cache/`.
