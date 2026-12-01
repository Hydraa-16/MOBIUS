# 09 · Design system

Implementation: `web/src/styles/tokens.css` (tokens), `glass.css` (material and components), `shell.css`, `cockpit.css`, `charts.css`, `pages.css`. The full token record is in [DESIGN.md](../../DESIGN.md).

## Colour

Light is the default; `[data-theme="dark"]` holds the earlier near-black glass. Components use semantic tokens only.

| Role | Tokens | Light | Dark |
|---|---|---|---|
| Page | `--bg`, `--bg-2`, `--glow-*` | `#EEF0ED` → `#F6F7F5`, faint Moss light | `#0B0C0C` → `#111312`, faint Sage |
| Panels | `--panel`, `--panel-raised`, `--panel-solid`, `--overlay` | white 84% / 96% / solid / 97% | Sand frost 5% / overlay 94% |
| Edges, shadow | `--edge`, `--edge-strong`, `--shadow` | ink 7% / 13%, soft two-step shadow | Sand 9% / 16% |
| Ink | `--ink`, `--ink-2`, `--ink-3` | `#111613`, `#3D4540`, `#5C655F` | `#EDEBE3`, `#C6C9C5`, `#A3A8A3` |
| Action | `--action-bg`, `--action-ink` | near-black / white | Moss / near-black |
| Green accent | `--accent`, `--accent-fill`, `--accent-wash` | Sage `#2E5E45`, `#3F8F60`, Moss wash | `#A9C7AB`, `#5E9A72`, Moss wash |
| Selection | `--selected-edge` | black outline (pills, tiles, variants) | Sand 50% |
| Status | `--good`, `--warn`, `--bad` | `#1E8A3A`, `#B06D00`, `#C62828` | `#4FBF63`, `#F2B53A`, `#EF6B6B` |
| Vehicles | `--series-ice`, `--series-ev` | graphite `#3B403D`, green `#2F8A57` | Sand `#E6DFCB`, Moss `#5E9A72` |
| Stages | `--stage-*` | reference light palette | dark-validated set |

## Type

One family, **Hanken Grotesk** (variable, bundled), for all UI and figures. **JetBrains Mono** is used only for run IDs, hashes and codes. Fixed rem scale: 11, 12, 13, 14, 16, 18, 22, 28, 36, and a display size of 40–68px on the homepage only. Tabular figures appear in tables, ledgers and axes.

## Components

Stepped accordion (numbered step, summary, NEEDS INPUT, Next), collapsible parameter groups, buttons (primary, glass, ghost, icon; sm and lg), outlined choice pills, segment tiles, variant rows with checkboxes, the theme toggle, chips with swatches, badges (eight quality labels plus SOURCE REQUIRED, USER ASSUMPTION, UNVERIFIED and pair status), mode pill and strip, banners (info, good, warning, critical), skeleton loading, empty and error states, underline tabs, segmented controls, a themed range slider with a filled track, switches, inputs with units, a search field, glass tables with sticky headers, key-value lists, the drawer, the popover and the tooltip. All of them appear in their states at `/app/dev`.

## Charts

Lifecycle ribbon (the signature, drawn as glass bands: the stage hue at 50% over the panel, a brighter hue edge, a lit top), stage bars, breakeven curves and tornado. Charts draw at their measured pixel width, so text stays 11px in a half-width panel. Every chart has a table twin, a legend for two or more series, and keyboard-reachable marks with tooltips.
