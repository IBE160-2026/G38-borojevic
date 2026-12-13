from collections.abc import Iterator

import pytest

from app.core.settings import get_settings


@pytest.fixture(autouse=True)
def demo_env(monkeypatch: pytest.MonkeyPatch) -> Iterator[None]:
    """Every test starts in Demo Mode, whatever the developer's .env holds.

    Environment variables win over the .env file in pydantic-settings.
    """
    monkeypatch.setenv("OPENROUTER_API_KEY", "")
    monkeypatch.setenv("OPENROUTER_MODEL", "")
    get_settings.cache_clear()
    yield
    get_settings.cache_clear()
