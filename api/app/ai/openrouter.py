"""The one OpenRouter model factory (AR23, AD-10).

The Field Helper adapter and the eval both build their model here, so every
request carries the same provider routing: zero data retention, no data
collection, and only providers that honour every parameter we send.
"""

from pydantic_ai.models.openrouter import OpenRouterModel, OpenRouterModelSettings
from pydantic_ai.providers.openrouter import OpenRouterProvider


def build_model(model_name: str, api_key: str) -> OpenRouterModel:
    """An OpenRouter model for `model_name`, with the key given by the caller."""
    return OpenRouterModel(model_name, provider=OpenRouterProvider(api_key=api_key))


def request_settings(timeout: float, max_tokens: int) -> OpenRouterModelSettings:
    """Per-call settings. Timeout and `max_tokens` come from the caller (AD-10)."""
    return OpenRouterModelSettings(
        timeout=timeout,
        max_tokens=max_tokens,
        openrouter_provider={
            "zdr": True,
            "data_collection": "deny",
            "require_parameters": True,
        },
    )
