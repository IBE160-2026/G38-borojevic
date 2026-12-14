"""Shared loader for content/ (AR8, AR9). pytest validates content through it.

Later stories add loaders for course, quiz, safety and test scenarios here.
"""

from pathlib import Path
from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field, TypeAdapter

# content/ sits next to api/ in the repo.
CONTENT_DIR = Path(__file__).resolve().parents[3] / "content"


class Source(BaseModel):
    """One entry in content/sources.json; `id` is a docs/kilder.md code."""

    model_config = ConfigDict(extra="forbid")

    id: str = Field(min_length=1)
    title: str = Field(min_length=1)
    publisher: str = Field(min_length=1)
    # "YYYY" or "YYYY-MM-DD"; null when the source has no date.
    date: Annotated[str, Field(pattern=r"^\d{4}(-\d{2}-\d{2})?$")] | None
    url: str = Field(pattern=r"^https?://\S+$")
    # The docs/kilder.md section heading the code is listed under.
    group: str = Field(min_length=1)


_sources = TypeAdapter(list[Source])


def load_text(name: str, content_dir: Path = CONTENT_DIR) -> str:
    return (content_dir / name).read_text(encoding="utf-8")


def load_sources(content_dir: Path = CONTENT_DIR) -> list[Source]:
    """Parse sources.json; raises pydantic.ValidationError on bad JSON or fields."""
    return _sources.validate_json(load_text("sources.json", content_dir))
