# Track 3 data evidence checked through 6 December 2026
## Supplied 2026 Nexon.ev 45 primary documents

Two OEM files in `D:/MOBIUS/EV` were omitted from the earlier inventory summary. The 40-page `nexon-ev-brochure.pdf` (SHA-256 `5dd25e65c4b66d440be509631c1166ae6197e2b14fcdcafd186e5f205e9fb8d0`, PDF created 9 October 2026) explicitly distinguishes the **45 kWh Nexon.ev 45** from the 30 kWh Medium Range in its technical table on PDF page 38. The 336-page `nexon-ev-new-owners-manual.pdf` (SHA-256 `cd1d11ef2166b2729c1d5c5248affaa229e749f71b86c86ef7419e4145d66994`, PDF created 8 October 2026) gives a 45 kWh LFP battery on PDF page 296 / printed page 288 and 1,585 kg unladen kerb mass and 1,995 kg gross mass on PDF page 298 / printed page 290. These page images were rendered and checked against extracted text by the AI agent; no claim of human independent verification is made.

| Candidate | Value | Source locator | Constraint |
|---|---:|---|---|
| Nominal pack capacity | 45 kWh | Brochure PDF p. 38, 45 column; manual PDF p. 296 | Usable capacity and pack mass unknown |
| Battery chemistry | lithium iron phosphate | Manual PDF p. 296 | Cell and pack composition quantities unknown |
| Unladen kerb mass | 1,585 kg | Manual PDF p. 298 | Persona and accessory applicability unconfirmed |
| Gross vehicle mass | 1,995 kg | Manual PDF p. 298 | Not a material composition |
| Peak motor power and torque | 106 kW; 215 Nm | Brochure PDF p. 38 | Model-level specifications |
| MIDC certified range | 489 km | Brochure PDF p. 38 | Test-cycle range; cannot infer wall electricity use without usable energy basis |
| C75 range | 350–375 km | Brochure PDF p. 38 | Manufacturer internal estimate; protocol unspecified |

The [candidate table](vehicle_evidence_candidates.csv) holds values, units, conversion, page locators, hashes and uncertainty. The [machine-readable draft](vehicle_draft_candidates.yaml) groups supportable specifications by model and explicitly marks composition, efficiency, matched petrol trim and product system `SOURCE_REQUIRED`. The manual identifies a steel monocoque body, but supplies no steel or battery material mass. No material quantities were inferred from kerb mass. The OEM documents' value-storage, transformation and display permissions have not been reviewed; these records remain local research candidates and are not published production inputs.

The supplied `Inputs_To_LCA_supplementary.pdf` (SHA-256 `56b450e1235de4efdceca3110bbe5bac3bce058367871fc28e2d09fab72e6c53`) was checked for vehicle composition. It contains battery manufacturing inputs adapted from Dunn et al. and graphite production inputs, not a complete Nexon.ev 45 pack or vehicle bill of materials. It therefore does not support a 1,585 kg material allocation or a mass-balanced template for this vehicle. The matched petrol brochure and trim specification remain absent from the supplied EV files.

The supplied ITF India LCA Tool v2.0 BETA freight workbook (June 2024; SHA-256 `e8db568f7eb049d93aebc4abea0f86454dc611e8a169d6982d1324f006ad9944`) was inspected at `Instructions!D8:D21`, `TRA_inputs!B3:G25`, and `Vehi_Comp_Sum_SUV!A1:J25`. Its SUV sheet explicitly identifies a **GREET2 2018 SUV** donor and distinguishes conventional ICEV and EV material configurations. For the conventional EV donor, row 6 gives 3,438.5382 lb of vehicle components **without battery, fluids and fuel**; row 17 assigns 0.4626276 of that component mass to the body. Within the body, row 22 assigns 0.686 to steel. These are workbook model inputs, not observed Nexon masses. The excluded battery mass, donor-to-Nexon scaling relationship, exact trim and redistribution to a full 1,585 kg kerb mass are unsupported. The donor is therefore recorded as a candidate template only; no vehicle composition rows or derived emission factors were ingested. Workbook value reuse permissions still require review.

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

The historical ICCT evidence supports a **partial old-model draft** (capacity and modelled use). The newly located OEM files establish 45 kWh model-level specifications, but still do not provide a matched petrol trim, battery mass, complete material composition, part transport or seven-stage inventory. The ingestion pathway therefore remains closed to a full production run. A one-component synthetic aggregate in tests is explicitly a test fixture and never a vehicle composition estimate.

The ICCT paper's SHA-256 is `c09ab087882f193282f786b08cb9aa919749c1d0ddd1b1a625b114dd3fc7af40`; the ITF case study is `dab78a89ca1e00e9e5a2c1d3fb9d1d2691dfa2c8ee04497256ccc468c39a189c`; the ITF manual is `437aaef2b468d5125ee17d70db51379e900b41bddc525b6492316d32c18bf108`; the ICCT refrigerant paper is `799e9861e8a46f20cdddf0661845ddd5e75226418d26b9e9f56f07a52bfb627b`. PDF page numbers are one-based. Licence permission for republishing derived records has not been reviewed; no PDF is copied into the repository.
# 6 December 2026 follow-up

The CEA Version 22 calculation workbook (`Results!F12:AA17`, SHA-256 `f2341efe03d2fce4177a4a7090b8a946a5ac5ae32b41d784882d0226f2eb4860`) was read directly. `Results!C14` and `Results!Q14` identify weighted-average grid factors including renewables and captive generation, with import-exclusive and import-inclusive series respectively. The year headers are row 12 and the unit is tCO2/MWh, numerically identical to kg CO2/kWh. Eighteen nonduplicate edition-specific values were entered as unverified draft processes. Existing V22 inclusive FY2024–25 and FY2025–26 factors were retained. Operating and build margins in rows 15–17 were not treated as grid-use factors.

Saint-Gobain's PARSOL 5 mm EPD (EPD-IES-0023983, SHA-256 `fed4b23287d811c0f30a5ac2ccd879e4c14a1b22208073c49438b6e957b1a224`) states 12.5 kg per m² on PDF p. 6 and A1–A3 climate-change total of 18.5 kg CO2e per m² on PDF p. 15. Division yields 1.48 kg CO2e/kg for body-tinted float glass. It is a building glass input, not finished automotive glazing. The derived draft record is `glass-parsol-5mm-sg` and remains unverified.

The Nexon.ev brochure (SHA-256 `5dd25e65c4b66d440be509631c1166ae6197e2b14fcdcafd186e5f205e9fb8d0`) has a trim-comparison table on PDF p. 38: the 45 and medium-range columns show 45 and 30 kWh battery packs, 489 and 275 km MIDC certified ranges, and different motor ratings. Its p. 39 footnote says real-world range figures are estimates. These are candidate specifications with trim context; no battery mass or full material composition is given there.

The Rathore et al. 2026 Indian NMC811/LFP study's PDF pp. 5–6 says its inventories are modeled from ecoinvent and that some materials are substituted. Table 6 on PDF p. 11 gives model outputs per kg battery with a ReCiPe method. These were inspected as research candidates and held out of loadable data pending ecoinvent-related reuse and model-boundary review.

JSW Steel's S-P-04326 EPD (SHA-256 `6d2d1e77901b8b2a6426e4eff0d6b492a9ee9ed821f84dde6d5dd8a0ae4eeed4`) gives a wire-rod A1–A3 GWP-total of 2.59E+03 kg CO2e per tonne in Table 15, PDF p. 16. Dividing by 1,000 yields 2.59 kg CO2e/kg. PDF p. 4 identifies FY2019–20 primary data and p. 5 identifies wire-rod grades. This historical finished long product is distinct from automotive sheet, and module D recycling credits are excluded. The EPD's stated validity expired 20 October 2026, so the record is an unverified historical draft.

Two other Saint-Gobain PARSOL EPDs were read as distinct thicknesses. The 4 mm EPD S-P-09222 (SHA-256 `b10e35250b0ee9e975df153c31ef06278a4944b89a51bfe842cac3bb12ad558c`) reports 13.6 kg CO2e/m² for A1–A3 on PDF p. 12 and 10 kg/m² on p. 4, giving 1.36 kg CO2e/kg. The 6 mm EPD S-P-09223 revised 2025 (SHA-256 `8c9af760399c420c8ed024e3a2537cc28931ca479a9892b3dc88266d8549a5e8`) reports 20.5 kg CO2e/m² on PDF p. 14 and 15 kg/m² on p. 4, giving 1.366667 kg CO2e/kg after rounding. The 4 mm EPD p. 4 has a stray “to 6 mm” sentence, but the title, functional unit and thickness table identify 4 mm. Both records remain unverified building float glass, with no assumption that they equal finished automotive glazing.
