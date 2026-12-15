"""Settings: the only code in Felleklar that reads `.env` (AR6).

The run mode is chosen once, at startup: an OpenRouter key means live,
no key means demo. A missing key is never an error (FR-16, FR-17).
"""

from functools import lru_cache
from pathlib import Path
from typing import Literal

from pydantic import SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict

Mode = Literal["demo", "live"]

# .env lives in the repo root; api/ is one level down. In Compose the
# variables come from env_file instead and no file is read.
_REPO_ROOT = Path(__file__).resolve().parents[3]


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=(_REPO_ROOT / ".env",),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    # SecretStr: repr, str and tracebacks show ********** instead of the key.
    openrouter_api_key: SecretStr = SecretStr("")
    openrouter_model: str = ""

    @property
    def mode(self) -> Mode:
        return "live" if self.api_key else "demo"

    @property
    def api_key(self) -> str:
        """The key itself, stripped. Pass it on only to the OpenRouter client."""
        return self.openrouter_api_key.get_secret_value().strip()

    @property
    def model(self) -> str | None:
        if self.mode == "demo":
            return None
        return self.openrouter_model.strip() or None


@lru_cache
def get_settings() -> Settings:
    return Settings()
