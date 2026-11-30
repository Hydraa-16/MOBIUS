# Data model

The schema makes provenance, classification and reproducibility properties of the database itself, not conventions the team must remember. Adding a material, vehicle or segment adds rows and mappings, not code.

Migrations: [`db/migrations/`](../db/migrations/). Table names are **frozen on Day 1 (30 November 2026)**.

## Four table groups

| Group | Tables |
|---|---|
| **Provenance** | `licence`, `source`, `source_document`, `dataset_version`, `correction` |
| **Inventory** | `unit_family`, `unit`, `process`, `exchange`, `exchange_source`, `parameter` |
| **Classification** | `segment`, `subcategory`, `powertrain`, `category_powertrain`, `category_profile`, `vehicle_variant`, `vehicle_composition` |
| **Calculation** | `calc_run`, `result`, `result_stage`, `audit_log` |

## Constraints that carry the method

| Table | Constraint | Check |
|---|---|---|
| `licence` | Store, transform, redistribute-values, redistribute-documents and attribution NOT NULL; review date kept | V12 |
| `dataset_version` | Trigger blocks UPDATE/DELETE once `status = 'published'`; rows that belong to it are frozen too | V5 |
| `process` | Boundary tag, gas basis (CO2 / CO2e + GWP set) and six quality fields NOT NULL; no PLACEHOLDER in a published version | V2, V12 |
| `exchange` | Exactly one reference output per process; every input has a provider unless `is_cutoff` | V3, V16 |
| `exchange_source` | Many-to-many to sources with role (`primary`, `supporting`, `rejected_alternative`) and attribution weight; allocation factors are **not** stored here | – |
| `unit`, taxonomy | Versioned with the dataset version so old runs never break | V1, V13 |
| `vehicle_variant` | Leaf subcategory only; pair must exist in `category_powertrain` | V13 |
| `vehicle_composition` | Basis `measured` / `estimated`; total mass within 3% of kerb weight | V15 |
| `calc_run`, `result` | Snapshot hash at creation; results append-only | V9, V18 |

## Deterministic IDs

Records mapped to openLCA get UUIDv5 IDs from a fixed MOBIUS namespace and a stable natural key (e.g. `process:<dataset_version>:<code>`), so the exporter produces identical JSON-LD for identical inputs. See `mobius_uuid5()` in [`db/migrations/0001_init.sql`](../db/migrations/0001_init.sql) and `app.provenance.ids` in the API.
