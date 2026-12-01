# 01 · Design direction: the glass instrument

## Concept

One working instrument for life cycle assessment, calm enough for long analyst sessions. Whitish frosted panels sit on a soft grey page. Type and controls are near-black; green appears only as the accent (selection, done steps, the EV series, focus). The simulation is split into **five tabs**, one decision per screen: Vehicles, Scenario, Missing data, Parameters, Results. A sticky summary card beside the setup tabs keeps the whole scenario readable in one glance and holds the Run gate, so assumptions never disappear behind a Run button.

History: the first build was an editorial dark/ivory wizard, and the second was near-black glass (30 Nov). On 1 Dec the user re-pinned the look to the light references (AutoUltimate's filter panel, Signalry's KPI dashboard): "use proper color palette", "more stepped and divided to be less information overload", then "more divided into different tabs and much much better in User Experience".

## Material

- **Page:** soft grey `#EEF0ED` to `#F6F7F5`, with a faint Moss light behind the setup column.
- **Panels:** white at 84% with a 20px frost, a 7% ink hairline and a soft two-step shadow. Overlays (drawer, tooltip) are 96–97% white.
- **Ink:** `#111613` primary, `#3D4540` secondary, `#5C655F` tertiary (≥ 5.2:1 on the page).
- **Controls:** near-black primary buttons, outlined pills for choices (the selected pill takes a black outline), black checkboxes and slider fill, a green switch when on.
- **Green:** Sage `#2E5E45` for green text and links (7.5:1 on white), and a Moss wash for selected or changed rows. Never a ground colour.
- **Dark theme:** the earlier near-black glass, kept as `[data-theme="dark"]` for projectors.

## What it refuses

- A flat grey grid of identical KPI tiles above a chart wall.
- A wizard that hides the assumptions once you press Run.
- Glass as decoration: every frosted layer is a real panel with a job.
- Glowing neon accents, gradient text, or tinted halos.
- A long form wall: each tab asks one question, and parameters show one group at a time.
- Any number without its run, dataset version and quality share.

## Three experiences

1. **Discover**: the public homepage, a window onto the instrument.
2. **Simulate**: the cockpit, with scenario and results side by side.
3. **Investigate**: the stage lens, the Source Inspector, the inputs and sources tables.
