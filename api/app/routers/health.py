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
    # IPC reachability alone does not establish an executable product system.
    reachable = execution.adapter.synthetic
    return Health(
        status="ok" if db and reachable else "degraded",
        version=__version__,
        database=db,
        engine=execution.adapter.kind,
        engine_reachable=reachable,
    )
