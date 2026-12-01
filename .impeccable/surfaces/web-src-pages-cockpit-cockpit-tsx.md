---
version: 1
slug: "web-src-pages-cockpit-cockpit-tsx"
primary_target: "web/src/pages/cockpit/Cockpit.tsx"
related_targets: ["web/src/pages/cockpit/tabs.tsx"]
---

# Simulation (/app)

Mode: Operate. Audience: policy and research analysts at a desk, in long sessions. Job: set a scenario for one or two vehicles without information overload, see what moves the lifecycle result, and open any figure at its source. Constraints: PRODUCT.md (provenance on every number, exploratory vs official visible, Tier gating, no quoted results before V1–V18). Build path: code-led (Operate). References (user-supplied, 1 Dec): the AutoUltimate rental filter panel (stepped, sectioned, outlined pills, black checkboxes) and the Signalry marketing dashboard (KPI strip, calm white cards). They set the craft bar and the light palette, not the layout.

## Direction contract

THESIS: A calm, light instrument where the simulation is five tabs, one decision per screen, and a live summary keeps the whole scenario and the run gate in view. It refuses the category default of a long form wall, and a wizard that hides assumptions after Run.

OWN-WORLD (re-pinned by the user 1 Dec: "use proper color palette", light references): a soft grey page (#EEF0ED→#F6F7F5) with a faint Moss light; whitish frosted panels (white 84%, 20px frost, 7% ink hairline, soft two-step shadow); near-black type and controls (#111613): primary buttons, checkboxes, slider fill, the outline on selected pills. Green is the single accent: Sage #2E5E45 text and links, Moss washes for changed rows, a green done-check and switch. Dark theme (the earlier near-black glass) is kept as a toggle. Hanken Grotesk for UI and figures; JetBrains Mono only for IDs, hashes and codes. Light chart palette is the validated reference order; vehicles are graphite and green.

STORY: The analyst moves through Vehicles, Scenario, Missing data and Parameters, one question per tab. The summary card says in four lines what the scenario is, links back to any tab, and states why a run is blocked. They run; Results opens with totals, the stage split, sensitivity and breakeven. Any change marks Results stale with Re-run beside the warning. They click any figure to open its source.

FIRST VIEWPORT: A labelled sidebar on the left (Simulation, Database, Methodology, Reports, Curator; theme toggle at the foot). A top bar with title, dataset chip, run status and mode pill. A tab bar with the five numbered tabs and their states (check, lock, red gap count, stale). Below it, the active tab panel (a one-sentence question, then its controls) with Back / Next at its foot, and a 320px sticky Summary card on the right with Edit links, the blocking reason and Run (the primary action).

FORM: Pinned direction. seed: none (pinned) "I wanted to make the UX of the sidebar, the wizard to be more steped and devided to be less informatation overload", "Use proper color palette", "Make that the simulation to be more devided into different tabs and make it much much better in User Experience", and the answer "Light, like the refs". Signature move: the tabbed setup with its live summary, together with the lifecycle ribbon and the linked stage lens. Motion: 140/200/420ms expo-out; the page scrolls back to the tab on navigation, and ribbon segments morph when a run lands; all motion is off under reduced motion.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
