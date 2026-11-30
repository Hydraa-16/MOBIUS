# db/

Owner: Track 1 (Data Core & Provenance). Design: [docs/data-model.md](../docs/data-model.md), [ADR 0002](../docs/adr/0002-postgres-source-of-truth.md).

| Path | Contents |
|---|---|
| `migrations/NNNN_*.sql` | Schema changes, applied in order by `make migrate`. Never edit a merged migration; add a new one. |
| `seeds/NNNN_*.sql` | Reference rows (taxonomy). Idempotent (`ON CONFLICT DO NOTHING`). |

Everything lives in the `mobius` schema. All functions pin `search_path = mobius, public`.

```bash
make migrate seed     # against the compose postgres
make db-reset         # drop schema mobius and rebuild
```

Key guarantees enforced here: published `dataset_version` rows and their children cannot change (V5); no PLACEHOLDER can be published; every source has a licence (V12); variants only on valid leaf pairs (V13); runs' snapshot fields are write-once and results are append-only (V9, V18).
