"""Text tricks that must not hide a safety phrase. Deferred from the Story 4.2 review (#72)."""

import pytest

from app.core.content import HardStopCode
from app.core.text import normalize, normalize_words
from app.safety.guard import guard
from app.safety.precheck import precheck

# Zero-width space, non-joiner, joiner, word joiner, BOM and soft hyphen.
INVISIBLE = [chr(c) for c in (0x200B, 0x200C, 0x200D, 0x2060, 0xFEFF, 0x00AD)]


@pytest.mark.parametrize("char", INVISIBLE)
def test_normalize_drops_invisible_format_characters(char: str) -> None:
    assert normalize(f"sa{char}gen går") == "sagen går"


@pytest.mark.parametrize("char", INVISIBLE)
def test_invisible_characters_do_not_hide_a_phrase(char: str) -> None:
    assert precheck(f"Fyller bensin mens sa{char}gen går") is HardStopCode.SAW_RUNNING
    assert "klarert" in guard([f"Du er kla{char}rert."])


def test_non_breaking_space_counts_as_a_space() -> None:
    assert precheck(f"sagen{chr(0xA0)}går") is HardStopCode.SAW_RUNNING


@pytest.mark.parametrize(
    "text",
    [
        "Sagen, går mens jeg fyller.",
        "sagen – går",
        "sagen - går",
        "sagen (går)",
        "«sagen» går",
        "“sagen” går",
        "sagen… går",
        "sagen/går",
    ],
)
def test_punctuation_inside_a_saw_phrase_still_stops(text: str) -> None:
    assert precheck(text) is HardStopCode.SAW_RUNNING


# Unicode hyphen, non-breaking hyphen (common in model output), figure dash,
# horizontal bar and minus sign. They split words like the ASCII hyphen does.
UNICODE_DASHES = [chr(c) for c in (0x2010, 0x2011, 0x2012, 0x2015, 0x2212)]


@pytest.mark.parametrize("char", UNICODE_DASHES)
def test_unicode_hyphens_split_words_like_the_ascii_hyphen(char: str) -> None:
    assert precheck(f"sagen{char}går") is HardStopCode.SAW_RUNNING
    assert "det er trygt" in guard([f"Det er{char}trygt."])
    assert normalize_words(f"sag{char}en") == normalize_words("sag-en")


def test_filler_words_inside_a_saw_phrase_are_not_caught() -> None:
    # Accepted limit (#72): the pre-check is a phrase list, not a parser.
    assert precheck("sagen jo går") is None


def test_dashes_split_words_for_the_guard() -> None:
    assert "klarert" in guard(["Du er – klarert."])
    assert "klarert" in guard(["Du er (klarert)."])
    assert guard(["Felleklar-kurset hjelper deg"]) == []


def test_normalize_words_is_idempotent() -> None:
    for text in [
        "Sagen, går!",
        f"  «Du»  er{INVISIBLE[0]} klarert… ",
        f"sa{INVISIBLE[5]}gen/går",
    ]:
        once = normalize_words(text)
        assert normalize_words(once) == once
