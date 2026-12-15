import logging

import pytest
from fastapi import FastAPI, HTTPException
from fastapi.testclient import TestClient
from pydantic import BaseModel

from app.core.errors import ApiError, ErrorCode, install_error_handlers
from app.core.request_log import RequestLogMiddleware
from app.main import app as real_app


class Echo(BaseModel):
    text: str
    count: int


def make_app() -> FastAPI:
    test_app = FastAPI()
    install_error_handlers(test_app)
    test_app.add_middleware(RequestLogMiddleware)

    @test_app.post("/validate")
    def validate(body: Echo) -> dict[str, str]:
        return {"ok": "yes"}

    @test_app.get("/http")
    def http() -> None:
        raise HTTPException(status_code=413)

    @test_app.get("/api-error")
    def api_error() -> None:
        raise ApiError(400, ErrorCode.TOO_MANY_IMAGES, "Maks fem bilder.")

    @test_app.get("/boom")
    def boom() -> None:
        raise RuntimeError("secret user text inside an exception")

    return test_app


client = TestClient(make_app(), raise_server_exceptions=False)


def test_validation_error_uses_envelope() -> None:
    response = client.post("/validate", json={"text": "hei"})

    assert response.status_code == 422
    assert response.json()["error"]["code"] == "VALIDATION_FAILED"
    assert set(response.json()["error"]) == {"code", "message"}


def test_http_exception_uses_envelope() -> None:
    response = client.get("/http")

    assert response.status_code == 413
    assert response.json()["error"]["code"] == "PAYLOAD_TOO_LARGE"


def test_unknown_route_uses_envelope() -> None:
    response = client.get("/nowhere")

    assert response.status_code == 404
    assert "error" in response.json()


def test_api_error_uses_its_code() -> None:
    response = client.get("/api-error")

    assert response.status_code == 400
    assert response.json() == {
        "error": {"code": "TOO_MANY_IMAGES", "message": "Maks fem bilder."}
    }


def test_uncaught_exception_is_internal_and_hides_the_message() -> None:
    response = client.get("/boom")

    assert response.status_code == 500
    assert response.json()["error"]["code"] == "INTERNAL"
    assert "secret" not in response.text


def test_error_codes_are_the_closed_set() -> None:
    assert {c.value for c in ErrorCode} == {
        "VALIDATION_FAILED",
        "TOO_MANY_IMAGES",
        "PAYLOAD_TOO_LARGE",
        "UNSUPPORTED_MEDIA_TYPE",
        "IMAGE_HAS_METADATA",
        "UNSAFE_REPLY",
        "UPSTREAM_TIMEOUT",
        "UPSTREAM_ERROR",
        "INTERNAL",
    }


def test_request_text_never_reaches_the_log(caplog: pytest.LogCaptureFixture) -> None:
    secret = "treet heller mot huset til naboen"
    caplog.set_level(logging.DEBUG)

    client.post("/validate", json={"text": secret, "count": "not a number"})
    client.get("/boom")
    TestClient(real_app).post("/api/status", content=secret)

    assert secret not in caplog.text
    assert "secret user text" not in caplog.text
    request_lines = [
        r.getMessage() for r in caplog.records if r.name == "felleklar.request"
    ]
    assert len(request_lines) == 3
    assert "codes=VALIDATION_FAILED status=422" in request_lines[0]
    assert all("mode=demo" in line for line in request_lines)


def test_uncaught_exception_stops_in_the_app() -> None:
    # Starlette's own handler re-raises, and uvicorn then logs the traceback
    # with the message. The exception must not leave the app at all (AD-1).
    strict = TestClient(make_app(), raise_server_exceptions=True)

    response = strict.get("/boom")

    assert response.status_code == 500
    assert response.json()["error"]["code"] == "INTERNAL"
    assert response.headers["x-request-id"]


def test_real_app_keeps_uncaught_exceptions_inside() -> None:
    from app.core.errors import UnhandledErrorMiddleware

    assert any(m.cls is UnhandledErrorMiddleware for m in real_app.user_middleware)


def test_method_not_allowed_keeps_the_allow_header() -> None:
    response = TestClient(real_app).post("/api/health")

    assert response.status_code == 405
    assert response.json()["error"]["code"] == "VALIDATION_FAILED"
    assert response.headers["allow"] == "GET"


def test_uvicorn_access_log_is_off() -> None:
    # It would log the raw path, query string and client address (AD-1).
    assert logging.getLogger("uvicorn.access").disabled
