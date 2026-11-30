# 02 · Sitemap and navigation

## Routes

| Path | Screen |
|---|---|
| `/` | Public homepage |
| `/app` | **Simulation cockpit** (home of the app) |
| `/app?tab=overview\|sensitivity\|inputs\|assumptions` | Cockpit result tabs |
| `/app/database` | Database Explorer |
| `/app/methodology` | Methodology summary |
| `/app/reports` | Reports (planned) |
| `/app/curate` | Curator review (Track 5) |
| `/app/dev` | Component gallery (dev builds only) |

The old wizard URLs (`/app/assess/*`, `/app/results`, `/app/compare`) redirect into the cockpit.

## Navigation model

- **Glass rail** (76px) on the left: mark, then one icon per destination, with tooltips on hover and focus. The active item is a raised glass tile with a Moss dot. On phones the rail becomes a floating glass bar at the bottom.
- **Glass top bar** on every app screen: breadcrumb and title on the left; screen-specific controls in the centre (the cockpit puts its vehicle chips here); actions on the right, always ending with the **mode pill** (LIVE, CACHED or ILLUSTRATIVE).
- **Public site:** a floating glass bar with the wordmark, three links and *Open the cockpit*.

## Principles

- Context is preserved: the inspector opens over the result, and it never navigates away.
- Assumptions persist across tabs, reloads and screens until the user resets them.
- Tabs stay inside the screen they belong to; they are not added to global navigation.
