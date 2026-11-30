# ADR 0002: PostgreSQL is the only place data is edited; published versions are immutable

- **Status:** accepted
- **Date:** 2026-11-30
- **Deciders:** Track 1

## Context

Provenance and reproducibility fail silently if a published value can be changed in place, or if edits happen in more than one store.

## Decision

PostgreSQL 15+ is the single source of truth. Method rules are enforced as constraints and triggers, not application code: NOT NULL licence fields, boundary tags, quality fields, a trigger that rejects UPDATE/DELETE on published `dataset_version` rows and their children, and append-only `result` tables. Rejected attempts are logged to `audit_log`.

## Consequences

- Corrections always create a new dataset version; old runs stay reproducible (V5, V9).
- Seeding and fixing data needs migrations or draft versions, never ad-hoc edits.
- Every service that writes data must handle `PUBLISHED_IMMUTABLE` errors.
