# mobius-web

React + TypeScript dashboard. Owners: Track 4 (Scenario Setup, Comparison, LIVE | CACHED) and Track 5 (Source Inspector, Curator Review).

```bash
npm install
npm run dev        # http://localhost:5173, proxies /api to :8000
npm test
npm run lint && npm run typecheck
```

| Path | Purpose | Owner |
|---|---|---|
| `src/api/` | Typed client for `/api/v1` (contract: docs/api-contract.md) | Track 4 |
| `src/pages/ScenarioSetup.tsx` | Segment × powertrain picker, parameters, coverage gaps | Track 4 |
| `src/pages/Comparison.tsx` | Stages, tornado, breakeven, quality banner | Track 4 |
| `src/components/ModeBanner.tsx` | LIVE \| CACHED banner | Track 4 |
| `src/components/SourceInspector.tsx` | Source drawer: metadata, licence, locator, hash | Track 5 |
| `src/pages/CuratorReview.tsx` | Review queue and version diff | Track 5 |

Rule: nothing computed is shown without its assumptions, dataset version and quality share. Colour is never the only carrier of meaning.
