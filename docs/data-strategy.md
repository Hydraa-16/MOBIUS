# Data strategy and licensing

The first reviewed dataset, **`seed-v0.1`**, targets about 30 core process and factor records plus 10–15 parameters. Each has a preserved source, a confirmed unit and boundary, a redistribution-compatible licence and its six quality fields. Coverage is measured by records reviewed and used, not by sources listed.

## Seed targets and curators

| Group | Records | Expected labels | Curator (track) |
|---|---|---|---|
| Energy: grid, petrol, diesel, CNG, gas; T&D; E20 specs | 6–8 | VERIFIED, DERIVED | Susnata (1) |
| Metals by route; battery pack production | 5–6 + 2–3 | PEER_REVIEWED, INDUSTRY, PROXY | Adnan (2) |
| Vehicle specs & BOM; polymers, rubber, glass, copper, electronics; AC refrigerant | 5–6 | PROXY, ADAPTED, VERIFIED | Udarsh (3) |
| Assembly energy; logistics; maintenance | 4–6 | ESTIMATED, VERIFIED | Anas (4) |
| End of life; statutory rules | 3–4 | ESTIMATED | Siddharth (5) |
| Taxonomy and category profiles | reference rows | Codes VERIFIED | Susnata (1) |
| Parameters (lifetime, efficiency, losses) | 10–15 | Source or assumption | Shared, 2–3 per track |

## Priority sources

| Source | Feeds | Planned label |
|---|---|---|
| CEA CO2 Baseline Database (V20.0–V22.0) | Grid electricity (all-India) | VERIFIED after primary read |
| Open India Emission Factors (CC0) | Fuels, road freight, rail, combustion | Reviewed one by one (AI-extracted by its author) |
| IPCC 2006 Guidelines and EFDB | Fuel carbon content, calorific values | DERIVED |
| Ministry of Steel, CPI, Sharma et al., IAI, LSE | Metals by route | PEER_REVIEWED or INDUSTRY |
| Kim et al. 2016; Abhiraman et al. 2025 | Battery pack production | PROXY or PEER_REVIEWED |
| GREET (Argonne) | Composition templates | PROXY or ESTIMATED |
| ICCT India studies | Segment parameters, duty cycles | INDUSTRY |
| CMVR / AIS-053; VAHAN | Taxonomy codes; segment priority | VERIFIED for definitions |
| CEA Growth Book, General Review | T&D losses, generation trajectory | VERIFIED after primary read |
| PPAC; BIS | Petrol density, fuel specs, E20 standard | VERIFIED after primary read |
| MoEFCC | BWM Rules 2022; ELV Rules 2025 | Stored as rules, not yields |
| NITI Aayog; Ministry of Steel | Aluminium, battery circular economy; steel roadmap | VERIFIED after primary read |
| ITF tool; IIT Kanpur LCA/TCO | Scenario comparison; battery replacement | INDUSTRY or PEER_REVIEWED |
| Manufacturer specs; instrumented tests | Variants, capacity, mass, efficiency | VERIFIED once confirmed |

## Source selection and conflict resolution

Base-case priority:

1. Indian government or regulator data matching the year and boundary
2. Peer-reviewed India studies
3. Indian industry or analyst reports
4. International values with a documented adaptation (ADAPTED)
5. Unmodified proxies (PROXY)

Tie-breakers, in order: closer reference year → matching boundary and technology → larger sample.

**Rejected values are kept.** They stay linked to the exchange as `rejected_alternative` in `exchange_source`, with the reason. A rejected value is used as a sensitivity bound only if it is methodologically comparable (same unit, compatible boundary, same gas basis and GWP set). A documented conversion makes it DERIVED or ADAPTED; otherwise it stays on record but is not used as a bound.

## Updates and version control

- **Rechecking:** each source is rechecked on every new release (CEA updates annually).
- **Versioning:** a changed factor never overwrites a published value; it enters a new dataset version.
- **Change log and impact:** each version carries a change log and the list of affected scenarios. Earlier runs stay reproducible from snapshots.
- **Review before publication:** nothing is published automatically.
- **Corrections:** values later found wrong go through the [corrections register](corrections-register.md).

## Licensing and redistribution

Every source has a licence record; check V12 confirms none is used without one.

| Field | Column | Records |
|---|---|---|
| Original licence | `original_licence` | Licence or terms of publication |
| Store values | `may_store_values` | Values may be stored in the database |
| Transform values | `may_transform_values` | Values may be converted, derived or adapted |
| Redistribute values | `may_redistribute_values` | Derived datasets may be redistributed |
| Redistribute documents | `may_redistribute_documents` | The original document may be shared |
| Attribution | `attribution` | Required attribution text |
| Review date | `reviewed_on` | When the licence position was last reviewed |

- **Values and documents are separate permissions.** Permission to redistribute values does not grant permission to redistribute the document.
- Preserved original documents stay private to curators (`data/sources/` is git-ignored) unless their own licence permits sharing.
- **Citation is not permission.** Only the licence record establishes permissions.

## Data-collection pipeline

1. Identify source → 2. Preserve document (hash it) → 3. Extract (manual or AI-proposed value, unit, locator) → 4. Record licence and quality fields → 5. Two-person review → 6. Publish in a dataset version.

A new dataset becomes usable only after steps 5 and 6.
