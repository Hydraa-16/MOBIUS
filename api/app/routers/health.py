"""Liveness and dependency reachability."""

from typing import Literal

from fastapi import APIRouter
from pydantic import BaseModel
from sqlalchemy import create_engine, text

from app import __version__
from app.config import get_settings
from app.engine import get_engine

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
def health() -> Health:
    settings = get_settings()
    db = _db_ok(settings.database_url)
    engine = get_engine(settings)
    reachable = engine.ping()
    return Health(
        status="ok" if db and reachable else "degraded",
        version=__version__,
        database=db,
        engine=engine.kind,
        engine_reachable=reachable,
    )
