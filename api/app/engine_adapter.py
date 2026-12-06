"""Track 3 calculation boundary. Production remains fail-closed until Track 2 supplies a model."""

from dataclasses import dataclass
from typing import Any, Protocol

import numpy as np

from app.calc.use_phase import (
    even_distance,
    tailpipe_factor_kg_per_l,
    use_phase_ev,
    use_phase_ice,
)
from app.engine.base import STAGES, EngineResult
from app.engine.numpy_solver import MatrixModel, NumpyEngine
from app.provenance.snapshot import snapshot_hash

SYNTHETIC_MODEL_SHA256 = snapshot_hash(
    {
        "technology": "identity_7",
        "characterisation": "ones_7",
        "process_ids": [f"synthetic:{stage}" for stage in STAGES],
    }
)


class CalculationError(Exception):
    def __init__(self, code: str, message: str) -> None:
        super().__init__(message)
        self.code = code
        self.message = message


@dataclass(frozen=True)
class Calculated:
    engine_result: EngineResult
    fixed_kg_co2e: float
    per_km_kg_co2e: float
    inputs: list[dict[str, Any]]
    annual_use_kg_co2e: list[float]


@dataclass(frozen=True)
class EngineReadiness:
    transport_reachable: bool
    adapter_available: bool
    version_compatible: bool
    product_system_available: bool
    production_executable: bool
    synthetic_executable: bool


class CalculationAdapter(Protocol):
    @property
    def kind(self) -> str: ...

    @property
    def version(self) -> str: ...

    @property
    def synthetic(self) -> bool: ...

    def calculate(self, snapshot: dict[str, Any]) -> Calculated: ...

    def readiness(self) -> EngineReadiness: ...


@dataclass(frozen=True)
class ProductionAdapter:
    """Explicit integration boundary for the unavailable Track 2 product system."""

    kind: str = "openlca-ipc"
    version: str = "unconfigured"
    synthetic: bool = False

    def readiness(self) -> EngineReadiness:
        return EngineReadiness(False, False, False, False, False, False)

    def calculate(self, snapshot: dict[str, Any]) -> Calculated:
        raise CalculationError(
            "ENGINE_UNAVAILABLE", "No validated production product-system adapter is installed"
        )


@dataclass(frozen=True)
class SyntheticMatrixAdapter:
    """Deterministic seven-process identity-matrix fixture; available only by injection."""

    kind: str = "numpy-fallback"
    version: str = "synthetic-matrix-v1"
    synthetic: bool = True

    def readiness(self) -> EngineReadiness:
        return EngineReadiness(True, True, True, True, False, True)

    def calculate(self, snapshot: dict[str, Any]) -> Calculated:
        if snapshot.get("model_ref") != "synthetic-seven-stage-v1":
            raise CalculationError("VERSION_MISMATCH", "Synthetic model reference changed")
        if snapshot.get("model_content_sha256") != SYNTHETIC_MODEL_SHA256:
            raise CalculationError("VERSION_MISMATCH", "Synthetic model content hash changed")
        scenario = snapshot["scenario"]
        params: dict[str, float] = snapshot["parameters"]
        specs: dict[str, float] = snapshot["specifications"]
        powertrain = snapshot["variant"]["powertrain_code"]
        distance = float(scenario["lifetime_km"])
        years = int(scenario["years"])
        annual_km = even_distance(distance, years)
        if powertrain == "BEV":
            grid = params["grid_ef"]
            if scenario["grid_scenario"] not in {"constant", "user_defined"}:
                raise CalculationError("SOURCE_REQUIRED", "Annual grid trajectory is unavailable")
            grid_series = [grid] * years
            annual_use = [
                use_phase_ev(
                    [km], [factor], params["eta_batt"], params["eta_chg"], params["lambda_td"]
                )
                for km, factor in zip(annual_km, grid_series, strict=True)
            ]
        elif powertrain == "ICE_PETROL":
            petrol_share = {"E0": 1.0, "E10": 0.9, "E20": 0.8}[scenario["blend"]]
            factor = tailpipe_factor_kg_per_l(
                params["ef_fuel"], params["ncv"], params["density"], petrol_share
            )
            annual_use = [
                use_phase_ice(km, params["fe_test"], factor, k_rw=params["k_rw"])
                for km in annual_km
            ]
        else:
            raise CalculationError(
                "UNSUPPORTED_POWERTRAIN", "Synthetic model supports BEV and petrol"
            )
        fixed = {
            "materials": specs["materials_kg_co2e"],
            "components": specs["components_kg_co2e"],
            "assembly": specs["assembly_kg_co2e"],
            "distribution": specs["distribution_kg_co2e"],
            "end_of_life": specs["eol_kg_co2e"],
        }
        if powertrain == "BEV":
            fixed["components"] += specs["battery_kwh"] * params["battery_ef"]
        maintenance = specs["maintenance_kg_per_km"] * distance
        stages = {**fixed, "use": sum(annual_use), "maintenance": maintenance}
        # The seven stage contributions are solved through the existing NumPy
        # matrix engine, rather than returned as a hard-coded result.
        direct = np.array([stages[stage] for stage in STAGES], dtype=np.float64)
        model = MatrixModel(
            technology=np.eye(7, dtype=np.float64),
            interventions=np.diag(direct),
            characterisation=np.ones(7, dtype=np.float64),
            process_ids=[f"synthetic:{stage}" for stage in STAGES],
        )
        total, contributions = NumpyEngine.solve(model, np.ones(7, dtype=np.float64))
        stage_totals = dict(zip(STAGES, [float(x) for x in contributions], strict=True))
        fixed_total = sum(fixed.values())
        quality = snapshot["quality"]
        quality_by_stage = snapshot.get("quality_by_stage", {})
        spec_code_by_stage = {
            "materials": "materials_kg_co2e",
            "components": "components_kg_co2e",
            "assembly": "assembly_kg_co2e",
            "distribution": "distribution_kg_co2e",
            "maintenance": "maintenance_kg_per_km",
            "end_of_life": "eol_kg_co2e",
        }
        source_by_stage = {
            stage: snapshot.get("spec_sources", {}).get(code)
            for stage, code in spec_code_by_stage.items()
        }
        source_by_stage["use"] = snapshot.get("source_refs", {}).get(
            "grid_ef" if powertrain == "BEV" else "ef_fuel"
        )
        use_parameters = (
            {"grid_ef", "eta_batt", "eta_chg", "lambda_td"}
            if powertrain == "BEV"
            else {"fe_test", "k_rw", "ef_fuel", "ncv", "density"}
        )
        assumption_codes = set(scenario["user_assumptions"])
        inputs = [
            {
                "code": f"synthetic_{stage}",
                "label": f"Synthetic {stage}",
                "stage": stage,
                "value": stage_totals[stage],
                "unit": "kg CO2e",
                "source": source_by_stage.get(stage),
                "quality": quality_by_stage.get(stage, quality),
                "assumption_codes": sorted(
                    assumption_codes
                    & (
                        use_parameters
                        if stage == "use"
                        else {"battery_ef"}
                        if stage == "components"
                        else set()
                    )
                ),
            }
            for stage in STAGES
        ]
        return Calculated(
            engine_result=EngineResult(
                "numpy-fallback",
                total,
                stage_totals,
                specs["eol_credit_kg_co2e"],
                dict(zip(model.process_ids, stage_totals.values(), strict=True)),
            ),
            fixed_kg_co2e=fixed_total,
            per_km_kg_co2e=(total - fixed_total) / distance,
            inputs=inputs,
            annual_use_kg_co2e=annual_use,
        )
