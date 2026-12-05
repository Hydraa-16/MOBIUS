# Seed records

One YAML file per record, named `<group>/<code>.yaml`. Groups: `energy`, `metals`, `battery`, `vehicle`, `assembly-logistics`, `end-of-life`, `parameters`. Template: [`_template.yaml`](_template.yaml).

A record is marked `verification: verified` once its curator has read the value from the primary source at the page or table given in `source.locator` (team decision of 4 Dec 2026: no second-person review; migration 0004). `reviewed_by` stays optional.

## Source and licence registries

- [`sources.yaml`](sources.yaml): one entry per preserved document (citation key, publisher, edition, URL, access date, file name, SHA-256, licence code). Records point to it with `source.citation_key`.
- [`licences.yaml`](licences.yaml): one entry per licence code with the five permissions from `docs/data-strategy.md`. A permission left `null` means "not yet decided" and keeps every record using that licence unpublishable (V12).

Download source files directly (browser download button, Ctrl + S, or `curl`); a "Print → Save as PDF" copy is a different file with a different SHA-256 and cannot be re-checked by a reviewer.

## Loading records into the database (`make load-records`)

```bash
docker compose up -d postgres
make db-reset            # only if you want a clean database
make load-records        # loads into draft version seed-v0.1
VERSION=seed-v0.2 make load-records   # another draft version
```

What the loader (`api/app/provenance/loader.py`) does:

1. Reads `licences.yaml`, `sources.yaml` and every `data/records/<group>/*.yaml`.
2. Writes them into one **draft** dataset version, in one transaction.
   Running it again replaces that draft's rows. A published version is never touched (V5).
3. Prints what was loaded, which records are **waiting for a value**, and then
   `publish_blockers()` and `boundary_violations()` for the version.

Rules it follows:

| Situation | What happens |
|---|---|
| `value: null` | Record is **skipped** and listed as waiting for a value. No number is ever made up. |
| Licence permission `null` | Loaded as `false` (fail closed), so `LICENCE_FORBIDS_STORE` blocks publishing until the team sets it. |
| Unknown `citation_key`, unknown enum value, unreadable unit, duplicate `code` | Load **stops** and nothing is written. Fix the listed records and run again. |
| Group `parameters` | Goes to the `parameter` table (value, range, source, locator). |
| Any other group | Becomes a `process`: a reference output of 1 reference unit, one emission (`co2_fossil_air` for `co2`, `ghg_co2e_air` for `co2e`), and an `exchange_source` row with the locator, the file's sha256 and the value as reported. |

Units for process records must read `<mass> CO2[e]/<reference unit>`, e.g. `kg CO2/kWh`,
`kg CO2e/t`, `kg CO2e/m2`, `kg CO2e/tonne-km`. Parameters keep their unit as written.

Tests: `api/tests/validation/test_track1_loader.py` (run with `make validate`).
