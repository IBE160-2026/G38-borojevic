"""Shared loader for content/ (AR8, AR9). pytest validates through this module.

Later stories add loaders for course, quiz, safety and test scenarios here.
"""

import json
import os
import re
from pathlib import Path
from typing import Literal

from pydantic import BaseModel, ConfigDict, HttpUrl

# content/ sits next to api/ in the repo; Compose copies it to /app/content.
CONTENT_DIR = Path(
    os.environ.get(
        "FELLEKLAR_CONTENT_DIR", Path(__file__).resolve().parents[3] / "content"
    )
)
KILDER_MD = Path(__file__).resolve().parents[3] / "docs" / "kilder.md"


class Source(BaseModel):
    model_config = ConfigDict(extra="forbid")

    id: str
    title: str
    publisher: str
    date: str | None
    url: HttpUrl
    group: Literal["fag", "arstid", "regler"]


def load_json(name: str) -> object:
    return json.loads((CONTENT_DIR / name).read_text(encoding="utf-8"))


def load_sources() -> list[Source]:
    raw = load_json("sources.json")
    if not isinstance(raw, list):
        raise ValueError("sources.json: top level must be a list")
    return [Source.model_validate(item) for item in raw]


def kilder_codes(path: Path = KILDER_MD) -> set[str]:
    """Source codes in docs/kilder.md: the first column of its source tables."""
    text = path.read_text(encoding="utf-8")
    return set(re.findall(r"^\| ([A-Z0-9-]+) \| \[", text, flags=re.MULTILINE))
