# Changelog

All notable changes are recorded here. Dataset versions keep their own change logs in `dataset_version.change_log`.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added
- Repository scaffold: docs, ADRs 0001–0003, team charter and 16-day roadmap.
- PostgreSQL baseline schema (`db/migrations/0001_init.sql`) with immutability triggers, append-only results, UUIDv5 IDs and validation views; taxonomy seed.
- FastAPI service with `/health` and taxonomy endpoints, snapshot hashing, reference use-phase and breakeven equations, NumPy fallback solver.
- React + TypeScript dashboard shell with LIVE | CACHED banner and segment × powertrain picker.
- V1–V18 acceptance suite skeleton (V5 implemented).
- Docker Compose stack, Makefile, CI workflow, issue and PR templates.
- UI/UX blueprint and brand assets (`docs/design/`).
- Dashboard: design system; Assess, Results, Compare, Database, Methodology; charts with table views; LIVE / CACHED / ILLUSTRATIVE data modes; example loader; component gallery; API contract examples (`docs/api-examples/`); Vitest and Playwright suites.
