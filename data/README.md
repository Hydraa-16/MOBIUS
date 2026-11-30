# data/

| Folder | Contents | In git? |
|---|---|---|
| `sources/` | Preserved original source documents (PDFs, spreadsheets). Private to curators unless their own licence permits sharing. | **No** (git-ignored) |
| `records/` | Seed records in YAML, one file per record, reviewed through PRs before loading into PostgreSQL | Yes |
| `cache/` | Verified LIVE run snapshots replayed in CACHED mode | Yes (JSON only) |

Never commit a source document. Commit its SHA-256 in the record instead.
