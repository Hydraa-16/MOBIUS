"""Reproduce historical CEA V22 weighted-grid draft records from the private workbook."""

import hashlib
from pathlib import Path

import openpyxl
import yaml

EXPECTED_SHA256 = "f2341efe03d2fce4177a4a7090b8a946a5ac5ae32b41d784882d0226f2eb4860"
OUTPUT = Path(__file__).resolve().parents[1] / "data/records/energy"


def extract(workbook: Path) -> None:
    if hashlib.sha256(workbook.read_bytes()).hexdigest() != EXPECTED_SHA256:
        raise ValueError("CEA workbook hash differs from the curated source")
    sheet = openpyxl.load_workbook(workbook, read_only=True, data_only=True)["Results"]
    assert (
        sheet["C14"].value == "Weighted Average Grid Emission Rate (Incl. RES,Captive)"
    )
    assert "Incl. RES,Captive" in sheet["Q14"].value
    for year in range(2016, 2026):
        for basis, first_col in (("excl_imports", 6), ("incl_imports", 18)):
            if basis == "incl_imports" and year in (2024, 2025):
                # Existing V22 source records cover these same values and years.
                continue
            col = openpyxl.utils.get_column_letter(first_col + year - 2016)
            year_cell = f"{col}12"
            value_cell = f"{col}14"
            period = sheet[year_cell].value
            assert period == f"{year}-{str(year + 1)[-2:]}"
            value = sheet[value_cell].value
            assert isinstance(value, (int, float)) and 0 < value < 2
            code = f"grid-cea-v22-fy{period}-{basis.replace('_', '-')}"
            record = {
                "code": code,
                "name": f"Electricity, all-India weighted average incl. RES and captive, {basis.replace('_', ' ')}, FY {period}",
                "group": "energy",
                "stage": "use",
                "value": round(value, 6),
                "unit": "kg CO2/kWh",
                "boundary": "combustion_only",
                "gas_basis": "co2",
                "gwp_set": None,
                "geography": "IN",
                "reference_year": None,
                "reference_period": f"FY{period}",
                "import_basis": basis,
                "source": {
                    "citation_key": "cea-co2-v22-workbook",
                    "locator": f"Results!{value_cell}; year Results!{year_cell}; row 14 weighted average incl. RES and captive; unit Results!C12/Q12 tCO2/MWh",
                    "document_sha256": EXPECTED_SHA256,
                    "licence": "GOI-PUBLICATION",
                },
                "quality": {
                    "source_type": "government",
                    "verification": "unverified",
                    "origin": "india",
                    "origin_geography": "IN",
                    "origin_year": year,
                    "transformation": "none",
                    "transformation_note": "Unit relabel: 1 tCO2/MWh = 1 kg CO2/kWh; rounded to six decimals.",
                    "estimation_basis": "measured",
                    "estimation_method": None,
                    "publication_status": "draft",
                },
                "range": {"low": None, "high": None, "distribution": None},
                "alternatives": [],
                "curated_by": "Track 3 AI-assisted extraction",
                "reviewed_by": None,
                "reviewed_at": None,
                "notes": "Historical CEA workbook factor. Excludes upstream and transmission/distribution losses. Human verification pending.",
            }
            (OUTPUT / f"{code}.yaml").write_text(
                yaml.safe_dump(record, sort_keys=False), encoding="utf-8"
            )


if __name__ == "__main__":
    import sys

    extract(Path(sys.argv[1]))
