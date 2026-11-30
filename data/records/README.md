# Seed records

One YAML file per record, named `<group>/<code>.yaml`. Groups: `energy`, `metals`, `battery`, `vehicle`, `assembly-logistics`, `end-of-life`, `parameters`. Template: [`_template.yaml`](_template.yaml).

A record is promoted to `verification: verified` only when **both** `curated_by` and `reviewed_by` are filled with members from different tracks, each having read the value from the primary source (review ring 1 → 2 → 3 → 4 → 5 → 1).
