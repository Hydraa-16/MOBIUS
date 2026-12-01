# 02 · Sitemap and navigation

## Routes

| Path | Screen |
|---|---|
| `/` | Public homepage |
| `/app` | **Simulation**: stepped setup beside the results (home of the app) |
| `/app?step=vehicles\|scenario\|data\|parameters\|results` | Simulation tabs |
| `/app?step=results&tab=overview\|sensitivity\|inputs\|assumptions` | Result sub-tabs |
| `/app/database` | Database Explorer |
| `/app/methodology` | Methodology summary |
| `/app/reports` | Reports (planned) |
| `/app/curate` | Curator review (Track 5) |
| `/app/dev` | Component gallery (dev builds only) |

The old wizard URLs (`/app/assess/*`, `/app/results`, `/app/compare`) redirect into the cockpit.

## Navigation model

- **Labelled sidebar** (216px) on the left, as in the AutoUltimate reference: wordmark, then icon and label for each destination (Simulation, Database, Methodology, Reports *Planned*, Curator review *T5*), the gallery in dev, and the theme toggle at the foot. The active item is a white tile with a hairline and a green icon. Below 1360px it collapses to icons; on phones it becomes a floating bar at the bottom.
- **Glass top bar** on every app screen: breadcrumb and title on the left; screen-specific controls in the centre (the cockpit puts its vehicle chips here); actions on the right, always ending with the **mode pill** (LIVE, CACHED or ILLUSTRATIVE).
- **Public site:** a floating glass bar with the wordmark, three links and *Open the cockpit*.

## Principles

- Context is preserved: the inspector opens over the result, and it never navigates away.
- Assumptions persist across tabs, reloads and screens until the user resets them.
- Tabs stay inside the screen they belong to; they are not added to global navigation.
