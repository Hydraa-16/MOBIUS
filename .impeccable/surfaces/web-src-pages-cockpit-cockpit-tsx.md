---
version: 1
slug: "web-src-pages-cockpit-cockpit-tsx"
primary_target: "web/src/pages/cockpit/Cockpit.tsx"
related_targets: ["web/src/pages/Compare.tsx"]
---

# Simulation cockpit (/app)

Mode: Operate. Audience: policy and research analysts at a desk, long sessions. Job: set a scenario for one or two vehicles, see what moves the lifecycle result, open any figure at its source. Constraints: PRODUCT.md (provenance on every number, exploratory vs official visible, Tier gating, no quoted results before V1–V18). Build path: code-led (Operate).

## Direction contract

THESIS: One cockpit where assumptions and results sit side by side in layered frosted glass, so "what if?" and "how sure?" are answered on the same screen. It refuses the category default: a flat grey grid of same-size KPI tiles above a chart wall, and a wizard that hides the assumptions once you press Run.

OWN-WORLD (re-pinned by the user 1 Dec: "majorly blackish/whitish with some tinted green"): a near-black field (#0B0C0C→#111312) lit by faint Sage, Sand and Moss glows placed behind panels; whitish Sand frost glass (backdrop blur 24px, saturate 140%), a 1px Sand hairline at 9–16% and a lit top edge, soft offset shadows. Sand-white text, neutral greys, Pale Moss focus, Moss as the single action colour; green is a tint, never the ground. Hanken Grotesk for all UI and figures (tabular in tables); JetBrains Mono only for run IDs, hashes and codes. Radii 14–20px on panels, pill controls. Vehicles are a Sand/Moss lightness pair (#E6DFCB / #5E9A72); seven stage hues validated on #171A19 and used only where colour means stage.

STORY: The analyst sees which vehicles and dataset version are loaded, which inputs are sourced, estimated or missing, and what the scenario currently says. They change a parameter, see the result go stale, re-run, and read totals, stage split, sensitivity and breakeven. They click any figure to open its source, and leave knowing the conclusion and the conditions it rests on.

FIRST VIEWPORT: A slim glass icon rail on the left. A glass top bar holds the vehicle switcher chips, dataset version, mode pill and the Run button with run status (primary action, top right). Below, two columns: a 360px Scenario glass panel (scenario toggles, coverage gaps, parameter rows with range sliders and source badges), and the Results canvas: a result ledger row (totals, difference, breakeven, per-km, each with its provenance chip), the lifecycle ribbon, then a two-by-two chart grid.

FORM: Pinned direction, analyst cockpit. seed: none (pinned) "darkish greenish tinted frosted glass", "really nice good dashboard for simulation with nice design elements". Signature move: the **lifecycle ribbon**, a continuous seven-stage glass band per vehicle (segment width = stage share, credits as a detached tail below zero). Hovering or focusing a stage lights that stage across every chart and table at once (linked stage lens). Motion: 140/200/420ms expo-out; ribbon segments morph when a run lands; all motion off under reduced-motion.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
