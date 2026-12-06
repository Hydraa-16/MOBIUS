"""Extract the GREET2 2018 generic SUV donor privately; do not commit its output."""

import hashlib
import json
from pathlib import Path

import openpyxl

EXPECTED_SHA256 = "e8db568f7eb049d93aebc4abea0f86454dc611e8a169d6982d1324f006ad9944"
LB_TO_KG = 0.45359237
COMPONENTS = {
    "powertrain": (10, 35, 54),
    "transmission": (11, 56, 65),
    "chassis": (12, 67, 77),
    "traction_motor": (13, 79, 83),
    "generator": (14, 85, 88),
    "electronic_controller": (15, 90, 95),
    "fuel_cell_auxiliary": (16, 97, 107),
    "body": (17, 22, 33),
}


def extract(workbook: Path, output: Path) -> None:
    actual_hash = hashlib.sha256(workbook.read_bytes()).hexdigest()
    if actual_hash != EXPECTED_SHA256:
        raise ValueError("ITF donor workbook hash changed")
    book = openpyxl.load_workbook(workbook, read_only=True, data_only=True)
    sheet = book["Vehi_Comp_Sum_SUV"]
    assert "GREET2 2018 SUV" in str(sheet["G1"].value)
    variants = {}
    for label, mass_col, col in (
        ("generic_ice_conventional", "A", "B"),
        ("generic_ev_conventional", "G", "H"),
    ):
        component_weight_lb = float(sheet[f"{mass_col}6"].value)
        components = []
        for name, (component_row, first, last) in COMPONENTS.items():
            share = float(sheet[f"{col}{component_row}"].value or 0)
            if share == 0:
                continue
            materials = []
            for row in range(first, last + 1):
                fraction = sheet[f"{col}{row}"].value
                if not isinstance(fraction, (int, float)) or fraction <= 0:
                    continue
                materials.append(
                    {
                        "material": sheet[f"A{row}"].value,
                        "fraction_of_component": fraction,
                        "fraction_cell": f"{col}{row}",
                        "mass_kg": component_weight_lb * share * fraction * LB_TO_KG,
                    }
                )
            components.append(
                {
                    "component": name,
                    "fraction_of_battery_fluids_fuel_excluded_vehicle": share,
                    "fraction_cell": f"{col}{component_row}",
                    "mass_kg": component_weight_lb * share * LB_TO_KG,
                    "material_fraction_sum": sum(
                        m["fraction_of_component"] for m in materials
                    ),
                    "materials": materials,
                }
            )
        variants[label] = {
            "source_mass_column": mass_col,
            "source_composition_column": col,
            "component_weight_lb": component_weight_lb,
            "component_weight_kg": component_weight_lb * LB_TO_KG,
            "component_fraction_sum": sum(
                c["fraction_of_battery_fluids_fuel_excluded_vehicle"]
                for c in components
            ),
            "components": components,
        }
    artifact = {
        "source_file": workbook.name,
        "sha256": EXPECTED_SHA256,
        "sheet": "Vehi_Comp_Sum_SUV",
        "source_model": "GREET2 2018 generic SUV in ITF India freight tool v2.0 BETA",
        "mass_basis": "Vehicle components without battery, fluids and fuel",
        "lb_to_kg": LB_TO_KG,
        "exclusions": ["battery", "fluids", "fuel"],
        "applicability": "generic donor only; no Nexon scaling or production eligibility",
        "licence": "value reuse unresolved; private candidate extraction",
        "variants": variants,
    }
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(json.dumps(artifact, indent=2), encoding="utf-8")
    print(output)
    for label, variant in variants.items():
        print(
            label,
            "components",
            len(variant["components"]),
            "mass_balance",
            variant["component_fraction_sum"],
        )


if __name__ == "__main__":
    import sys

    extract(Path(sys.argv[1]), Path(sys.argv[2]))
