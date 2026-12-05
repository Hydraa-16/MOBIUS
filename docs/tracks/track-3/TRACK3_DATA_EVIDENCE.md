# Track 3 data evidence checked on 5 December 2026

## CEA V22.0 all-India grid factor

The supplied `drive-download-20261201T200635Z-1-001.zip` contains `References/2._User_Guide_–_Version_22.0.pdf`. Its SHA-256 is `723331b2add30754b8794d57dc05126218b3489f9f87ce3e570d5659bdc9d3b0`, matching the hash cited by the existing Track 1 grid records. Cover: Central Electricity Authority, *CO2 Baseline Database for the Indian Power Sector, User Guide*, Version 22.0, August 2026. Appendix C, Table B, printed page 28 / PDF page 33, was checked in the rendered page image as well as extracted text.

| Fiscal year | Table B weighted average incl. RES and cross-border transfers | Equivalent kg CO₂/kWh | Existing record |
|---|---:|---:|---|
| FY 2023–24 | 0.727 tCO₂/MWh | 0.727 | `grid-cea-v20-fy2023-24` uses V20 for the same year; compare version before equating |
| FY 2024–25 | 0.710 tCO₂/MWh | 0.710 | `grid-cea-v22-fy2024-25` matches |
| FY 2025–26 | 0.675 tCO₂/MWh | 0.675 | `grid-cea-v22-fy2025-26` matches |

The numerical unit conversion is exact because 1 tonne/MWh equals 1 kg/kWh. Table A is **excluding** cross-border transfers and gives 0.678 for FY 2025–26; it is a different import basis. The CEA factor is generation-side CO₂ and does not itself include charging or transmission and distribution losses. Table B footnote assigns imports from other countries zero emissions in its adjustment. These boundaries must stay visible in any use-phase result.

This check confirms selected published grid values and their table locator. It does not verify every value in the CEA guide, validate a grid trajectory, or establish a complete vehicle LCA. No new production parameter row was inserted.

## Reopened vehicle and methods sources

The following values were extracted from the supplied PDFs on 5 December 2026. Table pages were also rendered and visually checked. These are **candidate draft evidence**, not human verification or published MOBIUS inputs. The machine-readable records, including unit conversions, SHA-256, boundary and quality decisions, are in [vehicle_evidence_candidates.csv](vehicle_evidence_candidates.csv).

| Source and locator | Supported finding | Applicability and decision |
|---|---|---|
| ICCT, *Global comparison of the life-cycle greenhouse gas emissions of passenger cars* (2021), printed p. 11 / PDF p. 16, Table 2.4 footnote | Manufacturer-declared Tata Nexon BEV usable battery capacity **30.2 kWh**; study's estimated total pack capacity **32.3 kWh** | Historical 2021 representative Nexon, not a current Nexon.ev trim. Source located and value supported for the historical model. Do not substitute for a 2026 vehicle. |
| Same ICCT paper, printed p. 71 / PDF p. 76, Table A.8 and paragraph | MIDC range **312 km**; estimated real-world wall electricity use **15.9 kWh/100 km** after an assumed 30% range reduction and 15% charging loss | The 15.9 figure is a model estimate, not a measured Nexon efficiency. Do not apply an additional charging loss to it. |
| Same ICCT paper, printed p. 71 / PDF p. 76, Table A.8 | Average FY 2019–20 SUV petrol consumption **8.2 L/100 km** | Segment average, not a Nexon petrol specification; variant mismatch. |
| ITF, *Life-Cycle Assessment of Passenger Transport: An Indian Case Study*, printed p. 19 / PDF p. 19, car row | Private car model: **40 kWh** EV battery, **15 km/L** petrol efficiency, **0.14 kWh/km** EV use, **15 years** and **12,100 km/year** | Generic scenario inputs. They cannot establish either Nexon variant. |
| ICCT, *Integrating Refrigerants with Low Global Warming Potential into India’s Light Vehicle Fuel Efficiency Standards* (2022), printed p. 6 / PDF p. 11, Table 2 | R134a one-point compact-car direct-expansion reference charge **480 g** | Compact segment model, not a Nexon charge measurement or refrigerant identification. Do not ingest as a Nexon specification. |
| Same ICCT refrigerant paper, printed p. 7–8 / PDF p. 12–13 | Reports observed R134a operational losses of **7–30%** of charge annually and uses model assumptions for service and end-of-life releases | Methodology context only; vehicle design, refrigerant type, charge and actual leakage remain unknown. |
| ITF, *User Manual: ITF Transport Life-Cycle Assessment Tool for India v1.0* (2023), printed p. 21–22 / PDF p. 20–21 | Vehicle material fractions exclude the battery and must sum to 100%; BEV vehicle mass also excludes battery in that tool | Boundary warning: its mass/composition inputs cannot be mixed directly with full-kerb-mass records without reconciling battery mass. |

The supplied EV directory and both research archives contain no file named as an OEM Nexon manual or brochure. The historical ICCT evidence supports a **partial old-model draft** (capacity and modelled use), but does not provide a matched petrol trim, kerb masses, battery mass/chemistry, complete material composition, part transport, or seven-stage inventory. The ingestion pathway therefore remains closed to a full production run. A one-component synthetic aggregate in tests is explicitly a test fixture and never a vehicle composition estimate.

The ICCT paper's SHA-256 is `c09ab087882f193282f786b08cb9aa919749c1d0ddd1b1a625b114dd3fc7af40`; the ITF case study is `dab78a89ca1e00e9e5a2c1d3fb9d1d2691dfa2c8ee04497256ccc468c39a189c`; the ITF manual is `437aaef2b468d5125ee17d70db51379e900b41bddc525b6492316d32c18bf108`; the ICCT refrigerant paper is `799e9861e8a46f20cdddf0661845ddd5e75226418d26b9e9f56f07a52bfb627b`. PDF page numbers are one-based. Licence permission for republishing derived records has not been reviewed; no PDF is copied into the repository.
