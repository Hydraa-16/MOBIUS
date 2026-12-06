import logging

from fastapi import FastAPI
from fastapi.testclient import TestClient
from sqlalchemy.exc import DBAPIError

from app.errors import install_handlers


class GuardError(Exception):
    sqlstate = "MB001"

    class diag:
        message_detail = '{"table":"process","operation":"UPDATE","row_id":null}'


class BrokenAuditEngine:
    def begin(self):
        raise RuntimeError("private SQL connection details")


def test_audit_write_failure_is_logged_without_private_details(caplog):
    app = FastAPI()
    install_handlers(app)
    app.state.execution = type("Service", (), {"engine": BrokenAuditEngine()})()

    @app.get("/guard")
    def guard():
        raise DBAPIError("private SQL statement", {}, GuardError())

    with caplog.at_level(logging.ERROR):
        response = TestClient(app).get("/guard")
    assert response.status_code == 409
    assert response.json()["error"]["code"] == "PUBLISHED_IMMUTABLE"
    assert "Published-record rejection audit write failed" in caplog.text
    assert "private SQL" not in caplog.text
