# Implementation Priorities

## Build in this order
1. **One end-to-end vehicle comparison** — ensure the core calculation path works.
2. **Assessment flow** — vehicle selection, parameter entry, review and run.
3. **Results overview** — total result and stage breakdown.
4. **Source Inspector** — trace displayed inputs and results to provenance.
5. **Sensitivity** — implement only supported, validated variables.
6. **Database Explorer** — searchable curated data catalogue.
7. **Comparison experience** — compare vehicles and assumptions.
8. **Exportable evidence/report** — preserve sources and run metadata.

## MVP principle
Prefer one fully validated, reproducible assessment over many partially implemented categories.

## Integration risk
Test the calculation-engine integration early. Keep a fallback only if it can reproduce the same model and pass the same validation tests.

## Design implementation
- Establish tokens and reusable components first.
- Use consistent layouts and navigation.
- Prototype the critical assessment and results flows before polishing the public homepage.
- Use realistic data only when verified; otherwise label it as illustrative.
