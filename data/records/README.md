# Seed records

One YAML file per record, named `<group>/<code>.yaml`. Groups: `energy`, `metals`, `battery`, `vehicle`, `assembly-logistics`, `end-of-life`, `parameters`. Template: [`_template.yaml`](_template.yaml).

A record is promoted to `verification: verified` only when **both** `curated_by` and `reviewed_by` are filled with members from different tracks, each having read the value from the primary source (review ring 1 → 2 → 3 → 4 → 5 → 1).

## Source and licence registries

- [`sources.yaml`](sources.yaml): one entry per preserved document (citation key, publisher, edition, URL, access date, file name, SHA-256, licence code). Records point to it with `source.citation_key`.
- [`licences.yaml`](licences.yaml): one entry per licence code with the five permissions from `docs/data-strategy.md`. A permission left `null` means "not yet decided" and keeps every record using that licence unpublishable (V12).

Download source files directly (browser download button, Ctrl + S, or `curl`); a "Print → Save as PDF" copy is a different file with a different SHA-256 and cannot be re-checked by a reviewer.
