"""The single content validator (AR9).

One section per content file. Later stories add sections for course, quiz,
safety and test-scenario content, with their rules in content_rules.py.
"""

import json
import re
from pathlib import Path

import pytest
from content_rules import KilderRow, parse_kilder, source_problems
from pydantic import ValidationError

from app.core.content import Source, load_sources, load_text


@pytest.fixture(scope="module")
def rows() -> list[KilderRow]:
    return parse_kilder()


@pytest.fixture(scope="module")
def sources() -> list[Source]:
    return load_sources()


def _replace(sources: list[Source], sid: str, **update: object) -> list[Source]:
    return [s.model_copy(update=update) if s.id == sid else s for s in sources]


# --- docs/kilder.md parser ---------------------------------------------------


def test_kilder_md_has_30_codes_in_five_groups(rows: list[KilderRow]) -> None:
    assert len(rows) == 30
    assert len({row.code for row in rows}) == 30
    assert list(dict.fromkeys(row.group for row in rows)) == [
        "Fagkilder og produsenter (teknikk og sikkerhet)",
        "Årstid og når man bør bruke fagfolk (kommersielle)",
        "Strøm og vei",
        "Standarder for verneutstyr",
        "Regler",
    ]


def test_kilder_md_row_keeps_cells_and_links(rows: list[KilderRow]) -> None:
    std = next(row for row in rows if row.code == "STD-17249")
    assert len(std.links) == 2
    assert std.links[0][1].startswith("https://www.dinmedia.de/")
    assert "Hva den viser" in std.cells


# --- sources.json ------------------------------------------------------------


def test_sources_match_kilder_md(sources: list[Source], rows: list[KilderRow]) -> None:
    assert source_problems(sources, rows) == []


def test_a_source_missing_a_field_fails(tmp_path: Path) -> None:
    raw = json.loads(load_text("sources.json"))
    del raw[0]["publisher"]
    (tmp_path / "sources.json").write_text(json.dumps(raw), encoding="utf-8")

    with pytest.raises(ValidationError, match="publisher"):
        load_sources(tmp_path)


@pytest.mark.parametrize(
    ("field", "value"),
    [
        ("url", "ftp://example.no/fil"),
        ("url", "ikke en adresse"),
        ("date", "13.12.2026"),
        ("date", "2026-12"),
        ("title", ""),
    ],
)
def test_a_source_with_a_bad_value_fails(field: str, value: str) -> None:
    raw = json.loads(load_text("sources.json"))[0]
    raw[field] = value

    with pytest.raises(ValidationError, match=field):
        Source.model_validate(raw)


def test_an_extra_field_fails() -> None:
    raw = json.loads(load_text("sources.json"))[0]
    raw["note"] = "x"

    with pytest.raises(ValidationError):
        Source.model_validate(raw)


def test_bad_json_fails(tmp_path: Path) -> None:
    (tmp_path / "sources.json").write_text("[{", encoding="utf-8")

    with pytest.raises(ValidationError):
        load_sources(tmp_path)


def test_unknown_id_is_reported(sources: list[Source], rows: list[KilderRow]) -> None:
    broken = [*sources, sources[0].model_copy(update={"id": "XYZ"})]

    assert "XYZ is not a code in kilder.md" in source_problems(broken, rows)


def test_code_without_entry_is_reported(
    sources: list[Source], rows: list[KilderRow]
) -> None:
    broken = [s for s in sources if s.id != "SVV"]

    assert source_problems(broken, rows) == ["SVV has no entry in sources.json"]


def test_duplicate_is_reported(sources: list[Source], rows: list[KilderRow]) -> None:
    broken = [*sources, sources[3]]

    assert source_problems(broken, rows) == [
        "HQ appears more than once in sources.json"
    ]


def test_wrong_order_is_reported(sources: list[Source], rows: list[KilderRow]) -> None:
    broken = [sources[1], sources[0], *sources[2:]]

    assert source_problems(broken, rows) == [
        "order differs from kilder.md: MSK comes where SK is expected"
    ]


def test_wrong_group_is_reported(sources: list[Source], rows: list[KilderRow]) -> None:
    broken = _replace(sources, "ELVIA", group="Strøm og vei (lagt til 2026-12-13)")

    problems = source_problems(broken, rows)
    assert len(problems) == 1
    assert problems[0].startswith("ELVIA: group")


def test_wrong_url_is_reported(sources: list[Source], rows: list[KilderRow]) -> None:
    bsi = "https://knowledge.bsigroup.com/products/safety-footwear-for-professional-use-additional-specifications"
    broken = _replace(sources, "STD-17249", url=bsi)

    assert source_problems(broken, rows) == [
        "STD-17249: url is not the first link in its kilder.md row"
    ]


@pytest.mark.parametrize(
    ("sid", "date"),
    [
        ("SK", "2020"),  # Dato cell is 2020-09-22
        ("ELVIA-T", "2026-12-13"),  # Dato cell is "uten dato, lest …"
        ("GRL", "2016-04-22"),  # no Dato column; not in the row
        ("STD-11393", "3815"),  # only inside "ssen3815" in the url
    ],
)
def test_date_not_from_the_row_is_reported(
    sources: list[Source], rows: list[KilderRow], sid: str, date: str
) -> None:
    problems = source_problems(_replace(sources, sid, date=date), rows)

    assert len(problems) == 1
    assert problems[0].startswith(f"{sid}: date")


def test_law_date_from_the_url_is_allowed(
    sources: list[Source], rows: list[KilderRow]
) -> None:
    assert source_problems(_replace(sources, "GRL", date=None), rows) == []
    assert source_problems(_replace(sources, "GRL", date="1961-06-16"), rows) == []


@pytest.mark.parametrize(
    ("sid", "update", "start"),
    [
        ("SK", {"title": "Anbefalt verneutstyr"}, "SK: title"),
        ("FK", {"publisher": "Felleskjøpet"}, "FK: publisher"),
        ("OSLO", {"title": "Felle tre i hagen"}, "OSLO: title"),
        ("GRL", {"title": "Grannel"}, "GRL: title"),  # cut mid-word
        ("OSLO", {"publisher": "Bergen kommune"}, "OSLO: publisher"),
        (
            "OSLO",
            {"title": "Oslo kommune: Felle eller beskjære tre på privat eiendom"},
            "OSLO: title still starts",
        ),
    ],
)
def test_title_and_publisher_not_from_the_row_are_reported(
    sources: list[Source],
    rows: list[KilderRow],
    sid: str,
    update: dict[str, object],
    start: str,
) -> None:
    problems = source_problems(_replace(sources, sid, **update), rows)

    assert len(problems) == 1
    assert problems[0].startswith(start)


# --- about.md ----------------------------------------------------------------

# Whole words, with inflections. "Felleklar" and "utrygt" are fine.
FORBIDDEN = [
    r"\bsertifikat\w*",
    r"\bgodkjen\w*",
    r"\bklar(?:e|t)?\b",
    r"\bklarert\b",
    r"\b(?:trygg|trygge|trygt)\b",
    r"\bok å felle\b",
]


def _normalise(text: str) -> str:
    """One space for any whitespace run, so a phrase may wrap across lines."""
    return re.sub(r"\s+", " ", text).casefold()


def forbidden_words(text: str) -> list[str]:
    normal = _normalise(text)
    return [pattern for pattern in FORBIDDEN if re.search(pattern, normal)]


# (what it says, a pattern that must match the text)
REQUIRED = [
    ("self-review by the project owner", r"prosjekteieren.*egenkontroll"),
    ("not a certified instructor", r"ingen sertifisert instruktør"),
    ("a passed quiz is not a kursbevis", r"bestått quiz.*ikke et kursbevis"),
    ("does not replace a course", r"erstatter ikke et motorsagkurs"),
    ("take a course even with experience", r"skogkurs.*også om du har erfaring"),
    ("study project, PRD §1", r"ibe160.*høgskolen i molde"),
]


@pytest.fixture(scope="module")
def about() -> str:
    return load_text("about.md")


def test_about_avoids_forbidden_words(about: str) -> None:
    assert forbidden_words(about) == []


@pytest.mark.parametrize(
    ("text", "caught"),
    [
        ("Felleklar viser at det er utrygt.", False),
        ("Dette er trygge grep.", True),
        ("Nå er det klart.", True),
        ("Det er OK å\nfelle treet.", True),
        ("Du får et Sertifikatbevis.", True),
        ("Utstyret er godkjente.", True),
    ],
)
def test_forbidden_word_check(text: str, caught: bool) -> None:
    assert bool(forbidden_words(text)) is caught


@pytest.mark.parametrize(("what", "pattern"), REQUIRED)
def test_about_says(about: str, what: str, pattern: str) -> None:
    assert re.search(pattern, _normalise(about)), what


def test_about_is_plain_paragraphs(about: str) -> None:
    block = re.compile(r"^\s*(#|>|[-*+]\s|\d+[.)]\s)")
    for line in about.splitlines():
        assert not block.match(line), line
