"""Error envelope shared by every endpoint (docs/api-contract.md#error-codes)."""

from typing import Any

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse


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
    @app.exception_handler(MobiusError)
    async def _mobius(_: Request, exc: MobiusError) -> JSONResponse:
        return JSONResponse(_envelope(exc.code, exc.message, exc.details), exc.status_code)

    @app.exception_handler(RequestValidationError)
    async def _validation(_: Request, exc: RequestValidationError) -> JSONResponse:
        return JSONResponse(
            _envelope("VALIDATION_ERROR", "Request failed validation", {"errors": exc.errors()}),
            422,
        )
