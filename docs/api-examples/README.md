# API examples (`/api/v1`)

One JSON example per resource the dashboard consumes. They are generated from the ILLUSTRATIVE data source by `web/src/test/contract.test.ts`, so they always match `web/src/api/types.ts`. Timestamps are pinned and numbers rounded so diffs stay readable.

**The numbers are illustrative.** Only the shapes are the contract.

| File | Endpoint |
|---|---|
| `variants.json` | `GET /api/v1/variants` |
| `parameters.json` | `GET /api/v1/parameters` |
| `coverage.json` | `GET /api/v1/variants/{id}/coverage` |
| `run-create.request.json` | `POST /api/v1/runs` body |
| `run.json` | `GET /api/v1/runs/{id}` |
| `run-result.json` | `GET /api/v1/runs/{id}/results` |
| `comparison.json` | `POST /api/v1/comparisons` |
| `tornado.json` | `POST /api/v1/sensitivity/tornado` |
| `error-source-required.json` | Error envelope, `409 SOURCE_REQUIRED` |

**Track 3:** build the Pydantic response models so these files validate, then turn on `api/tests/test_contract_examples.py::test_examples_validate_against_models`.

**Changing a shape:** edit `web/src/api/types.ts`, run `cd web && npx vitest run -u`, and review the diff with Track 3 and Track 4 (docs/api-contract.md).
