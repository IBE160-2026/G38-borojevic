"""The single content validator (AR9). Later stories add course, quiz,
safety and test-scenario rules to this file."""

import re

import pytest
from pydantic import ValidationError

from app.core import content
from app.core.content import Source, kilder_codes, load_sources

FORBIDDEN_WORDS = ["sertifikat", "godkjent", "klarert", "trygt", "ok å felle"]


def test_sources_load_and_every_field_is_present() -> None:
    sources = load_sources()
    assert sources


def test_source_ids_are_unique_codes_from_kilder_md() -> None:
    ids = [s.id for s in load_sources()]
    assert len(ids) == len(set(ids))
    assert set(ids) <= kilder_codes()


def test_every_kilder_md_code_has_a_source() -> None:
    assert kilder_codes() <= {s.id for s in load_sources()}


def test_a_source_missing_a_field_fails() -> None:
    with pytest.raises(ValidationError):
        Source.model_validate({"id": "SK", "title": "x", "url": "https://x.no"})


def test_about_text_avoids_forbidden_words() -> None:
    about = (content.CONTENT_DIR / "about.md").read_text(encoding="utf-8").lower()
    for word in FORBIDDEN_WORDS:
        assert word not in about, word
    assert not re.search(r"\bklar\b", about)
