# Interaction & Motion

## Principles
- Motion is purposeful and understated.
- Maintain clear feedback for user actions.
- Preserve context during investigation.
- Respect reduced-motion settings.
- Keep animations performant and non-blocking.

## Signature interactions
### Lifecycle ribbon
Use subtle movement or surface transitions in hero and section contexts. It should not be required to understand the page.

### Source inspection
Clicking a figure or chart segment opens a contextual inspector with source and calculation information.

### Assumption lens
Allow users to change supported assumptions and understand how the result changes. Clearly distinguish exploratory scenarios from saved or official calculation runs.

### Scenario comparison
Keep options, units, boundaries and assumptions visible during comparison.

### Reproducibility panel
Display dataset versions, model configuration and run metadata from actual calculation records.

## States
Define explicit:
- Loading.
- Empty.
- Error.
- Invalid input.
- Calculation in progress.
- Calculation complete.
- Stale data or changed assumptions.
- Unsupported scenario.
