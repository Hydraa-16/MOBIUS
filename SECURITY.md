# Security policy

MOBIUS is a competition prototype and is not deployed publicly.

## Reporting

Please report vulnerabilities privately through GitHub's **Report a vulnerability** (Security → Advisories) on this repository rather than opening a public issue. We aim to respond within 72 hours during the build window.

## Practices

- No secrets in the repository. Use `.env` (git-ignored); `.env.example` holds safe defaults only.
- Preserved source documents are never committed (licensing, see `data/README.md`).
- Published dataset versions are immutable at the database level (ADR 0002).
- Dependencies are monitored by Dependabot.
