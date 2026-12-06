"""Taxonomy served from the shared Track 1 PostgreSQL tables."""

from typing import Annotated, Literal

from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy import text

from app.execution import ExecutionService, get_execution

router = APIRouter(prefix="/taxonomy", tags=["taxonomy"])
Execution = Annotated[ExecutionService, Depends(get_execution)]
Tier = Literal["A", "B", "C"]
FunctionalUnit = Literal["vehicle_km", "passenger_km", "tonne_km"]


class Subcategory(BaseModel):
    code: str
    name: str
    functional_unit: FunctionalUnit


class Segment(BaseModel):
    code: str
    name: str
    regulatory_codes: list[str]
    tier: Tier
    subcategories: list[Subcategory]


class Powertrain(BaseModel):
    code: str
    name: str


class Pair(BaseModel):
    subcategory_code: str
    powertrain_code: str
    tier: Tier
    status: Literal["planned_mvp", "stretch_goal", "data_pending"]


@router.get("/segments", response_model=list[Segment])
def segments(execution: Execution) -> list[Segment]:
    with execution.db() as db:
        parents = (
            db.execute(
                text(
                    "SELECT code, name, regulatory_codes, tier "
                    "FROM mobius.segment ORDER BY sort_order"
                )
            )
            .mappings()
            .all()
        )
        children = (
            db.execute(
                text(
                    "SELECT code, segment_code, name, functional_unit FROM mobius.subcategory "
                    "ORDER BY code"
                )
            )
            .mappings()
            .all()
        )
    return [
        Segment.model_validate(
            {
                **dict(parent),
                "subcategories": [
                    {
                        "code": child["code"],
                        "name": child["name"],
                        "functional_unit": child["functional_unit"],
                    }
                    for child in children
                    if child["segment_code"] == parent["code"]
                ],
            }
        )
        for parent in parents
    ]


@router.get("/powertrains", response_model=list[Powertrain])
def powertrains(execution: Execution) -> list[Powertrain]:
    with execution.db() as db:
        rows = (
            db.execute(text("SELECT code, name FROM mobius.powertrain ORDER BY sort_order"))
            .mappings()
            .all()
        )
    return [Powertrain.model_validate(dict(row)) for row in rows]


@router.get("/pairs", response_model=list[Pair])
def pairs(execution: Execution) -> list[Pair]:
    with execution.db() as db:
        rows = (
            db.execute(
                text(
                    "SELECT subcategory_code, powertrain_code, tier "
                    "FROM mobius.category_powertrain ORDER BY subcategory_code, powertrain_code"
                )
            )
            .mappings()
            .all()
        )
    status = {"A": "planned_mvp", "B": "stretch_goal", "C": "data_pending"}
    return [Pair.model_validate({**dict(row), "status": status[row["tier"]]}) for row in rows]
