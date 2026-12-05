"""Validated public Track 3 request contracts."""

from datetime import datetime
from enum import StrEnum
from math import isfinite
from typing import Any, Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, model_validator


class GridScenario(StrEnum):
    CONSTANT = "constant"
    SWITCH_TO_RENEWABLES = "switch_to_renewables"
    HIGH_AMBITION = "high_ambition"
    USER_DEFINED = "user_defined"


class Blend(StrEnum):
    E0 = "E0"
    E10 = "E10"
    E20 = "E20"


class Scenario(BaseModel):
    model_config = ConfigDict(extra="forbid")

    dataset_version: str = Field(min_length=1)
    lifetime_km: float = Field(gt=0)
    years: int = Field(ge=1, le=100)
    grid_scenario: GridScenario
    blend: Blend
    full_chain: bool
    occupancy: float = Field(gt=0)
    battery_replacement: int = Field(ge=0, le=1)
    cell_country: str = Field(pattern=r"^(IN|CN)$")
    overrides: dict[str, float] = Field(default_factory=dict)
    user_assumptions: list[str] = Field(default_factory=list)

    @model_validator(mode="after")
    def validate_assumptions(self) -> "Scenario":
        if any(not isfinite(value) for value in self.overrides.values()):
            raise ValueError("overrides must contain finite values")
        if len(self.user_assumptions) != len(set(self.user_assumptions)):
            raise ValueError("user_assumptions contains duplicate codes")
        if set(self.user_assumptions) - self.overrides.keys():
            raise ValueError("each user_assumption needs an override")
        if self.grid_scenario == GridScenario.USER_DEFINED and "grid_ef" not in self.overrides:
            raise ValueError("user_defined grid scenario requires grid_ef override")
        for code, value in self.overrides.items():
            if code in {"eta_chg", "k_rw"} and not 0 < value <= 1:
                raise ValueError(f"{code} must be within (0, 1]")
            if code == "lambda_td" and not 0 <= value < 1:
                raise ValueError("lambda_td must be within [0, 1)")
            if code in {"grid_ef", "battery_ef", "battery_kwh"} and value < 0:
                raise ValueError(f"{code} cannot be negative")
        return self


class RunCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")
    variant_id: UUID
    scenario: Scenario


class PairOfRuns(BaseModel):
    model_config = ConfigDict(extra="forbid")
    run_ids: tuple[UUID, UUID]

    @model_validator(mode="after")
    def distinct(self) -> "PairOfRuns":
        if self.run_ids[0] == self.run_ids[1]:
            raise ValueError("run_ids must be distinct")
        return self


class Run(BaseModel):
    id: UUID
    variant_id: UUID
    status: Literal["queued", "running", "succeeded", "failed"]
    snapshot_hash: str
    dataset_version: str
    engine: Literal["openlca-ipc", "numpy-fallback"]
    mode: Literal["live"] = "live"
    created_at: datetime
    finished_at: datetime | None
    error: dict[str, str] | None


class StageResult(BaseModel):
    stage: Literal[
        "materials",
        "components",
        "assembly",
        "distribution",
        "use",
        "maintenance",
        "end_of_life",
    ]
    kg_co2e: float


class RunResult(BaseModel):
    run_id: UUID
    variant_id: UUID
    snapshot_hash: str
    dataset_version: str
    engine: Literal["openlca-ipc", "numpy-fallback"]
    mode: Literal["live"] = "live"
    illustrative: bool = False
    functional_unit: Literal["vehicle_km", "passenger_km", "tonne_km"]
    lifetime_km: float = Field(gt=0)
    total_kg_co2e: float
    stages: list[StageResult]
    eol_credit_kg_co2e: float = Field(le=0)
    fixed_kg_co2e: float
    per_km_kg_co2e: float
    quality_shares: dict[str, Any]
    inputs: list[dict[str, Any]]
    scenario: Scenario
    versions: dict[str, str]

    @model_validator(mode="after")
    def check_totals(self) -> "RunResult":
        if len(self.stages) != 7 or len({stage.stage for stage in self.stages}) != 7:
            raise ValueError("result requires exactly seven stages")
        if abs(sum(stage.kg_co2e for stage in self.stages) - self.total_kg_co2e) > max(
            1e-6, abs(self.total_kg_co2e) * 1e-6
        ):
            raise ValueError("stage total differs from result total")
        return self


class Comparison(BaseModel):
    run_ids: tuple[UUID, UUID]
    comparable: bool
    reasons: list[str]
    difference_kg_co2e: float
    breakeven: dict[str, Any]
    cumulative: list[dict[str, Any]]
    illustrative: bool


class Tornado(BaseModel):
    baseline_difference: float
    bars: list[dict[str, Any]]
    illustrative: bool
