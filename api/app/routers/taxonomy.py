"""Taxonomy endpoints.

Phase 1 serves a fixture so the web app can develop against the frozen contract.
Track 1 replaces the fixture with queries on mobius.segment / powertrain / category_powertrain.
"""

from typing import Literal

from fastapi import APIRouter
from pydantic import BaseModel

router = APIRouter(prefix="/taxonomy", tags=["taxonomy"])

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


_SEGMENTS = [
    Segment(
        code="2W",
        name="Two-wheelers",
        regulatory_codes=["L1", "L2"],
        tier="B",
        subcategories=[
            Subcategory(code="2W_SCOOTER", name="Scooter", functional_unit="vehicle_km")
        ],
    ),
    Segment(code="3W", name="Three-wheelers", regulatory_codes=["L5"], tier="C", subcategories=[]),
    Segment(
        code="CAR",
        name="Passenger cars",
        regulatory_codes=["M1"],
        tier="A",
        subcategories=[
            Subcategory(code="CAR_COMPACT_SUV", name="Compact SUV", functional_unit="vehicle_km")
        ],
    ),
    Segment(code="BUS", name="Buses", regulatory_codes=["M2", "M3"], tier="C", subcategories=[]),
    Segment(
        code="LGV", name="Light goods vehicles", regulatory_codes=["N1"], tier="C", subcategories=[]
    ),
    Segment(
        code="MHGV",
        name="Medium and heavy goods",
        regulatory_codes=["N2", "N3"],
        tier="C",
        subcategories=[],
    ),
]

_POWERTRAINS = [
    Powertrain(code=c, name=n)
    for c, n in [
        ("ICE_PETROL", "ICE petrol"),
        ("ICE_DIESEL", "ICE diesel"),
        ("CNG", "CNG"),
        ("LPG", "LPG"),
        ("FFV", "Ethanol flex-fuel"),
        ("HEV", "Hybrid (mild or full)"),
        ("PHEV", "Plug-in hybrid"),
        ("BEV", "Battery electric"),
        ("FCEV", "Fuel cell (hydrogen)"),
    ]
]

_PAIRS = [
    Pair(
        subcategory_code="CAR_COMPACT_SUV",
        powertrain_code="ICE_PETROL",
        tier="A",
        status="planned_mvp",
    ),
    Pair(subcategory_code="CAR_COMPACT_SUV", powertrain_code="BEV", tier="A", status="planned_mvp"),
    Pair(
        subcategory_code="2W_SCOOTER", powertrain_code="ICE_PETROL", tier="B", status="stretch_goal"
    ),
    Pair(subcategory_code="2W_SCOOTER", powertrain_code="BEV", tier="B", status="stretch_goal"),
]


@router.get("/segments", response_model=list[Segment])
def segments() -> list[Segment]:
    return _SEGMENTS


@router.get("/powertrains", response_model=list[Powertrain])
def powertrains() -> list[Powertrain]:
    return _POWERTRAINS


@router.get("/pairs", response_model=list[Pair])
def pairs() -> list[Pair]:
    return _PAIRS
