"""The one text normalizer (AR27), used by the saw pre-check and the guard."""

import re
import unicodedata

_WHITESPACE = re.compile(r"\s+")


def normalize(text: str) -> str:
    """NFKC, casefold, whitespace runs collapsed to one space, ends trimmed."""
    folded = unicodedata.normalize("NFKC", text).casefold()
    return _WHITESPACE.sub(" ", folded).strip()
