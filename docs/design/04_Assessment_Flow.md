# 04 · Simulation cockpit

**Mode:** Operate. **Users:** policy and research analysts at a desk. **Job:** set a scenario, see what moves the lifecycle result, and open any figure at its source, all on one screen. This is Figure 7a (scenario setup) and Figure 7b (comparison) of the Round 1 abstract, merged.

## Layout (desktop)

```
┌ rail ┐┌──────────────────────── glass top bar ───────────────────────────┐
│      ││ Simulation cockpit │ [Nexon petrol ×] [Nexon.ev ×] [Vehicles] │ ● status [Run] LIVE │
│      │└───────────────────────────────────────────────────────────────────┘
│      │┌ Scenario (372px, sticky) ┐┌──────── Results canvas ──────────────┐
│      ││ grid · blend · switches  ││ ledger: petrol │ EV │ EV−petrol │ d*  │
│      ││ coverage gaps            ││ tabs: Overview Sensitivity Inputs…  │
│      ││ parameter rows           ││ lifecycle ribbon (span 2)           │
│      ││  value · unit · range    ││ stage bars      │ quality shares    │
│      ││  badge · source link     ││ breakeven       │ tornado           │
└──────┘└──────────────────────────┘└─────────────────────────────────────┘
```

## Vehicle choice

The **Vehicles** button opens a glass popover: six segments, then subcategories with their functional unit, then valid powertrain pairs. Only Tier A pairs that have variants can be checked (the Nexon petrol and the Nexon.ev). Tier B shows *Stretch goal* and Tier C shows *Data pending*, each with the reason. Chosen variants appear as chips in the top bar, each with a remove button.

## Scenario panel

- **Switches:** grid over life (Constant, Switch to renewables, High ambition), ethanol blend (E20 reference, E10, E0), full chain (both vehicles), battery replacement, occupancy (passenger-km view).
- **Coverage:** open gaps, one row per code. A gap that is not a parameter (petrol kerb weight, refrigerant charge) has its own input. The full-chain gap cannot be assumed away.
- **Parameter rows:** label, value field, unit, a sourced-range slider, the status or quality badge, and the source as a link that opens the inspector. Changed rows are tinted Moss and offer Reset. Required rows are tinted red until filled, then pink and labelled USER ASSUMPTION. Validation appears under the field.

## Run

The **Run scenario** button sits top right. It is disabled while any gap is open, with the reason shown as a tooltip and as a line under the top bar. Run status reads *Not run yet*, *Calculating…*, *2 runs up to date* or *Scenario changed · re-run*.
