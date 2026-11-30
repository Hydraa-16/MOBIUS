# Assessment Flow

## Design goal
Avoid exposing a long form or spreadsheet-like wall of fields. Use a guided, focused process with a persistent assessment summary.

## Steps
1. **Vehicle** — vehicle type, model, powertrain.
2. **Parameters** — lifespan, mileage, electricity mix and other supported assumptions.
3. **Review** — inspect the assumptions and data selections before running.
4. **Results** — lifecycle impact, stage contributions and sensitivity.

## UI pattern
- Clear step indicator.
- Focused content area.
- Persistent summary panel where space permits.
- Save/continue and back navigation.
- Validation close to the relevant field.
- Explicitly label defaults and user-provided assumptions.
- Explain why a parameter matters when helpful.

## Vehicle selection
Offer supported vehicle categories (for example, passenger car, two-wheeler and commercial vehicle) only where the implementation and datasets support them.

## Review step
Provide a readable summary of inputs, selected datasets, assumptions and warnings before calculation.
