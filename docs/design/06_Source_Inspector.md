# 06 · Source Inspector

A raised glass drawer that slides in from the right (420 ms, blur-in) over a light scrim. The result behind it stays visible. Escape or the close button returns focus to the element that opened it.

**Opens from:** any ribbon segment, stage bar, input row, parameter row or source link, and from a run's provenance line.

**Contents by target:**

| Target | Shows |
|---|---|
| Parameter | Value and unit, quality badges or USER ASSUMPTION, why it matters, source (title, publisher, edition, locator, citation key, licence), the six quality fields |
| Input | Value and share of total, badges, source, quality fields, calculation context (run, dataset version, engine) |
| Stage | Stage total and share, then every input in that stage with its badges and source line |
| Run | Run ID, snapshot SHA-256, dataset version, engine, library versions |

Track 5 extends it with licence permissions, the document hash and version history from `GET /api/v1/sources/{id}`. Real metadata only: nothing in the drawer is invented.
