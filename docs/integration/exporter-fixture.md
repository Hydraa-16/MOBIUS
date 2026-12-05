# Exporter test fixture (Track 1 → Track 2)

Owner: Susnata (Track 1). Last updated: 4 Dec 2026.

`db/fixtures/exporter_sample.sql` loads three small processes into a draft dataset version,
`fixture-exporter-v0`, so the PostgreSQL → openLCA JSON-LD exporter can be built and tested before
seed-v0.1 is reviewed. **It is not seed data.** Values are SYNTHETIC except the CEA grid factor
(0.675, CEA V22.0), which is real but still unverified.

## Load it

```bash
docker compose up -d postgres
make db-reset            # migrations 0001–0003 + taxonomy seed
make fixture-exporter    # adds the fixture
```

## What is in it

| Process (code) | Role | Exchanges |
|---|---|---|
| `fixture-steel-part` | Production process, `gate_to_gate` | **out** `steel_part` 1 kg (reference) · **in** `electricity_grid_in` 2 kWh ← provider `fixture-grid-cea-v22`, `required_boundary_tag = combustion_only` · **in** `transport_road_freight` 0.5 t*km ← provider `fixture-road-freight`, `required_boundary_tag = combustion_only` · **in** `steel_sheet` 1.1 kg, **cut-off** with `cutoff_reason` · **out** `co2_fossil_air` 0.05 kg (elementary) |
| `fixture-grid-cea-v22` | Provider of the technosphere input, `combustion_only` | **out** `electricity_grid_in` 1 kWh (reference) · **out** `co2_fossil_air` 0.675 kg (elementary; CEA V22.0, Appendix C Table B) |
| `fixture-road-freight` | Transport process, `combustion_only` | **out** `transport_road_freight` 1 t*km (reference) · **out** `co2_fossil_air` 0.1 kg (elementary, synthetic) |

Units: one family each for `mass` (kg), `energy` (kWh) and `transport` (t*km), all with
`factor_to_reference = 1`. Every exchange has a `primary` row in `exchange_source` with a locator;
the CEA exchange also carries `reported_value = 0.675`, `reported_unit = 'tCO2/MWh'`.

Checks on this fixture (run 4 Dec 2026): `boundary_violations()` returns 0 rows.
`publish_blockers()` returns `NOT_VERIFIED` (grid) and `LICENCE_FORBIDS_STORE` (CEA licence
set to false until the team decides); re-run 4 Dec 2026 after migration 0004 removed
`NOT_REVIEWED`. So the fixture
**cannot be published**; the exporter needs to accept a draft version id for these tests.

## Identifiers

| Entity | Natural key | Example |
|---|---|---|
| Process | `process:<version label>:<code>` | `fixture-grid-cea-v22` → `df0d2c24-6af4-56ce-8ab7-c02e731a3939` |
| Exchange | `exchange:<version label>:<process code>:<direction>:<flow_code>` | used in the fixture; proposal for seed data |
| Flow | `flow:<flow_code>` | **proposal only** (see gaps) |

Same function in SQL (`mobius.mobius_uuid5`) and Python (`app.provenance.ids.mobius_uuid5`);
the three process ids above were checked to match.

## Useful query

```sql
SET search_path = mobius, public;
SELECT p.code, x.direction, x.flow_code, x.amount, u.symbol AS unit,
       x.is_reference, x.is_elementary, pr.code AS provider, x.is_cutoff,
       x.cutoff_reason, x.required_boundary_tag
FROM exchange x
JOIN process p ON p.id = x.process_id
JOIN unit u ON u.id = x.unit_id
LEFT JOIN process pr ON pr.id = x.provider_id
JOIN dataset_version d ON d.id = p.dataset_version_id
WHERE d.label = 'fixture-exporter-v0'
ORDER BY p.code, x.direction DESC, x.is_reference DESC;
```

## Gaps for Track 2 to decide (not settled by this fixture)

1. **No flow table.** A flow is only `exchange.flow_code` (text). openLCA needs a Flow entity with a
   flow type and a reference flow property. Derivable today: type from `is_elementary` (product vs
   elementary), flow property from the unit family (`mass`, `energy`, `transport`). A flow table, or a
   naming rule, is still to be agreed.
2. **Elementary-flow mapping.** `co2_fossil_air` must map to the elementary flow used by the
   characterisation method in openLCA (IPCC AR6 GWP100). That mapping does not exist yet.
3. **Exchange ids** follow the convention above in the fixture only; seed loading will use the same
   rule once the loader exists.
