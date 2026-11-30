## What and why

<!-- One or two sentences. Link the issue: Closes #… -->

**Track:** <!-- 1 · 2 · 3 · 4 · 5 -->  **Phase / gate:** <!-- 1–5 -->

## Checklist

- [ ] CI green (lint, types, tests)
- [ ] Reviewer is from a different track
- [ ] Tests added or updated; acceptance checks marked `@pytest.mark.check("Vnn")`
- [ ] API contract change? `docs/api-contract.md`, Pydantic models and `web/src/api/types.ts` updated together (Track 3 + 4 approval)
- [ ] Schema change? New numbered migration; no edits to merged migrations
- [ ] Data change? Licence record, locator, unit, boundary and six quality fields present; no source documents committed
- [ ] Docs updated where behaviour changed
- [ ] Within scope (no Tier C calculations before V1–V18 pass)
