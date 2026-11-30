# Source Inspector

## Purpose
Make MOBIUS's provenance-first promise tangible: users should be able to investigate where a result or input comes from.

## Trigger
Click a result figure, data point, lifecycle contribution or dataset reference.

## Panel contents
- Parameter or dataset name.
- Value and unit.
- Source and citation.
- Dataset version.
- Geography or region.
- Quality classification (using the project's defined scheme).
- Adaptations or proxy status, if applicable.
- Calculation context and dependent inputs.
- Link to the dataset record or source document, where available.

## UX
Prefer a contextual slide-in panel over a full page change. Keep the underlying result visible, and preserve the user's position.

## Data integrity
Use real database metadata. Do not invent source details, quality labels, verification status or dataset versions in production.
