"""MOBIUS API entry point."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app import __version__
from app.config import get_settings
from app.errors import install_handlers
from app.routers import health, taxonomy


def create_app() -> FastAPI:
    settings = get_settings()
    app = FastAPI(
        title="MOBIUS API",
        version=__version__,
        description="Provenance-first, India-specific automotive LCA. See docs/api-contract.md",
    )
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    install_handlers(app)
    app.include_router(health.router)
    app.include_router(taxonomy.router, prefix="/api/v1")
    return app


app = create_app()
