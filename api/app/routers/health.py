"""Liveness and dependency reachability."""

from typing import Annotated, Literal

from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy import create_engine, text

from app import __version__
from app.config import get_settings
from app.execution import ExecutionService, get_execution

router = APIRouter(tags=["health"])


class Health(BaseModel):
    status: Literal["ok", "degraded"]
    version: str
    database: bool
    engine: str
    engine_reachable: bool
    engine_transport_reachable: bool = False
    adapter_available: bool = False
    engine_version_compatible: bool = False
    product_system_available: bool = False
    production_executable: bool = False
    synthetic_executable: bool = False


def _db_ok(url: str) -> bool:
    try:
        eng = create_engine(url, pool_pre_ping=True, connect_args={"connect_timeout": 2})
        with eng.connect() as conn:
            conn.execute(text("SELECT 1"))
        return True
    except Exception:
        return False


@router.get("/health", response_model=Health)
def health(execution: Annotated[ExecutionService, Depends(get_execution)]) -> Health:
    settings = get_settings()
    db = _db_ok(settings.database_url)
    readiness = execution.adapter.readiness()
    reachable = readiness.synthetic_executable or readiness.production_executable
    return Health(
        status="ok" if db and reachable else "degraded",
        version=__version__,
        database=db,
        engine=execution.adapter.kind,
        engine_reachable=reachable,
        engine_transport_reachable=readiness.transport_reachable,
        adapter_available=readiness.adapter_available,
        engine_version_compatible=readiness.version_compatible,
        product_system_available=readiness.product_system_available,
        production_executable=readiness.production_executable,
        synthetic_executable=readiness.synthetic_executable,
    )
