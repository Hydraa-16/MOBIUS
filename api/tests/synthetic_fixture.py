"""Disposable, explicitly synthetic petrol/BEV product-system fixture."""

from uuid import UUID

from sqlalchemy import Connection, text

from app.provenance.ids import mobius_uuid5
from app.vehicle_ingest import Composition, Quality, Specification, VariantDraft, ingest_variant

QUALITY = Quality(
    source_type="team",
    verification="unverified",
    origin="india",
    transformation="none",
    estimation_basis="estimated",
    publication_status="draft",
)
PROXY_QUALITY = Quality(
    source_type="team",
    verification="unverified",
    origin="foreign_or_generic",
    transformation="adapted",
    estimation_basis="estimated",
    publication_status="draft",
)

PARAMETERS = {
    "grid_ef": (0.3, 0.2, 0.5, "kg CO2/kWh"),
    "eta_batt": (5.0, 4.0, 6.0, "km/kWh"),
    "eta_chg": (0.8, 0.7, 0.9, "fraction"),
    "lambda_td": (0.1, 0.05, 0.2, "fraction"),
    "battery_ef": (80.0, 60.0, 100.0, "kg CO2e/kWh"),
    "fe_test": (20.0, 15.0, 25.0, "km/L"),
    "k_rw": (0.8, 0.7, 0.9, "ratio"),
    "ef_fuel": (70.0, 65.0, 75.0, "kg CO2/GJ"),
    "ncv": (40.0, 38.0, 42.0, "MJ/kg"),
    "density": (0.75, 0.72, 0.78, "kg/L"),
    "grid_decline_rate": (0.05, 0.02, 0.08, "fraction/year"),
    "lifetime_km": (100000.0, 50000.0, 150000.0, "km"),
}


def seed_synthetic(db: Connection, label: str) -> tuple[UUID, UUID, UUID]:
    dataset_id = mobius_uuid5(f"synthetic-dataset:{label}")
    licence_id = mobius_uuid5(f"synthetic-licence:{label}")
    source_id = mobius_uuid5(f"synthetic-source:{label}")
    process_id = mobius_uuid5(f"synthetic-process:{label}")
    db.execute(
        text("""
        INSERT INTO mobius.dataset_version (id, label, is_synthetic, change_log)
        VALUES (:id, :label, true, 'Synthetic integration fixture; never publish')
        ON CONFLICT (id) DO NOTHING
    """),
        {"id": dataset_id, "label": label},
    )
    db.execute(
        text("""
        INSERT INTO mobius.licence
          (id, code, original_licence, may_store_values, may_transform_values,
           may_redistribute_values, may_redistribute_documents, attribution, reviewed_on)
        VALUES (:id, :code, 'Synthetic test data', true, true, true, true,
                'MOBIUS test fixture', current_date)
        ON CONFLICT (id) DO NOTHING
    """),
        {"id": licence_id, "code": f"SYNTHETIC-{label}"},
    )
    db.execute(
        text("""
        INSERT INTO mobius.source
          (id, citation_key, title, publisher, source_type, licence_id)
        VALUES (:id, :key, 'Synthetic seven-stage fixture',
                'MOBIUS tests', 'team', :licence)
        ON CONFLICT (id) DO NOTHING
    """),
        {"id": source_id, "key": f"synthetic-{label}", "licence": licence_id},
    )
    db.execute(
        text("""
        INSERT INTO mobius.process
          (id, dataset_version_id, code, name, stage, boundary, gas_basis, gwp_set,
           geography, source_type, origin, estimation_basis, estimation_method)
        VALUES (:id, :version, 'synthetic-aggregate-material',
                'Synthetic aggregate material', 'materials', 'cradle_to_gate',
                'co2e', 'synthetic-gwp100', 'IN', 'team', 'india',
                'estimated', 'Synthetic integration fixture')
        ON CONFLICT (id) DO NOTHING
    """),
        {"id": process_id, "version": dataset_id},
    )
    for powertrain, required in {
        "BEV": ["grid_ef", "eta_batt", "eta_chg", "lambda_td", "battery_ef"],
        "ICE_PETROL": ["fe_test", "k_rw", "ef_fuel", "ncv", "density"],
    }.items():
        db.execute(
            text("""
            INSERT INTO mobius.category_profile
              (subcategory_code, powertrain_code, required_parameters)
            VALUES ('CAR_COMPACT_SUV', :powertrain, :required)
            ON CONFLICT DO NOTHING
        """),
            {"powertrain": powertrain, "required": required},
        )
    for code, (base, low, high, unit) in PARAMETERS.items():
        db.execute(
            text("""
            INSERT INTO mobius.parameter
              (dataset_version_id, code, description, unit_symbol,
               base_value, low_value, high_value, source_id, locator, assumption_note)
            VALUES (:version, :code, :description, :unit, :base, :low, :high,
                    :source, 'synthetic fixture', 'Synthetic test value')
            ON CONFLICT (dataset_version_id, code) DO NOTHING
        """),
            {
                "version": dataset_id,
                "code": code,
                "description": f"Synthetic {code}",
                "unit": unit,
                "base": base,
                "low": low,
                "high": high,
                "source": source_id,
            },
        )

    def specs(values: dict[str, float]) -> list[Specification]:
        return [
            Specification(
                code=code,
                value=value,
                unit="kg CO2e" if code.endswith("kg_co2e") else "fixture unit",
                source_id=source_id,
                locator=f"synthetic fixture:{code}",
                quality=PROXY_QUALITY if code == "materials_kg_co2e" else QUALITY,
            )
            for code, value in values.items()
        ]

    def draft(powertrain: str, kerb: float, values: dict[str, float]) -> VariantDraft:
        return VariantDraft(
            dataset_version=label,
            synthetic=True,
            subcategory_code="CAR_COMPACT_SUV",
            powertrain_code=powertrain,
            make="Synthetic",
            model="Reference compact SUV",
            variant=powertrain,
            model_year=2026,
            kerb_weight_kg=kerb,
            specifications=specs(values),
            composition=[
                Composition(
                    component="synthetic aggregate",
                    material_process_id=process_id,
                    mass_kg=kerb,
                    mass_low_kg=kerb,
                    mass_high_kg=kerb,
                    basis="estimated",
                    origin="india",
                    method_note="Controlled synthetic mass balance, no real vehicle claim",
                )
            ],
            engine="numpy-fallback",
            engine_version="synthetic-matrix-v1",
            model_ref="synthetic-seven-stage-v1",
            boundary="combustion_only",
            characterisation="synthetic-gwp100",
        )

    bev = ingest_variant(
        db,
        draft(
            "BEV",
            1500,
            {
                "materials_kg_co2e": 2000,
                "components_kg_co2e": 500,
                "assembly_kg_co2e": 300,
                "distribution_kg_co2e": 100,
                "eol_kg_co2e": 200,
                "eol_credit_kg_co2e": -300,
                "maintenance_kg_per_km": 0.005,
                "battery_kwh": 30,
            },
        ),
    )
    petrol = ingest_variant(
        db,
        draft(
            "ICE_PETROL",
            1300,
            {
                "materials_kg_co2e": 2500,
                "components_kg_co2e": 900,
                "assembly_kg_co2e": 400,
                "distribution_kg_co2e": 100,
                "eol_kg_co2e": 200,
                "eol_credit_kg_co2e": -200,
                "maintenance_kg_per_km": 0.007,
            },
        ),
    )
    return dataset_id, bev, petrol
