# Disclosures (competition rules 4–6)

**AI tools.** AI assistance was used to research, audit sources and draft documentation, and to scaffold this repository. The team re-verifies all figures. The calculation engine is rule-based with no machine learning.

**AI-assisted extraction.** A language model is used only as an extraction assistant (`tools/extraction/`). It proposes a value, unit and page locator from a preserved source. Every proposed value is reviewed by two team members before acceptance. Extraction accuracy: **not yet evaluated** (benchmark due in Phase 2).

**AI-extracted data.** Open India Emission Factors is described by its author as AI-extracted. Every value used is checked against its primary source.

**Software.** openLCA, olca-ipc, olca-schema, PostgreSQL, FastAPI, React, Vite, Docker. See [`../NOTICE`](../NOTICE).

**Track 3 AI assistance (5 December 2026).** Codex assisted with local code changes, document text extraction, source-file inventory, tests and this status report. It did not independently verify extracted research numbers or complete the curator source review required before a record is marked verified. No production vehicle values were added in this session.

**Synthetic data.** The Track 3 API and numerical tests include a clearly labelled synthetic vehicle and synthetic contributions in a disposable test database. These are test fixtures, not production results. Estimated production compositions, when added, must be labelled ESTIMATED.
