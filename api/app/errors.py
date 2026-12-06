"""Error envelope shared by every endpoint (docs/api-contract.md#error-codes)."""

import json
import logging
from typing import Any

from fastapi import FastAPI, Request
from fastapi.encoders import jsonable_encoder
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from sqlalchemy import text
from sqlalchemy.exc import DBAPIError

logger = logging.getLogger(__name__)


class MobiusError(Exception):
    """Domain error with a stable code from the API contract."""

    status_code = 400

    def __init__(
        self,
        code: str,
        message: str,
        status_code: int | None = None,
        details: dict[str, Any] | None = None,
    ) -> None:
        super().__init__(message)
        self.code = code
        self.message = message
        self.details = details or {}
        if status_code is not None:
            self.status_code = status_code


def _envelope(code: str, message: str, details: dict[str, Any]) -> dict[str, Any]:
    return {"error": {"code": code, "message": message, "details": details}}


def install_handlers(app: FastAPI) -> None:
    @app.exception_handler(DBAPIError)
    async def _database(request: Request, exc: DBAPIError) -> JSONResponse:
        state = str(getattr(exc.orig, "sqlstate", ""))
        mapped = {
            "MB001": ("PUBLISHED_IMMUTABLE", 409),
            "MB002": ("PUBLISH_BLOCKED", 409),
            "MB003": ("NOT_COMPARABLE", 409),
            "MB004": ("UNKNOWN_VARIANT", 404),
            "23514": ("CONSTRAINT_VIOLATION", 422),
            "23502": ("REQUIRED_FIELD", 422),
        }.get(state)
        if mapped is None:
            return JSONResponse(_envelope("DATABASE_UNAVAILABLE", "Database query failed", {}), 503)
        code, status = mapped
        if state == "MB001":
            try:
                detail = json.loads(
                    getattr(getattr(exc.orig, "diag", None), "message_detail", "") or "{}"
                )
                service = request.app.state.execution
                with service.engine.begin() as audit:
                    audit.execute(
                        text("""
                            INSERT INTO mobius.audit_log
                              (table_name, operation, row_id, outcome, detail)
                            VALUES (:table, :operation, :row_id, 'rejected', CAST(:detail AS jsonb))
                        """),
                        {
                            "table": detail.get("table", "unknown"),
                            "operation": detail.get("operation", "unknown"),
                            "row_id": detail.get("row_id"),
                            "detail": json.dumps(detail),
                        },
                    )
            except Exception:
                # Keep SQL details out of the response and logs.
                logger.error("Published-record rejection audit write failed", exc_info=False)
        return JSONResponse(_envelope(code, "Database guard rejected the operation", {}), status)

    @app.exception_handler(MobiusError)
    async def _mobius(_: Request, exc: MobiusError) -> JSONResponse:
        return JSONResponse(_envelope(exc.code, exc.message, exc.details), exc.status_code)

    @app.exception_handler(RequestValidationError)
    async def _validation(_: Request, exc: RequestValidationError) -> JSONResponse:
        return JSONResponse(
            _envelope(
                "VALIDATION_ERROR",
                "Request failed validation",
                {
                    "errors": [
                        jsonable_encoder(
                            {
                                key: value
                                for key, value in error.items()
                                if key in {"type", "loc", "msg"}
                            }
                        )
                        for error in exc.errors()
                    ]
                },
            ),
            422,
        )
