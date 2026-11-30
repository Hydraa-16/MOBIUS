# Corrections register

When a source turns out to be wrong, the error is logged here and in the `correction` table with its evidence. The corrected value enters a **new** dataset version, because published versions never change. Every run that used the old value is listed as affected and can be re-run on the new version; the original run stays reproducible from its snapshot, so old and corrected results can be shown side by side.

| ID | Found | Item | Problem | Resolution | Affected runs | Status |
|---|---|---|---|---|---|---|
| C-001 | Round 1 audit | Grid factor 0.727 kg CO2/kWh | FY 2023-24 value incl. imports (0.729 excl.), first published in CEA V20.0, quoted as if current. V22.0 gives 0.675 for FY 2025-26 | Store grid factors by CEA version, fiscal year and import basis; never hard-code | none (pre-build) | Resolved in design |
| C-002 | Round 1 audit | CH4 and N2O factors | Mixed AR5 and AR6 GWP bases | Pin one GWP basis per run; reject mixed inputs | none (pre-build) | Resolved in design |
| C-003 | Round 1 audit | Battery production figure | Quoted in g/kWh, about 200× too small against the literature | Held back until re-read from the primary source | none (pre-build) | Open |

## How to add an entry

1. Open an issue with the **Data correction** template.
2. Record evidence (source, page, the wrong value, the right value).
3. Add a row here and a `correction` row in the next draft dataset version.
4. After publication, list the affected runs (query `calc_run` by dataset version and the process ID).
