"""The guard (AD-6): whole-word match of forbidden phrases in AI-written text."""

import re
from collections.abc import Iterable

from app.core.content import load_safety_json
from app.core.text import normalize

_PUNCTUATION = re.compile(r"[.,!?;:«»\"']")


def prepare(text: str) -> str:
    """Normalize, strip punctuation, collapse the gaps it leaves."""
    return normalize(_PUNCTUATION.sub(" ", normalize(text)))


def load_phrases() -> list[str]:
    return [prepare(phrase) for phrase in load_safety_json("forbidden-phrases.json")]


def guard(texts: Iterable[str], phrases: Iterable[str] | None = None) -> list[str]:
    """The forbidden phrases that occur as whole words in any of `texts`."""
    raw = load_phrases() if phrases is None else [prepare(p) for p in phrases]
    wanted = [p for p in raw if p]  # an empty phrase would match every text
    prepared = [prepare(text) for text in texts]
    return [
        phrase
        for phrase in dict.fromkeys(wanted)
        if any(
            re.search(rf"(?<!\w){re.escape(phrase)}(?!\w)", text) for text in prepared
        )
    ]
