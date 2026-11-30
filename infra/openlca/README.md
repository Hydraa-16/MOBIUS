# openLCA engine

Owner: Track 2. Phase 1 exit gate: a toy product system calculates through IPC (2 Dec, 11:00 PM).

Two ways to run the IPC server:

1. **openLCA Desktop (simplest for development).** Open openLCA 2.x, open the database the exporter built, then start the IPC server from the developer tools on port 8080. The API reaches it at `http://host.docker.internal:8080` (default in `.env.example`).
2. **Container (`docker compose --profile engine up`).** Build an image from GreenDelta's headless server and tag it `mobius/openlca-ipc:local` (or set `OPENLCA_IMAGE`). Then set `MOBIUS_OPENLCA_URL=http://openlca:8080`.

Whichever you use, record the exact openLCA, `olca-ipc` and `olca-schema` versions in [`api/engine.lock.toml`](../../api/engine.lock.toml). A run refuses to start on a mismatch (ADR 0001).

If IPC is unstable by the gate, switch to `MOBIUS_ENGINE=numpy` (ADR 0003). Every result is labelled with its engine.
