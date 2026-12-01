# 13 · Decisions: design × MOBIUS rules

## Redesign record

| Date | Decision |
|---|---|
| 30 Nov 2026 | First direction ("living scientific instrument", editorial dark/ivory, wizard flow) built in PR #9 |
| 30 Nov 2026 | User replaced it: "darkish greenish tinted frosted glass", "really nice good dashboard for simulation". Brand colours and the mark kept. Reference craft bar: Dribbble "Synthex UI Analytics SaaS Dashboard" (page not machine-readable, so not copied) |
| 30 Nov 2026 | Wizard replaced by a single simulation cockpit (abstract Fig. 7a + 7b); analysts first |
| 1 Dec 2026 | Finish review: 8 fixes (ribbon as glass bands, homepage ribbon and worked trace, visible frost, encoding collisions, dataset chip, phone run bar) |
| 1 Dec 2026 | User re-pinned the balance: "majorly blackish/whitish with some tinted green". Ground moved to near-black, glass to whitish frost, green kept as tint |
| 1 Dec 2026 | User re-pinned again with two light references (AutoUltimate filter panel, Signalry dashboard): "more stepped and divided to be less information overload", "use proper color palette". Light became the default theme (dark kept as a toggle); the setup became a four-step accordion; the icon rail became a labelled sidebar |
| 1 Dec 2026 | User: "more divided into different tabs and much much better in User Experience". The accordion became five URL-addressed tabs (Vehicles, Scenario, Missing data, Parameters, Results), one decision per screen, with a sticky summary, Edit links and the run gate |

## Reconciliations with the method

| Temptation | Decision | Rule |
|---|---|---|
| Q1/Q2/Q3 quality ranks | Eight labels derived from six fields; several can apply | data-quality.md |
| Donut or pie of stages | Lifecycle ribbon: one band per vehicle on a shared scale, credits below a shared zero | Credits never netted; close values unreadable on a donut |
| A big "EV saves X%" hero | Ledger with totals, difference and breakeven, each tied to its run and hash; "conditional on…" under the difference | No percentage or saving before V1–V18 |
| Breakeven number beyond the lifetime | "None within lifetime", with the constant-rate crossing as context | Methodology §2.3 |
| Auto-recalculate on every slider move | Explicit Run; any change marks results stale | Exploratory vs official runs distinguished |
| All segments selectable | Tier A selectable; Tier B stretch; Tier C data pending, with reasons | taxonomy.md |
| Glass everywhere | Glass only on real panels and overlays; overlays use denser frost for legibility | Craft floor: glass is a specific effect |

## Data modes

| Mode | Source | Signal |
|---|---|---|
| LIVE | `/api/v1` | green mode pill |
| CACHED | `data/cache/` replay, read-only | amber pill, strip under the top bar |
| ILLUSTRATIVE | in-browser fixtures (`npm run dev:mock`) | lilac pill, strip, ILLUSTRATIVE tag on every chart |

## Chart colours: one chart, one encoding (both themes)

The finish review found the vehicle hues colliding with stage hues (petrol lavender ≈ end-of-life lavender, EV green ≈ maintenance green). Seven stage hues cover the wheel, so the fix is structural:

- **Stage hues** appear only where colour means stage: the lifecycle ribbon and the homepage stage section. No vehicle swatch sits beside them.
- **Vehicles** are a lightness pair in brand tones: petrol Sand `#E6DFCB`, EV Moss `#5E9A72`. Separation is ΔE 28.1 normal, 27.2 deutan, 24.5 protan and 28.6 tritan. Contrast against the chart surface is 11.7:1 and 4.7:1. The pair fails the validator's categorical chroma floor by design (they are neutrals), and every chart pairs them with a legend and direct labels.
- **Quality bars** use neutral fills with patterns instead of hue: solid Sand for VERIFIED, hatched grey for PROXY and ADAPTED, dotted for ESTIMATED, an outline for USER ASSUMPTION. They can never read as a stage or as the ILLUSTRATIVE lavender. Each bar keeps its labelled badge.

**Light (default):** stages use the reference light palette in its validated order: materials `#257DE0`, components `#F47230`, assembly `#00B894`, distribution `#F2A600`, use `#EE7FAC`, maintenance `#008A17`, end of life `#6A4CE2`. It passes on white (worst adjacent CVD ΔE 11.8, normal ΔE 20.5). Four hues fall below 3:1 on white, so relief applies: every ribbon segment carries a visible label and every chart has a table view. Ribbon fills are the hue at 88% over white with near-black labels (≥ 5.1:1); end of life is a full fill with white labels (5.6:1). Vehicles are graphite `#3B403D` and green `#2F8A57` (ΔE ≥ 20.5 under every CVD type; contrast 10.6:1 and 4.3:1).

**Dark:** seven stages validated against the chart surface `#171A19` (adjacent pairs): materials `#4F95E0`, components `#E07B3C`, assembly `#20AD98`, distribution `#BF9018`, use `#DC5F97`, maintenance `#52AD4A`, end of life `#978AE8`. PASS: worst adjacent CVD ΔE 9.3, normal ΔE 18.6, contrast ≥ 3:1.

Ribbon segments are glass: the hue at 50% over the panel (`#181B1A`), with Sand labels at ≥ 5.8:1 on every stage. Vehicle contrast on the surface: Sand 13.2:1, Moss 5.3:1.

## Contrast

**Light:** ink `#111613` is 16.6:1 on the page, ink-2 `#3D4540` 9.0:1, and ink-3 `#5C655F` 5.2:1 on `#ECEEEB` (the hover layer). Sage text is 7.5:1 on white. Moss is never used for text on white (2.4:1); it is a fill and wash only.

**Dark:** ratios are computed on the composited surface (field `#111312` under the strongest Sage glow, then each glass layer). `--ink-3 #A3A8A3` is 5.8 / 5.4 / 4.9:1 on the text-bearing layers; `--ink-2` is at least 7:1.
