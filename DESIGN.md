---
name: MOBIUS
description: Lifecycle emissions instrument for Indian mobility; every figure traceable to its source.
colors:
  forest: "#0E1F17"
  sage: "#2E5E45"
  moss: "#8DAF8F"
  pale-moss: "#C6D8B8"
  sand: "#EDEBE3"
  charcoal: "#1A1A1A"
  field: "#0B0C0C"
  field-2: "#111312"
  glass-1: "rgba(232, 236, 230, 0.04)"
  glass-2: "rgba(232, 236, 230, 0.065)"
  glass-3: "rgba(232, 236, 230, 0.1)"
  glass-solid: "#151817"
  glass-overlay: "rgba(22, 25, 24, 0.9)"
  glass-mix: "#181B1A"
  glass-edge: "rgba(237, 235, 227, 0.09)"
  glass-edge-strong: "rgba(237, 235, 227, 0.16)"
  glass-highlight: "rgba(237, 235, 227, 0.2)"
  ink-2: "#C6C9C5"
  ink-3: "#A3A8A3"
  ink-on-accent: "#0B0F0D"
  accent-wash: "rgba(141, 175, 143, 0.14)"
  accent-line: "rgba(141, 175, 143, 0.45)"
  good: "#4FBF63"
  warn: "#F2B53A"
  bad: "#EF6B6B"
  mode-live: "#4FBF63"
  mode-cached: "#F2B53A"
  mode-illustrative: "#B7A8F2"
  series-ice: "#E6DFCB"
  series-ev: "#5E9A72"
  stage-materials: "#4F95E0"
  stage-components: "#E07B3C"
  stage-assembly: "#20AD98"
  stage-distribution: "#BF9018"
  stage-use: "#DC5F97"
  stage-maintenance: "#52AD4A"
  stage-end-of-life: "#978AE8"
  credit: "#7D8A80"
typography:
  display:
    fontFamily: "Hanken Grotesk Variable, Hanken Grotesk, system-ui, sans-serif"
    fontSize: "clamp(2.5rem, 5vw, 4.25rem)"
    fontWeight: 600
    lineHeight: 1.02
    letterSpacing: "-0.035em"
  figure:
    fontFamily: "Hanken Grotesk Variable, Hanken Grotesk, system-ui, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 620
    lineHeight: 1
    letterSpacing: "-0.03em"
    fontFeature: "\"tnum\""
  headline:
    fontFamily: "Hanken Grotesk Variable, Hanken Grotesk, system-ui, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Hanken Grotesk Variable, Hanken Grotesk, system-ui, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 620
    lineHeight: 1.2
    letterSpacing: "-0.015em"
  panel-title:
    fontFamily: "Hanken Grotesk Variable, Hanken Grotesk, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 640
    lineHeight: 1.2
  lede:
    fontFamily: "Hanken Grotesk Variable, Hanken Grotesk, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.55
  body:
    fontFamily: "Hanken Grotesk Variable, Hanken Grotesk, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
    fontFeature: "\"cv11\", \"ss01\""
  label:
    fontFamily: "Hanken Grotesk Variable, Hanken Grotesk, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.3
  label-caps:
    fontFamily: "Hanken Grotesk Variable, Hanken Grotesk, system-ui, sans-serif"
    fontSize: "0.6875rem"
    fontWeight: 650
    letterSpacing: "0.06em"
  mono:
    fontFamily: "JetBrains Mono Variable, JetBrains Mono, ui-monospace, monospace"
    fontSize: "0.6875rem"
    fontWeight: 400
    letterSpacing: "0em"
rounded:
  xs: "6px"
  sm: "10px"
  md: "14px"
  lg: "20px"
  pill: "999px"
spacing:
  s-1: "4px"
  s-2: "8px"
  s-3: "12px"
  s-4: "16px"
  s-5: "20px"
  s-6: "24px"
  s-8: "32px"
  s-10: "40px"
  s-12: "48px"
components:
  button-primary:
    backgroundColor: "{colors.moss}"
    textColor: "{colors.ink-on-accent}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0 14px"
    height: "36px"
  button-primary-hover:
    backgroundColor: "{colors.pale-moss}"
  button-glass:
    backgroundColor: "{colors.glass-2}"
    textColor: "{colors.sand}"
    rounded: "{rounded.pill}"
    padding: "0 14px"
    height: "36px"
  button-glass-hover:
    backgroundColor: "{colors.glass-3}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.ink-2}"
    rounded: "{rounded.pill}"
    padding: "0 10px"
    height: "36px"
  button-ghost-hover:
    backgroundColor: "{colors.glass-2}"
    textColor: "{colors.sand}"
  chip:
    backgroundColor: "{colors.glass-2}"
    textColor: "{colors.sand}"
    rounded: "{rounded.pill}"
    padding: "0 12px 0 10px"
    height: "32px"
  badge:
    textColor: "{colors.ink-2}"
    rounded: "{rounded.xs}"
    padding: "0 7px"
    height: "20px"
  input:
    backgroundColor: "rgba(0, 0, 0, 0.24)"
    textColor: "{colors.sand}"
    rounded: "{rounded.sm}"
    padding: "0 10px"
    height: "34px"
  mode-pill:
    backgroundColor: "{colors.glass-1}"
    textColor: "{colors.sand}"
    rounded: "{rounded.pill}"
    padding: "0 12px"
    height: "30px"
  tab-segmented-selected:
    backgroundColor: "{colors.glass-3}"
    textColor: "{colors.sand}"
    rounded: "{rounded.pill}"
    padding: "6px 11px"
  panel:
    backgroundColor: "{colors.glass-1}"
    rounded: "{rounded.lg}"
    padding: "16px 20px 20px"
---

# Design System: MOBIUS

## Overview

**Creative North Star: "The Frosted Instrument"**

MOBIUS is a precision instrument seen through frosted glass. A near-black, faintly warm field sits behind everything; whitish Sand frost panels float over it, catching two or three slow glows of Sage, Sand and Moss light. Green is a tint, never a flood: it shows up as the single action colour, as selection, as the EV series and as the light the frost bends. The result reads monochrome first (black and whitish) with green carried in the edges.

Density is analyst density. The cockpit keeps assumptions and results on one screen in long sessions, so the system favours small, confident type (14px body, 12px labels), tabular figures everywhere a number appears, hairline dividers inside panels rather than nested cards, and pill-shaped controls. The public homepage uses the same material at display scale and reuses the instrument's own parts (ribbon, provenance chips, gap rows) as its proof.

Every number carries its provenance and its data mode. The lifecycle ribbon is the signature: a seven-stage glass band per vehicle, linked to every chart and table by the stage lens. Colour never carries meaning alone; every signal pairs a hue with a word, an icon or a direct label.

**Key Characteristics:**
- Near-black field (field to field-2 gradient) with fixed radial glows and a 5% fractal grain.
- Whitish Sand frost glass at 4 / 6.5 / 10% with a Sand hairline edge and a lit top edge.
- Moss as the single action and selection colour; green otherwise only as tint and glow.
- Hanken Grotesk for all UI and figures; JetBrains Mono only for run IDs, hashes, codes and equations.
- Three separated encodings: stage hues, a vehicle lightness pair, and quality shown by neutral pattern.
- LIVE / CACHED / ILLUSTRATIVE always visible.

## Colors

A black-and-whitish frosted system with green as tint, plus three strictly separated data encodings.

### Primary
- **Moss** (`moss`): the one action colour. Primary buttons, active tab underline, rail active dot, slider fill, focus border on inputs, checked option ticks. Its washes (`accent-wash`, `accent-line`) mark changed parameters, selected options, lit table rows and the planned-MVP badge.
- **Pale Moss** (`pale-moss`): Moss's hover state, the focus ring, links, caret colour and trace-step headings.

### Secondary
- **Deep Sage** (`sage`): the checked switch track and the main field glow (26% alpha) behind the scenario column. Never a text colour.

### Neutral
- **Instrument Black** (`field`, `field-2`): the ground. A vertical gradient from field-2 at the top to field by 60%.
- **Sand** (`sand`): primary ink, the frost tint source (glass layers are near-Sand at low alpha), slider thumbs, ribbon segment labels.
- **Sand Grey / Sage Grey** (`ink-2`, `ink-3`): secondary and tertiary ink. ink-3 is the floor for any readable text.
- **Frost layers** (`glass-1`, `glass-2`, `glass-3`): panel, raised/hover, pressed/selected.
- **Frost edges** (`glass-edge`, `glass-edge-strong`, `glass-highlight`): 1px hairlines, control borders and the inset top highlight.
- **Solid glass** (`glass-solid`, `glass-mix`, `glass-overlay`): the fallback without backdrop-filter and the chart surface; the colour ribbon segments mix into; dense overlay frost for popovers, drawers and tooltips.
- **Forest, Charcoal** (`forest`, `charcoal`): fixed brand colours held for the mark and brand assets. The built UI does not use Forest as its ground.

### Status and data modes
- **Good / Warn / Bad** (`good`, `warn`, `bad`): banners, gap rows and errors, always with an icon and a word, on 10% washes.
- **LIVE** (`mode-live`), **CACHED** (`mode-cached`), **ILLUSTRATIVE** (`mode-illustrative`, a lilac): the mode pill dot, the strip under the top bar (CACHED, ILLUSTRATIVE) and the ILLUSTRATIVE tag on every chart.

### Data encodings
- **Stage hues** (`stage-*`): seven hues, validated as adjacent pairs (worst CVD delta E 9.3). Used only where colour means stage: the lifecycle ribbon, stage bars and the homepage stage section.
- **Vehicle pair** (`series-ice` Sand, `series-ev` Moss): a lightness pair in brand tones, never a stage hue, always with a legend and direct labels.
- **Credits** (`credit`): a hatched grey for end-of-life credits.
- **Quality marks** carry no hue. Quality bars are neutral fill plus pattern: VERIFIED solid Sand, PROXY and ADAPTED a 135° grey hatch (#B8BCB7 on #6F746F), ESTIMATED a dot grid (#C9CCC8 on #4B4F4C), USER ASSUMPTION a 1.5px light-grey outline with no fill.
- **Quality badges** keep tinted words on 10% washes: verified green (`good`), derived and sourced pale blue, proxy and adapted amber (`warn`), estimated tan, user assumption lilac, placeholder and source required red (`bad`). The word always carries the meaning.

### Named Rules
**The Tint Not Flood Rule.** Green is never a surface. No green panel, no green field. Moss appears as action, selection, a series and glows at 26% alpha or less. If a screen reads "green" at a glance, it is wrong.

**The One Chart, One Encoding Rule.** Hue in a chart means stage or vehicle, never both, and quality is shown by pattern, not hue, so no quality mark can be mistaken for a lit stage. In the ribbon, colour means stage only, so no vehicle swatch sits beside it.

**The Mode Is Always Stated Rule.** Every surface shows its data mode in words. ILLUSTRATIVE data carries the tag on every chart, and no result is presented without it before engine validation.

## Typography

**Display Font:** Hanken Grotesk Variable (with Hanken Grotesk, system-ui)
**Body Font:** Hanken Grotesk Variable
**Label/Mono Font:** JetBrains Mono Variable (with ui-monospace), for run IDs, hashes, codes and equations only

**Character:** One grotesk carries everything from the 68px hero line to 11px axis ticks, tightened as it grows. Mono is a data type, not a style.

### Hierarchy
- **Display** (600, clamp 40 to 68px, 1.02, -0.035em): the homepage hero headline only, max 13ch.
- **Figure** (620, 36px, 1, -0.03em, tabular): ledger values in the cockpit; units sit beside as 13px ink-2. A 28px variant (-0.025em) serves smaller figures.
- **Headline** (600, 28px, -0.025em): homepage band headings.
- **Title** (620, 22px, -0.015em): page h1; the top bar title is 16px 650.
- **Panel title** (640, 14px): panel and card headings; subtitles 12px ink-3.
- **Lede** (400, 18px, 1.55, ink-2): homepage support line, max 48ch.
- **Body** (400, 14px, 1.5, cv11 + ss01): all UI copy. Long prose caps at 64 to 80ch.
- **Label** (600, 12 to 13px): field labels, chips, ledger labels, legend.
- **Label caps** (650, 11px, 0.06em, uppercase, ink-3): table column headers only.

### Named Rules
**The Tabular Figure Rule.** Every number in a table, input, ledger, tooltip, range readout or chart tick uses tabular numerals.

**The Tracked Caps Are Signals Rule.** Wide-tracked capitals are reserved for the wordmark (0.3em), the brand tagline (0.34em), mode words in the pill and strip (0.08 to 0.1em), quality badges (0.05em) and table headers. They are never a decorative label above a heading.

## Layout

The app is a shell: a 76px glass icon rail on the left and a sticky 64px glass top bar, all inset 12px from the viewport with 12px gaps between glass panels. The cockpit is two columns: a sticky 372px Scenario panel that scrolls internally, and a fluid Results canvas (ledger row of four, the full-width lifecycle ribbon, then a two-column chart grid).

Spacing runs on a 4px base (4, 8, 12, 16, 20, 24, 32, 40, 48). Panel heads pad 16px 20px; bodies 16px 20px 20px. Gaps between glass panels are 12px everywhere. Inside a panel, sections divide with 1px frost hairlines, not nested cards.

The public site centres at 1280px max. The hero is two columns (copy 1.05fr, pane stack 1fr) at up to 780px tall. Behind the pane stack, a blurred local glow (Moss 50%, Sand-white 16%, Sage 55%) gives the frost light to bend. The site clips horizontal overflow so the glow can bleed past the edge without causing a page scroll.

Responsive: at 1280px the ledger goes 2 by 2; at 1100px the cockpit stacks and charts go single column; at 900px the rail becomes a fixed bottom bar and the top bar wraps; at 640px the ledger is one column, ribbon tracks move to their own row, the mode pill hides because the mode strip states it, the Results canvas moves above the Scenario panel, a glass run bar pinned above the bottom rail takes over run status and the Run action from the top bar, and charts scroll horizontally below their minimum width.

## Elevation & Depth

Depth is frost plus light. Glass layers get lighter as they rise (4, 6.5, 10% Sand), each with a 1px Sand hairline and a 1px inset top highlight, over a soft drop shadow. Overlays (popovers, drawers) use denser, darker frost (90% overlay, blur 32px) so content behind never competes with text. Wells and inputs go the other way: darker, 12 to 32% black.

### Shadow Vocabulary
- **Glass** (`0 1px 0 glass-highlight inset, 0 24px 48px -24px rgba(0,0,0,0.65), 0 2px 6px -2px rgba(0,0,0,0.35)`): every glass panel, the top bar, tooltips.
- **Primary glow** (`0 1px 0 rgba(255,255,255,0.35) inset, 0 6px 18px -8px rgba(141,175,143,0.7)`): the primary button only.
- **Selected lift** (`0 1px 0 glass-highlight inset`, plus `0 0 0 1px glass-edge-strong` on the rail): selected segmented tabs and the active rail link.
- **Mark ring** (`0 0 0 1px glass-edge-strong, 0 8px 22px -10px rgba(0,0,0,0.7)`): the brand mark in the rail.

### Named Rules
**The Real Panel Rule.** Glass goes on real panels and overlays only. Inside a panel, structure is hairlines and darker wells, never another frosted card.

**The Frost Fallback Rule.** Without backdrop-filter, or under prefers-reduced-transparency, glass becomes `glass-solid`. Legibility never depends on blur.

## Shapes

Softly rounded, never sharp. Panels 20px, inner wells, banners, parameter rows and table frames 14px, inputs and tooltips 10px, badges 6px. Every button, chip, mode pill, segmented control and legend toggle is a full pill. Swatches are 10px squares at 3px radius. The ribbon is a capsule: 12px ends on the first and last segment, 2px gaps between segments, the credit tail a half capsule on its left. The brand mark is an image (the ribbon loop) in a 14px rounded tile.

## Components

### Buttons
Pill-shaped and quiet; one bright action per view.
- **Shape:** full pill; 36px default, 28px small, 44px large; 16px SVG icons; square icon-only variant.
- **Primary:** Moss with near-black ink and the primary glow; hover to Pale Moss.
- **Glass:** glass-2 fill with a strong frost edge; hover to glass-3.
- **Ghost:** ink-2 text, no fill; hover to Sand on glass-2.
- **States:** press drops 1px; disabled at 42% opacity with no shadow; transitions on the fast step.

### Chips and badges
- **Chip:** 32px pill on glass-2 with a 10px stage or vehicle swatch and a muted meta part. Vehicle switcher and dataset chips.
- **Badge:** 20px, 6px radius, 10.5px 650 tracked label with a 6px square dot. One tone per quality label on a 10% wash and a 26 to 34% border.

### Cards / Containers
- **Corner Style:** 20px.
- **Background:** frost gradient from glass-2 to glass-1 at 38%, blur 24px, saturate 140%.
- **Shadow Strategy:** the Glass shadow (see Elevation).
- **Border:** 1px glass-edge.
- **Internal Padding:** 16px 20px; footers 12px 20px over a hairline.

### Inputs / Fields
- **Style:** 34px dark well (24% black), strong frost edge, 10px radius, tabular 13px at 560.
- **Focus:** Moss border, deeper well, 3px accent-wash ring.
- **Error:** Bad border, error text in a light red under the field.
- **Range:** 4px track filled with Moss to the value; Sand thumb ringed in field black with a Moss hairline; Pale Moss ring on focus.
- **Switch:** 32 by 18 pill, Sage when checked with a Sand knob.

### Navigation
- **Rail:** 48px rounded-square icon links in ink-3; hover glass-2; active glass-3 with highlight, strong edge and a 4px Moss dot; tooltips slide in on hover and focus. Becomes a bottom bar under 900px.
- **Tabs:** ink-3 to Sand, active marked by a 2px Moss underline. **Segmented:** a dark pill track; the selected option lifts to glass-3.

### Mode pill and strip
A 30px pill with an 8px dot in the mode colour, ringed at 22%, and the mode word in 0.08em caps. CACHED and ILLUSTRATIVE add a full-width strip under the top bar on a horizontal wash of the mode colour.

### Parameter row
The scenario's unit: label, right-aligned 30px input and unit, then a meta line (source link, badges) and a range readout. Changed rows take accent-wash; required gaps take a Bad wash with an inset red hairline, which turns lilac (user assumption) once filled.

### Lifecycle ribbon (signature)
One 40px glass band per vehicle on a shared scale. Each stage segment is the stage hue mixed 50% into `glass-mix`, with an inset hue edge, a lit top line and a top-half sheen; Sand share labels appear on segments at or above 8%. End-of-life credits hang left of a shared zero line as a hatched `credit` half capsule and are never netted. Segments morph their widths on the slow step when a run lands. Every segment is a button that opens its source.

### Linked stage lens
Hovering, focusing or toggling a stage (ribbon segment, legend pill, stage bar, table row) lights that stage everywhere at once: other ribbon segments drop to 22% opacity at 40% saturation, other chart marks to 18%, table rows dim to 45% and the lit row takes accent-wash. On the homepage stage section every segment rests at full strength; only hover or focus applies the lens (unlit at 32% opacity, 50% saturation), and the pressed stage takes a 1.5px inset Sand ring.

### Source Inspector drawer
A dense-frost glass drawer inset 12px from the right (max 460px) over a 45% black scrim, entering from 28px right with a 6px blur on the slow step.

### Charts
Drawn on `glass-solid`; grid at 7% Sand, axes at 22%; 11px text in ink-2, ticks in ink-3 and tabular. Every chart has a legend, direct labels, a table twin, focusable hit targets with a Sand focus stroke, and the ILLUSTRATIVE tag when the data is not from the engine: 11px 700 caps at 0.18em in full-strength `mode-illustrative`, 8.4:1 on `glass-solid`.

### Motion grammar

One easing curve, an expo-out (`cubic-bezier(0.16, 1, 0.3, 1)`), on three steps: fast 140ms for hover and colour, medium 200ms for popovers, lens dimming and switches, slow 420ms for the drawer and ribbon morphs. A stale result dims (ledger values 50%, ribbon 55%) instead of animating. The homepage panes drift 10px over 14s. Under prefers-reduced-motion every step goes to 0ms, the pane drift stops and loaders slow to 4s.

## Do's and Don'ts

### Do:
- **Do** keep the ground near-black (`field`) and let green arrive only as Moss action, selection, the EV series and glows at 26% alpha or less.
- **Do** put glass on real panels and overlays only, with the hairline edge, the top highlight and the `glass-solid` fallback.
- **Do** keep text at or above these floors on the composited surface (field plus the strongest Sage glow plus the glass layer): ink-3 4.9:1 on glass-3 and 5.4:1 or more on glass-1 and glass-2; ink-2 7.1:1 or more; Sand labels on every ribbon segment 5.8:1 or more; primary button ink 8:1; the ILLUSTRATIVE chart tag 8.4:1 on the chart surface.
- **Do** pair every colour signal with a word, an icon or a direct label, and give every chart a table twin.
- **Do** show the data mode (LIVE, CACHED, ILLUSTRATIVE) on every surface and tag every illustrative chart.
- **Do** use tabular numerals for every figure and JetBrains Mono only for IDs, hashes, codes and equations.
- **Do** wire any new stage-bearing view into the stage lens.

### Don't:
- **Don't** use Forest or any green as a panel or page fill; the Tint Not Flood Rule holds.
- **Don't** use a stage hue for a vehicle, a quality label or decoration, or a hue to encode quality in a chart, or put a vehicle swatch next to the ribbon.
- **Don't** net end-of-life credits into a total or draw stages as a donut or pie.
- **Don't** nest frosted cards inside frosted panels; divide with hairlines and wells.
- **Don't** add a second display face or a tracked-caps label above headings.
- **Don't** quote a saving or percentage hero figure before engine validation; results stay labelled ILLUSTRATIVE.
- **Don't** let a layout depend on blur for legibility.
