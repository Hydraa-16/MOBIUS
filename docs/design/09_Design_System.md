# 09 · Design system

Implementation: `web/src/styles/tokens.css` (tokens), `glass.css` (material and components), `shell.css`, `cockpit.css`, `charts.css`, `pages.css`. The full token record is in [DESIGN.md](../../DESIGN.md).

## Colour

| Role | Token | Value |
|---|---|---|
| Field | `--field`, `--field-2` | `#0B0C0C` → `#111312` near-black, with faint Sage, Sand and Moss glows placed behind panels |
| Brand | `--forest` `--sage` `--moss` `--pale-moss` `--sand` `--charcoal` | `#0E1F17` `#2E5E45` `#8DAF8F` `#C6D8B8` `#EDEBE3` `#1A1A1A` |
| Glass layers | `--glass-1/2/3` | whitish frost `rgba(232,236,230,…)` at 4% / 6.5% / 10%; overlays `rgba(22,25,24,.9)` |
| Glass edge | `--glass-edge`, `--glass-edge-strong` | Sand at 9% / 16% |
| Ink | `--ink`, `--ink-2`, `--ink-3` | `#EDEBE3`, `#C6C9C5`, `#A3A8A3` |
| Action | `--accent` | Moss; hover Pale Moss; ink on accent `#0B1912` |
| Status | `--good` `--warn` `--bad` | `#4FBF63` `#F2B53A` `#EF6B6B`, always with an icon and a word |
| Modes | `--mode-live/cached/illustrative` | green / amber / lilac dots |
| Vehicles | `--series-ice`, `--series-ev` | Sand `#E6DFCB`, Moss `#5E9A72` (lightness pair) |
| Quality bars | `.qbar-*` | neutral fills plus pattern: solid (verified), hatched (proxy, adapted), dotted (estimated), outline (user assumption) |

## Glass recipe

```css
background: linear-gradient(180deg, var(--glass-2), var(--glass-1) 38%);
border: 1px solid var(--glass-edge);
box-shadow: 0 1px 0 rgba(237,235,227,.2) inset, 0 24px 48px -24px rgba(0,0,0,.65), 0 2px 6px -2px rgba(0,0,0,.35);
backdrop-filter: blur(24px) saturate(140%);
border-radius: 20px;
```

Without `backdrop-filter`, or under `prefers-reduced-transparency`, panels fall back to solid `#151817`.

## Type

One family, **Hanken Grotesk** (variable, bundled), for all UI and figures. **JetBrains Mono** is used only for run IDs, hashes and codes. Fixed rem scale: 11, 12, 13, 14, 16, 18, 22, 28, 36, and a display size of 40–68px on the homepage only. Tabular figures appear in tables, ledgers and axes.

## Components

Buttons (primary, glass, ghost, icon; sm and lg), chips with swatches, badges (eight quality labels plus SOURCE REQUIRED, USER ASSUMPTION, UNVERIFIED and pair status), mode pill and strip, banners (info, good, warning, critical), skeleton loading, empty and error states, underline tabs, segmented controls, a themed range slider with a filled track, switches, inputs with units, a search field, glass tables with sticky headers, key-value lists, the drawer, the popover and the tooltip. All of them appear in their states at `/app/dev`.

## Charts

Lifecycle ribbon (the signature, drawn as glass bands: the stage hue at 50% over the panel, a brighter hue edge, a lit top), stage bars, breakeven curves and tornado. Charts draw at their measured pixel width, so text stays 11px in a half-width panel. Every chart has a table twin, a legend for two or more series, and keyboard-reachable marks with tooltips.
