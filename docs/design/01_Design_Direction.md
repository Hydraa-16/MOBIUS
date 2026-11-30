# 01 · Design direction: the glass instrument

## Concept

One working instrument for life cycle assessment. Layers of whitish frosted glass float over a near-black field that is tinted green only by faint light. The balance is the user's own pin (30 Nov): "majorly blackish/whitish with some tinted green". Each layer is a job: the **scenario** (what we assume), the **results** (what the engine calculated), and the **inspector** (where a number came from). Glass is used for one specific effect: it shows that these layers sit on top of one another and belong together. The results never hide the assumptions they rest on.

## Material

- **Field:** near-black `#0B0C0C` to `#111312` (Charcoal family). Faint glows sit *behind* the panels so the frost has light to bend: Sage behind the scenario column, Sand-white behind the top of the results, Moss low right and behind the homepage panes. A fine 5% grain covers it.
- **Glass:** whitish Sand frost at 4–10% opacity, `backdrop-filter: blur(24px) saturate(140%)`, a 1px Sand hairline at 9–16%, a brighter top-edge highlight, and a soft offset shadow. Overlays (popovers, drawers) use denser frost so nothing behind competes with their text.
- **Ink:** Sand-white for text, two neutral greys for secondary text (both ≥ 4.5:1 on every text layer), Moss as the single action colour, Pale Moss for focus. Green is a tint, never the ground.
- **Data colour:** seven validated stage hues, used only where colour means stage. Vehicles are a lightness pair in brand tones (Sand and Moss). Quality labels have their own tones (see 13).

## What it refuses

- A flat grey grid of identical KPI tiles above a chart wall.
- A wizard that hides the assumptions once you press Run.
- Glass as decoration: every frosted layer is a real panel with a job.
- Glowing neon accents, gradient text, or tinted halos.
- Any number without its run, dataset version and quality share.

## Three experiences

1. **Discover**: the public homepage, a window onto the instrument.
2. **Simulate**: the cockpit, with scenario and results side by side.
3. **Investigate**: the stage lens, the Source Inspector, the inputs and sources tables.
