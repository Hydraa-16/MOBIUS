# 13 · Decisions: design × MOBIUS rules

## Redesign record

| Date | Decision |
|---|---|
| 30 Nov 2026 | First direction ("living scientific instrument", editorial dark/ivory, wizard flow) built in PR #9 |
| 30 Nov 2026 | User replaced it: "darkish greenish tinted frosted glass", "really nice good dashboard for simulation". Brand colours and the mark kept. Reference craft bar: Dribbble "Synthex UI Analytics SaaS Dashboard" (page not machine-readable, so not copied) |
| 30 Nov 2026 | Wizard replaced by a single simulation cockpit (abstract Fig. 7a + 7b); analysts first |
| 1 Dec 2026 | Finish review: 8 fixes (ribbon as glass bands, homepage ribbon and worked trace, visible frost, encoding collisions, dataset chip, phone run bar) |
| 1 Dec 2026 | User re-pinned the balance: "majorly blackish/whitish with some tinted green". Ground moved to near-black, glass to whitish frost, green kept as tint |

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

## Chart colours: one chart, one encoding

The finish review found the vehicle hues colliding with stage hues (petrol lavender ≈ end-of-life lavender, EV green ≈ maintenance green). Seven stage hues cover the wheel, so the fix is structural:

- **Stage hues** appear only where colour means stage: the lifecycle ribbon and the homepage stage section. No vehicle swatch sits beside them.
- **Vehicles** are a lightness pair in brand tones: petrol Sand `#E6DFCB`, EV Moss `#5E9A72`. Separation is ΔE 28.1 normal, 27.2 deutan, 24.5 protan and 28.6 tritan. Contrast against the chart surface is 11.7:1 and 4.7:1. The pair fails the validator's categorical chroma floor by design (they are neutrals), and every chart pairs them with a legend and direct labels.
- **Quality bars** use neutral fills with patterns instead of hue: solid Sand for VERIFIED, hatched grey for PROXY and ADAPTED, dotted for ESTIMATED, an outline for USER ASSUMPTION. They can never read as a stage or as the ILLUSTRATIVE lavender. Each bar keeps its labelled badge.

Seven stages, validated against the chart surface `#171A19` (adjacent pairs): materials `#4F95E0`, components `#E07B3C`, assembly `#20AD98`, distribution `#BF9018`, use `#DC5F97`, maintenance `#52AD4A`, end of life `#978AE8`. PASS: worst adjacent CVD ΔE 9.3, normal ΔE 18.6, contrast ≥ 3:1.

Ribbon segments are glass: the hue at 50% over the panel (`#181B1A`), with Sand labels at ≥ 5.8:1 on every stage. Vehicle contrast on the surface: Sand 13.2:1, Moss 5.3:1.

## Contrast

Ratios are computed on the composited surface: field `#111312` under the strongest Sage glow (26%), then each glass layer. `--ink-3 #A3A8A3` is 5.8 / 5.4 / 4.9:1 on the 4 / 6.5 / 10% layers that carry text. `--ink-2 #C6C9C5` is at least 7:1.
