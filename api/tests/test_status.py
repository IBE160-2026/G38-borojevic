import pytest
from fastapi.testclient import TestClient

from app.core.settings import get_settings
from app.main import app

client = TestClient(app)


def test_status_without_key_is_demo() -> None:
    response = client.get("/api/status")

    assert response.status_code == 200
    assert response.json() == {"mode": "demo", "promptVersion": 1, "model": None}


def test_status_with_key_and_model_is_live(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("OPENROUTER_API_KEY", "sk-test-not-a-real-key")
    monkeypatch.setenv("OPENROUTER_MODEL", "some/model")
    get_settings.cache_clear()

    response = client.get("/api/status")

    assert response.json() == {
        "mode": "live",
        "promptVersion": 1,
        "model": "some/model",
    }


def test_whitespace_key_counts_as_no_key(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("OPENROUTER_API_KEY", "   ")
    get_settings.cache_clear()

    assert client.get("/api/status").json()["mode"] == "demo"


def test_key_is_never_in_the_status_body(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("OPENROUTER_API_KEY", "sk-test-secret-value")
    get_settings.cache_clear()

    assert "sk-test-secret-value" not in client.get("/api/status").text


def test_openapi_uses_camel_case() -> None:
    schema = client.get("/openapi.json").json()
    props = schema["components"]["schemas"]["StatusResponse"]["properties"]

    assert "promptVersion" in props
    assert "prompt_version" not in props


def test_key_is_hidden_in_the_settings_repr(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("OPENROUTER_API_KEY", " sk-test-secret-value ")
    get_settings.cache_clear()
    settings = get_settings()

    assert "sk-test-secret-value" not in repr(settings)
    assert "sk-test-secret-value" not in str(settings)
    assert settings.api_key == "sk-test-secret-value"
