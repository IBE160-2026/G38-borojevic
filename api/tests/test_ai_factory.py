"""The one OpenRouter model factory (AR23, AD-10)."""

from pydantic_ai.models.openrouter import OpenRouterModel

from app.advisor.prompts import PROMPT_VERSION, load_prompt
from app.ai.openrouter import build_model, request_settings


def test_every_request_asks_for_zdr_deny_and_required_parameters() -> None:
    settings = request_settings(40, 1200)
    assert settings["openrouter_provider"] == {
        "zdr": True,
        "data_collection": "deny",
        "require_parameters": True,
    }


def test_timeout_and_max_tokens_come_from_the_call() -> None:
    settings = request_settings(7, 99)
    assert (settings["timeout"], settings["max_tokens"]) == (7, 99)


def test_build_model_makes_an_openrouter_model() -> None:
    model = build_model("some/model", "test-key")
    assert isinstance(model, OpenRouterModel)
    assert model.model_name == "some/model"


def test_prompt_is_loaded_for_the_active_version() -> None:
    assert PROMPT_VERSION == 1
    text = load_prompt()
    assert "Felthjelperen" in text
    assert "bokmål" in text
