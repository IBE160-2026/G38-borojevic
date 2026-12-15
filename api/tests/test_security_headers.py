"""Security headers on every api response (core/security_headers.py)."""

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from app.core.errors import install_error_handlers
from app.core.security_headers import HEADERS, SecurityHeadersMiddleware
from app.main import app as real_app

EXPECTED = {name.decode(): value.decode() for name, value in HEADERS}
client = TestClient(real_app)


def assert_headers(response) -> None:
    for name, value in EXPECTED.items():
        assert response.headers.get(name) == value, name


@pytest.mark.parametrize(
    ("method", "path", "status"),
    [
        ("get", "/api/health", 200),
        ("get", "/api/status", 200),
        ("post", "/api/health", 405),
        ("get", "/api/finnes-ikke", 404),
        ("post", "/api/field-helper/check", 422),
    ],
)
def test_headers_on_answers_and_errors(method: str, path: str, status: int) -> None:
    response = getattr(client, method)(path)

    assert response.status_code == status
    assert_headers(response)


def test_headers_on_the_internal_envelope() -> None:
    # The outermost layer: an uncaught error still gets the headers.
    app = FastAPI()
    install_error_handlers(app)
    app.add_middleware(SecurityHeadersMiddleware)

    @app.get("/boom")
    def boom() -> None:
        raise RuntimeError("hemmelig")

    response = TestClient(app, raise_server_exceptions=False).get("/boom")

    assert response.status_code == 500
    assert_headers(response)


def test_headers_are_not_doubled() -> None:
    response = client.get("/api/health")

    for name in EXPECTED:
        assert len(response.headers.get_list(name)) == 1, name


def test_real_app_has_it_outermost() -> None:
    assert real_app.user_middleware[0].cls is SecurityHeadersMiddleware


@pytest.mark.parametrize("path", ["/docs", "/redoc"])
def test_api_docs_get_a_policy_that_lets_them_load(path: str) -> None:
    # #128: `default-src 'none'` made Swagger UI and ReDoc blank pages.
    response = client.get(path)

    assert response.status_code == 200
    csp = response.headers["content-security-policy"]
    assert "https://cdn.jsdelivr.net" in csp
    assert "frame-ancestors 'none'" in csp
    assert response.headers["x-frame-options"] == "DENY"
    assert response.headers["x-content-type-options"] == "nosniff"


def test_everything_else_keeps_the_strict_policy() -> None:
    for path in ["/api/health", "/openapi.json", "/docs/x"]:
        csp = client.get(path).headers["content-security-policy"]
        assert csp == "default-src 'none'; frame-ancestors 'none'", path
