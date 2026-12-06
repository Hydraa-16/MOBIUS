# Research inventory screening completion — 2026-12-06

All 195 inventory entries have a recorded inspection or screening outcome in `source_inventory.csv`. This count includes archive wrappers and duplicate files; it does **not** mean every numerical value in every source was transcribed or independently verified. The field `numerical_values_independently_checked` distinguishes reviewed values from screening only.

## Final continuation batch

| Group | Entries | Review performed | Result |
| --- | ---: | --- | --- |
| Saint-Gobain archive glass EPDs | 46 | Each opening page/product checked; construction flat-glass PCR sampled | No automotive glazing equivalence or Nexon glazing mass established. No factor loaded. |
| India context and method PDFs | 25 | Opening pages, titles and relevant keyword sections checked | Sector, policy, ownership cost, grid, ELV or secondary LCA context; no new compatible measured Nexon process inventory. |
| Criteria-pollutant workbooks and code | 14 | Workbook sheets/headers and archive member names checked | NOx, CO, PM and related g/km factors do not answer the required CO2e lifecycle boundary. |
| Battery study scenario workbooks | 9 | Each workbook opened; sheets inspected | `Calculation setup`, `Inventory` and `Impacts` sheets expose no readable numeric cells through `openpyxl`. No values imported. |
| Grid generation CSVs | 4 | Headers and sample rows checked | Plant or state time series, not a directly usable vehicle process factor; loaded CEA historical factors remain the grid source. |
| Archive wrappers | 7 | Member lists checked | Constituents inventoried separately. |
| Project DOCX files | 2 | Opening document text extracted | Team methodology and bibliography, not independent process inventories. |
| Ministry of Mines annual report | 1 | Cover rendered and visually checked | Image-only 324-page report; numerical pages were not OCR-reviewed. Sector report, not a battery or vehicle process inventory. |

The previous continuation batch separately screened eight mobility and energy PDFs. The Peshin supporting information reports a modeled LFP battery result and vehicle assembly assumption drawn from earlier sources; neither is a measured Nexon input. The Verma policy/market paper occurs twice with identical SHA-256 `4666227a1d93962eec96f1cc3b98cb0a9569c9b3bae379dbee5859322c990168`.

## Remaining scientific gaps

The inventory has no unclassified entry left. The nine null placeholders remain open, and no current matched Nexon petrol/EV composition or LFP pack manufacturing inventory has been established. The next evidence need is external primary data or a licence-cleared donor with the correct technology and boundary. The image-only Mines report may warrant OCR if mineral-sector context becomes necessary; it is not a known missing Nexon input.
