# ADR 0001: Calculate on an unmodified openLCA engine via olca-ipc

- **Status:** accepted
- **Date:** 2026-11-30
- **Deciders:** Track 2, Track 3

## Context

Results must be reproducible by any reviewer. A custom calculator would need its own verification; openLCA is an established, open LCA engine with a desktop application reviewers already know.

## Decision

All calculations run on an unmodified openLCA engine through its official Python IPC client (`olca-ipc`) with `olca-schema` JSON-LD. Library and engine versions are pinned in a lock file, and a run refuses to start on a mismatch. The openLCA database is rebuilt from each published PostgreSQL dataset version and never edited by hand.

## Consequences

- Any run can be reproduced in openLCA Desktop; V6 checks agreement within 0.1%.
- We depend on the IPC server's stability; mitigated by the Phase 1 gate and [ADR 0003](0003-numpy-fallback.md).
- The exporter must produce deterministic JSON-LD (UUIDv5 IDs) so rebuilds are identical.
