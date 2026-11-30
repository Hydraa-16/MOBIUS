# 13 · Decisions: blueprint × MOBIUS rules

The blueprint is the visual and UX direction. The methodology ([../methodology.md](../methodology.md)), data-quality scheme ([../data-quality.md](../data-quality.md)) and team charter are binding. This file records where they meet.

## Reconciliations

| Blueprint / concept board | Decision | Why |
|---|---|---|
| Quality badges `Q1 Verified`, `Q2 Proxy`, `Q3 Estimated` | Use the project's **eight labels** (VERIFIED, PEER_REVIEWED, INDUSTRY, DERIVED, ADAPTED, PROXY, ESTIMATED, PLACEHOLDER), derived from the six stored fields. Several labels can apply to one value. No Q-ranking. | The labels are not one ranking (data-quality.md). Blueprint §06 also says to use the project's defined scheme. |
| Donut chart for lifecycle contribution | **Stage bars** (grouped per stage, petrol vs EV) and a **tall segmented bar** per vehicle. No donut. | Close values are unreadable on a donut. EoL credits must sit below zero, which a donut cannot show. |
| Headline "Total GWP (Range) 23.4 – 26.8" and "vs Petrol ↓31.4%" | A range is shown only when it comes from the model's sensitivity or Monte Carlo output. A percentage difference is shown only when both runs share a functional unit and boundary (V13). | Methodology §5 and blueprint §05: "Do not present unsupported uncertainty." |
| Vehicle picker 2W · 3W · Car · Bus · LCV · HCV, all selectable | All six segments are shown. Only Tier A pairs can be run; Tier B is shown as a stretch goal; Tier C shows "Framework ready, data pending" with its missing inputs. | Taxonomy tiers (taxonomy.md); blueprint §04 says to offer only categories the datasets support. |
| Make / Model dropdowns | Picker order is segment → subcategory → powertrain → variant. Make is shown on the variant card. | The classification levels in taxonomy.md. |
| App sidebar: Overview, Assess, Database, Methodology, Compare, Reports | Kept, plus **Curator** for Track 5's review workflow. Reports is a "planned" state until export is built (priority 8). | Charter Track 5 owns Curator Review. |
| Car render and landscape imagery | Not used in the app. The hero uses the ribbon mark only. | Blueprint §03: avoid busy collage imagery; no third-party car renders in a public repo. |
| Illustrative numbers in prototypes | Every mock value is served with `illustrative: true`, and the UI shows an **ILLUSTRATIVE** banner and a watermark on every chart. | Blueprint §05 / §08 integrity rules; README "no lifecycle total is quoted". |

## Data modes (LIVE · CACHED · ILLUSTRATIVE)

| Mode | Source | Banner |
|---|---|---|
| LIVE | `/api/v1` on the running stack | `LIVE`: results calculated on the engine for the pinned dataset version |
| CACHED | Verified run snapshots in `data/cache/`, served at `/cache/` | `CACHED`: stored, verified run snapshots; no calculation running |
| ILLUSTRATIVE | In-browser fixtures (`VITE_DATA_MODE=mock`) for design and development | `ILLUSTRATIVE`: not MOBIUS results; for interface development only |

CACHED is a demo safety net, never a calculation path (ADR 0003). ILLUSTRATIVE never ships in the finale build.

## Tokens as implemented

Source of truth: [`web/src/styles/tokens.css`](../../web/src/styles/tokens.css).

### Brand

| Token | Hex | Role |
|---|---|---|
| `--forest` | `#0E1F17` | App background |
| `--forest-2` | `#13271D` | Card / chart surface |
| `--forest-3` | `#1A3326` | Raised surface, hover |
| `--sage` | `#2E5E45` | Accent surface, selected |
| `--moss` | `#8DAF8F` | Accent, primary button |
| `--pale-moss` | `#C6D8B8` | Highlight |
| `--sand` | `#EDEBE3` | Primary text on dark; ivory theme surface |
| `--charcoal` | `#1A1A1A` | Neutral |

### Chart series (validated)

Run with the dataviz validator against the dark chart surface `#13271D`:

| Use | Colours | Result |
|---|---|---|
| Petrol vs EV (2 series, all pairs) | Petrol `#9B8DE6`, EV `#4FAE6A` | PASS: CVD ΔE 17.9, normal ΔE 24.8, contrast ≥ 3:1 |
| Seven lifecycle stages (adjacent) | `#338CED` materials · `#E76624` components · `#00A888` assembly · `#D28E05` distribution · `#E24D8B` use · `#0AAC23` maintenance · `#9887EF` end of life | PASS: worst adjacent CVD ΔE 10.1, normal ΔE 21.1 |

Brand greens alone fail the chroma floor and the CVD checks as a categorical set, so charts use the validated hues above. Brand colour stays on surfaces, controls and accents. Text never takes a series colour.

### Type

- **Inter** (variable) for UI and body; **Manrope** (variable) for headings and hero figures. Both are bundled through `@fontsource-variable/*`, so the offline demo has no network fetch.
- `tabular-nums` only in tables and axis ticks; proportional figures for hero numbers.
- Wide tracking (0.32em) only for the wordmark and the TRACE · ASSESS · COMPARE · DECIDE line.

### Motion

`--ease-out: cubic-bezier(.2,.7,.2,1)`. Durations are 120 ms for controls and 240 ms for panels. The hero ribbon drifts on a 24 s cycle and stops under `prefers-reduced-motion: reduce`.
