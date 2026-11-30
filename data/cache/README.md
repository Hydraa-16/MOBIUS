# data/cache: verified run snapshots for CACHED mode

Owners: Track 4 (format, dashboard) and Track 5 (capture, offline packaging). Phase 4 task: capture **verified LIVE** runs here so the dashboard can replay them with networking disabled.

The web app serves this folder at `/cache/` (dev server and `dist/cache/` on build). The dashboard switches to CACHED automatically when the API is unreachable and shows the `CACHED` banner. CACHED mode never calculates (ADR 0003).

**Only runs that passed V1–V18 go here. Never put ILLUSTRATIVE output in this folder.**

```
data/cache/
  index.json                 # CacheIndex (web/src/data/source.ts)
  runs/<run_id>.json         # RunResult
  comparisons/<a>__<b>.json  # Comparison
  tornado/<a>__<b>.json      # Tornado
```

`index.json` holds `generated_at`, `dataset_version`, the taxonomy (`segments`, `powertrains`, `pairs`), `variants`, `parameters`, `runs` (Run records) and `comparisons` (`run_ids`, `file`, `tornado_file`). The shapes are the `/api/v1` contract types, so a capture script can save API responses unchanged.
