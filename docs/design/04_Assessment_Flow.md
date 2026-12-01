# 04 · Simulation: five tabs, one decision per screen

**Mode:** Operate. **Users:** policy and research analysts at a desk. **Job:** set a scenario, see what moves the lifecycle result, and open any figure at its source, without facing every control at once. The structure follows the user's request (1 Dec): "more divided into different tabs and much better in user experience".

## Layout (desktop)

```
┌ sidebar ┐┌──────────── top bar: Simulation · dataset chip · run status · mode ─────────────┐
│ Simulat.│└──────────────────────────────────────────────────────────────────────────────────┘
│ Database│┌ ① Vehicles ✓ │ ② Scenario ✓ │ ③ Missing data 4 │ ④ Parameters ✓ │ ⑤ Results 🔒 ┐
│ Method. │└──────────────────────────────────────────────────────────────────────────────────┘
│ Reports │┌──────────────── active tab (one decision) ──────────────┐┌ Summary (sticky) ──┐
│ Curator ││ Which vehicles are you comparing?                       ││ Vehicles      Edit │
│         ││ …                                                       ││ Scenario      Edit │
│         │└─────────────────────────────────────────────────────────┘│ Missing data  Edit │
│ ◐ Dark  │ [← Back]                                    [Next: … →]   │ Parameters    Edit │
│         │                                                           │ ● status  [Run]    │
└─────────┘                                                           └────────────────────┘
```

Each tab has its own URL (`/app?step=vehicles|scenario|data|parameters|results`), so Back, reload and links work. The tab is pinned in the URL on arrival; choosing a vehicle or filling a gap never moves the user to another tab. Only the tabs, the summary's **Edit** links, and Back / Next do.

## Tabs

| Tab | Question it answers | Contents |
|---|---|---|
| 1 Vehicles | Which vehicles are you comparing? | Segment tiles (6 across), body-type pills with the functional unit, variant cards (2 across). Tier B/C are dashed and say why. *Load example* in ILLUSTRATIVE mode |
| 2 Scenario | Under which conditions? | A row per decision (label and why on the left, control on the right): grid over life and ethanol blend as described choice cards, full chain and battery replacement as described switches, occupancy as a 1–5 scale. *Back to base case* appears when anything changed |
| 3 Missing data | What is still missing? | A progress bar (filled of total), then one card per gap. Parameter gaps and non-parameter gaps take explicit assumptions labelled USER ASSUMPTION; the full-chain gap cannot be assumed |
| 4 Parameters | Sourced values, and how far they may move | A group list on the left (Lifetime, Electricity, Fuel, Battery, each counting adjusted values) and that group's parameter rows on the right |
| 5 Results | What does it show, and how sure is it? | The KPI ledger, then Overview, Sensitivity, Inputs & sources and Assumptions sub-tabs. Locked until a run exists. When the scenario changes, the tab shows *stale* and the page offers Re-run |

## Tab states

Each tab shows its number; a check when done; a lock when it is unavailable (no vehicle yet, or no run yet for Results); a red count when gaps are open; *stale* on Results after a change.

## Run

The summary card always shows run status, why a run is blocked ("4 inputs in Missing data still need a source or assumption"), and **Run scenario** or **Re-run**. On the last setup tab, Next becomes Run. A successful run opens the Results tab. On phones a fixed run bar replaces the summary's button.
