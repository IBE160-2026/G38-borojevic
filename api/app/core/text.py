"""The one text normalizer (AR27), used by the saw pre-check and the guard."""

import re
import unicodedata

_WHITESPACE = re.compile(r"\s+")
# Sentence and quote marks, brackets, dashes and slashes. Hyphens inside a word
# go too: "sag-en" becomes "sag en", the same on both sides of a match. The
# Unicode hyphens count as the ASCII one: U+2010-U+2015 (hyphen, non-breaking
# hyphen, which models often write, figure dash, en and em dash, horizontal
# bar) and the minus sign U+2212.
_PUNCTUATION = re.compile(r"[.,!?;:«»\"'“”‘’()\[\]{}\-‐-―−…/]")


def _is_invisible(char: str) -> bool:
    # Category Cf: zero-width space and joiners, soft hyphen, word joiner, BOM.
    return unicodedata.category(char) == "Cf"


def normalize(text: str) -> str:
    """NFKC, invisible format characters dropped, casefold, whitespace collapsed."""
    folded = unicodedata.normalize("NFKC", text)
    visible = "".join(c for c in folded if not _is_invisible(c)).casefold()
    return _WHITESPACE.sub(" ", visible).strip()


def normalize_words(text: str) -> str:
    """`normalize`, then punctuation turned into spaces and the gaps collapsed."""
    return normalize(_PUNCTUATION.sub(" ", normalize(text)))
