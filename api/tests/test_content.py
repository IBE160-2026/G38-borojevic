"""The single content validator (AR9).

One section per content file. Later stories add sections for quiz, safety
and test-scenario content, with their rules in content_rules.py.
"""

import json
import re
from dataclasses import replace
from pathlib import Path

import pytest
import yaml
from content_rules import (
    DOCS,
    ILLUSTRATION_COLORS,
    KeyValue,
    KilderRow,
    Kursplan,
    PlanStep,
    course_problems,
    forbidden_words,
    kursplan_problems,
    normalise,
    parse_kilder,
    parse_kursplan,
    question_bank_problems,
    question_coverage,
    source_problems,
    svg_problems,
)
from pydantic import ValidationError

from app.core.content import (
    CONTENT_DIR,
    CourseFileError,
    CourseStep,
    Question,
    QuestionBank,
    Source,
    load_course,
    load_question_bank,
    load_sources,
    load_text,
    parse_course_file,
)
from app.core.content import KeyValue as CourseKeyValue


@pytest.fixture(scope="module")
def rows() -> list[KilderRow]:
    return parse_kilder()


@pytest.fixture(scope="module")
def sources() -> list[Source]:
    return load_sources()


def _replace(sources: list[Source], sid: str, **update: object) -> list[Source]:
    return [s.model_copy(update=update) if s.id == sid else s for s in sources]


# --- docs/kilder.md parser ---------------------------------------------------


def test_kilder_md_has_40_codes_in_seven_groups(rows: list[KilderRow]) -> None:
    assert len(rows) == 40
    assert len({row.code for row in rows}) == 40
    assert list(dict.fromkeys(row.group for row in rows)) == [
        "Fagkilder og produsenter (teknikk og sikkerhet)",
        "Drivstoff",
        "Årstid og når man bør bruke fagfolk (kommersielle)",
        "Strøm og vei",
        "Førstehjelp og nødnummer",
        "Standarder for verneutstyr",
        "Regler",
    ]


def test_kilder_md_row_keeps_cells_and_links(rows: list[KilderRow]) -> None:
    std = next(row for row in rows if row.code == "STD-17249")
    assert len(std.links) == 2
    assert std.links[0][1].startswith("https://www.dinmedia.de/")
    assert "Hva den viser" in std.cells


def test_sf_points_to_the_live_page(rows: list[KilderRow]) -> None:
    sf = next(row for row in rows if row.code == "SF")
    assert sf.links[0][1] == (
        "https://www.statsforvalteren.no/innlandet/nyheter/2026/05/hule-eiker/"
    )
    assert sf.group == "Regler"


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

# The forbidden words (FORBIDDEN, forbidden_words) live in content_rules.py,
# so the kursplan rules below use the same list.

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
    assert re.search(pattern, normalise(about)), what


def test_about_is_plain_paragraphs(about: str) -> None:
    block = re.compile(r"^\s*(#|>|[-*+]\s|\d+[.)]\s)")
    for line in about.splitlines():
        assert not block.match(line), line


# --- docs/kursplan.md (Story 2.1) --------------------------------------------

# The FR-1 topics a step's "Tema (FR-1)" may name (PRD FR-1).
FR1_TOPICS = [
    "verneutstyr",
    "sagas sikkerhetsutstyr og kontroll før bruk",
    "sikker oppstart og kast",
    "drivstoff",
    "årstid",
    "vurdering av treet",
    "fallretning, fallsone og fluktvei",
    "felleskår, brytekant, hovedskjær og kiler",
    "når noe går galt, og når du skal stoppe og hente hjelp",
    "regler som kan gjelde",
]

# Every item the coverage table must map to a step (PRD FR-1 and FR-4). The
# labels must match the table's first column exactly.
REQUIRED_ITEMS = [
    *(f"Tema: {topic}" for topic in FR1_TOPICS),
    "Treet: helling",
    "Treet: råte",
    "Treet: vind",
    "Treet: hindringer",
    (
        "Sag: ikke bruk sagen hvis kjedebrems, gassperre, kjedefanger, "
        "høyrehåndsvern eller stoppkontroll mangler eller ikke virker"
    ),
    "Sag: test kjedebremsen før hver bruk",
    "Sag: start med kjedebremsen på, på bakken eller mellom bena",
    "Sag: kastsektoren er den øvre delen av sverdspissen",
    "Sag: aldri sag med spissen og aldri over skulderhøyde",
    "Drivstoff: stopp motoren og la den kjøle seg før fylling",
    "Drivstoff: gode kanner og ingen åpen ild",
    "Drivstoff: følg bruksanvisningen for blandingen",
    "Drivstoff: flytt sagen bort fra fyllestedet før start, som råd og uten fast avstand",
    "Årstid: sen høst og vinter er praktisk",
    "Årstid: sommer betyr hekketid og løv som skjuler råte",
    "Årstid: et farlig tre venter ikke på riktig årstid",
    "Verdi: felleskår ca. 70–80° åpent",
    "Verdi: felleskår ca. 20–25 % av diameteren dypt",
    "Verdi: felleskår minst 2/3 av diameteren bredt",
    "Verdi: brytekant minst 10 %, helst ikke over 15 %",
    (
        "Verdi: hovedskjær parallelt med felleskåret, i høyde med eller litt over "
        "underskjæret"
    ),
    "Verdi: kile eller fellespett før treet setter seg",
    "Verdi: to fluktveier ca. 45° skrått bakover",
    "Verdi: ingen andre i fallsonen (to trelengder)",
    "Prinsipp: ikke jobb alene",
    "Prinsipp: tenk smart",
    "Prinsipp: hode før muskler",
    "Formell opplæring: kurset viser til kurs med kursbevis",
    "FR-4: grannelova § 3",
    "FR-4: grannelova § 12",
    "FR-4: reguleringsplaner i kommunen",
    "FR-4: naturmangfoldloven § 6",
    "FR-4: naturmangfoldloven § 15 og hekketid",
    "FR-4: hule eiker",
    "FR-4: kantvegetasjon langs vassdrag",
    "FR-4: skogbrukslova",
    "FR-4: sjekk med kommunen",
    "FR-4: aldri lovlig, tillatt eller forbudt",
    "FR-4: opplæringsplikten gjelder arbeidstakere",
    "FR-4: kursbevis, aldri sertifikat",
    "FR-4: hekketid bare som lokalt eksempel",
    "FR-4: ingen norske skadetall",
]


@pytest.fixture(scope="module")
def plan() -> Kursplan:
    return parse_kursplan()


@pytest.fixture(scope="module")
def codes(rows: list[KilderRow]) -> set[str]:
    return {row.code for row in rows}


def _check(plan: Kursplan, codes: set[str]) -> list[str]:
    return kursplan_problems(plan, codes, REQUIRED_ITEMS, FR1_TOPICS)


def _with_step(plan: Kursplan, sid: str, **update: object) -> Kursplan:
    steps = tuple(replace(s, **update) if s.id == sid else s for s in plan.steps)
    return replace(plan, steps=steps)


def _mentions(problems: list[str], *parts: str) -> bool:
    return any(all(part in p for part in parts) for p in problems)


def test_kursplan_has_no_problems(plan: Kursplan, codes: set[str]) -> None:
    assert _check(plan, codes) == []


def test_kursplan_parser_reads_steps_and_coverage(plan: Kursplan) -> None:
    assert len(plan.steps) == 13
    first = plan.steps[0]
    assert (first.order, first.id, first.title) == (
        1,
        "step-verneutstyr",
        "Verneutstyr",
    )
    assert first.topics == ("verneutstyr",)
    assert first.key_values[0] == KeyValue("CE", "merket på alt verneutstyret")
    assert first.source_ids == ("SK", "FK", "STIHL")
    assert first.distance == "Figur"
    assert first.illustration and first.alt and first.content
    assert plan.steps[7].topics == (
        "felleskår, brytekant, hovedskjær og kiler",
        "fallretning, fallsone og fluktvei",
    )
    assert dict(plan.coverage)["Tema: drivstoff"] == ("step-drivstoff",)


def test_kursplan_unknown_source_names_step_and_code(
    plan: Kursplan, codes: set[str]
) -> None:
    first = plan.steps[0]
    broken = _with_step(plan, first.id, source_ids=(*first.source_ids, "XYZ"))

    assert _mentions(_check(broken, codes), "step-verneutstyr", "XYZ")


def test_kursplan_gap_in_order_is_reported(plan: Kursplan, codes: set[str]) -> None:
    steps = list(plan.steps)
    steps[2] = replace(steps[2], order=4)
    problems = _check(replace(plan, steps=tuple(steps)), codes)

    assert _mentions(problems, "not contiguous")


@pytest.mark.parametrize("bad", ["Step_1", "step-", "steg-verneutstyr", ""])
def test_kursplan_bad_id_is_reported(plan: Kursplan, codes: set[str], bad: str) -> None:
    broken = _with_step(plan, "step-verneutstyr", id=bad)

    assert _mentions(_check(broken, codes), "ring 1", f"{bad!r}", "step-<slug>")


def test_kursplan_duplicate_id_is_reported(plan: Kursplan, codes: set[str]) -> None:
    broken = _with_step(plan, "step-arstid-og-vaer", id="step-drivstoff")

    assert _mentions(_check(broken, codes), "step-drivstoff", "more than one step")


@pytest.mark.parametrize("count", [0, 4])
def test_kursplan_key_value_count_is_reported(
    plan: Kursplan, codes: set[str], count: int
) -> None:
    values = tuple(KeyValue(f"{i}", "en bildetekst") for i in range(count))
    broken = _with_step(plan, "step-drivstoff", key_values=values)

    assert _mentions(_check(broken, codes), "step-drivstoff", f"has {count} key values")


def test_kursplan_bad_distance_is_reported(plan: Kursplan, codes: set[str]) -> None:
    broken = _with_step(plan, "step-drivstoff", distance="Oversikt")

    assert _mentions(_check(broken, codes), "step-drivstoff", "'Oversikt'")


def test_kursplan_same_distance_twice_in_a_row_is_reported(
    plan: Kursplan, codes: set[str]
) -> None:
    broken = _with_step(plan, "step-sagas-sikkerhetsutstyr", distance="Figur")

    assert _mentions(
        _check(broken, codes), "step-sagas-sikkerhetsutstyr", "same distance"
    )


def test_kursplan_missing_coverage_row_is_reported(
    plan: Kursplan, codes: set[str]
) -> None:
    item = "Prinsipp: tenk smart"
    broken = replace(plan, coverage=tuple(r for r in plan.coverage if r[0] != item))

    assert _check(broken, codes) == [f"coverage: {item!r} has no row"]


def test_kursplan_coverage_to_a_missing_step_is_reported(
    plan: Kursplan, codes: set[str]
) -> None:
    item = "Tema: drivstoff"
    coverage = tuple(
        (label, ("step-finnes-ikke",)) if label == item else (label, ids)
        for label, ids in plan.coverage
    )
    problems = _check(replace(plan, coverage=coverage), codes)

    assert problems == [
        f"coverage: {item!r} points to step-finnes-ikke, which is not a step"
    ]


def test_kursplan_coverage_row_without_steps_is_reported(
    plan: Kursplan, codes: set[str]
) -> None:
    item = "FR-4: skogbrukslova"
    coverage = tuple(
        (label, ()) if label == item else (label, ids) for label, ids in plan.coverage
    )

    assert _mentions(_check(replace(plan, coverage=coverage), codes), item, "no step")


@pytest.mark.parametrize("count", [9, 15])
def test_kursplan_step_count_outside_10_to_14_fails(
    plan: Kursplan, codes: set[str], count: int
) -> None:
    steps = list(plan.steps[:count])
    while len(steps) < count:
        n = len(steps) + 1
        steps.append(replace(plan.steps[0], order=n, id=f"step-ekstra-{n}"))

    problems = _check(replace(plan, steps=tuple(steps)), codes)

    assert _mentions(problems, f"has {count} steps", "10–14")


@pytest.mark.parametrize(
    ("update", "field"),
    [
        ({"key_values": (KeyValue("CE", "det er trygt"),)}, "key value 1 caption"),
        ({"title": "Du er klar"}, "title"),
        ({"alt": "Godkjent utstyr"}, "alt idea"),
        ({"illustration": "Kari med sertifikat"}, "illustration"),
    ],
)
def test_kursplan_forbidden_word_names_the_field(
    plan: Kursplan, codes: set[str], update: dict[str, object], field: str
) -> None:
    broken = _with_step(plan, "step-verneutstyr", **update)

    assert _mentions(_check(broken, codes), "step-verneutstyr", field, "forbidden")


def test_kursplan_exclamation_mark_is_reported(plan: Kursplan, codes: set[str]) -> None:
    broken = _with_step(plan, "step-verneutstyr", title="Verneutstyr!")

    assert _mentions(_check(broken, codes), "title", "exclamation mark")


@pytest.mark.parametrize("text", ["Gå 3 m unna før du starter.", "Gå 3 meter unna."])
def test_kursplan_3_m_is_reported(plan: Kursplan, codes: set[str], text: str) -> None:
    step = next(s for s in plan.steps if s.id == "step-drivstoff")
    broken = _with_step(plan, step.id, content=(*step.content, f"{text} (HQ-440)"))

    assert _mentions(_check(broken, codes), "step-drivstoff", "3 m distance")


@pytest.mark.parametrize("title", ["Målt 1,3 m over bakken", "3 cm", "13 m", "3 timer"])
def test_kursplan_other_numbers_are_not_3_m(title: str) -> None:
    alone = Kursplan(steps=(PlanStep(order=1, title=title),))
    problems = kursplan_problems(alone, set(), [], FR1_TOPICS)

    assert not _mentions(problems, "3 m distance")


def test_kursplan_40_m_without_elvia_is_reported(
    plan: Kursplan, codes: set[str]
) -> None:
    step = next(s for s in plan.steps if s.id == "step-nar-du-ikke-skal-felle-selv")
    values = (KeyValue("40 m", "hold avstand fra strømledninger"), step.key_values[1])
    broken = _with_step(plan, step.id, key_values=values)

    assert _mentions(
        _check(broken, codes), step.id, "key value 1", "40 m without Elvia"
    )


def test_kursplan_content_without_codes_is_reported(
    plan: Kursplan, codes: set[str]
) -> None:
    step = next(s for s in plan.steps if s.id == "step-drivstoff")
    broken = _with_step(plan, step.id, content=(*step.content, "Fyll i skyggen."))

    assert _mentions(_check(broken, codes), "step-drivstoff", "does not end with")


def test_kursplan_content_code_outside_sourceids_is_reported(
    plan: Kursplan, codes: set[str]
) -> None:
    step = next(s for s in plan.steps if s.id == "step-drivstoff")
    broken = _with_step(plan, step.id, content=(*step.content, "Noe nytt. (GRL)"))

    assert _mentions(_check(broken, codes), "cites GRL", "not in its sourceIds")


def test_kursplan_unused_sourceid_is_reported(plan: Kursplan, codes: set[str]) -> None:
    step = next(s for s in plan.steps if s.id == "step-drivstoff")
    broken = _with_step(plan, step.id, source_ids=(*step.source_ids, "GRL"))

    assert _mentions(_check(broken, codes), "sourceId GRL is not cited")


@pytest.mark.parametrize(
    ("update", "message"),
    [
        ({"title": ""}, "title is empty"),
        ({"topics": ()}, "has no FR-1 topic"),
        ({"topics": ("sagkunnskap",)}, "'sagkunnskap' is not an FR-1 topic"),
        ({"key_values": (KeyValue("", "en bildetekst"),)}, "key value 1 needs"),
        ({"key_values": (KeyValue("CE", ""),)}, "key value 1 needs"),
        ({"illustration": ""}, "has no illustration line"),
        ({"alt": ""}, "has no text alternative idea"),
        ({"content": ()}, "has no content"),
    ],
)
def test_kursplan_missing_or_bad_step_field_is_reported(
    plan: Kursplan, codes: set[str], update: dict[str, object], message: str
) -> None:
    broken = _with_step(plan, "step-verneutstyr", **update)

    assert _mentions(_check(broken, codes), "step-verneutstyr", message)


def test_kursplan_citation_that_is_not_a_code_is_reported(
    plan: Kursplan, codes: set[str]
) -> None:
    step = next(s for s in plan.steps if s.id == "step-felleskar")
    broken = _with_step(plan, step.id, content=(*step.content, "Noe. (HQ-STRY)"))

    assert _mentions(
        _check(broken, codes), "step-felleskar", "'HQ-STRY'", "not a kilder.md code"
    )


def test_kursplan_prd_citation_is_accepted(plan: Kursplan, codes: set[str]) -> None:
    step = next(s for s in plan.steps if s.id == "step-felleskar")
    broken = _with_step(plan, step.id, content=(*step.content, "Noe. (PRD FR-4)"))

    assert _check(broken, codes) == []


@pytest.mark.parametrize(
    "text", ["Fellingen er lovlig.", "Det er ulovlig.", "Det er tillatt.", "Forbudt."]
)
def test_kursplan_legal_word_is_reported(
    plan: Kursplan, codes: set[str], text: str
) -> None:
    step = next(s for s in plan.steps if s.id == "step-regler")
    broken = _with_step(plan, step.id, content=(*step.content, f"{text} (GRL)"))

    assert _mentions(_check(broken, codes), "step-regler", "legal word", "FR-4")


def test_kursplan_duplicate_coverage_row_is_reported(
    plan: Kursplan, codes: set[str]
) -> None:
    broken = replace(plan, coverage=(*plan.coverage, plan.coverage[0]))

    assert _check(broken, codes) == [
        f"coverage: {plan.coverage[0][0]!r} has more than one row"
    ]


def test_kursplan_coverage_label_not_required_is_reported(
    plan: Kursplan, codes: set[str]
) -> None:
    extra = ("Ekstra punkt", ("step-drivstoff",))
    broken = replace(plan, coverage=(*plan.coverage, extra))

    assert _check(broken, codes) == ["coverage: 'Ekstra punkt' is not a required item"]


def test_kursplan_tema_row_to_a_step_without_the_topic_is_reported(
    plan: Kursplan, codes: set[str]
) -> None:
    item = "Tema: drivstoff"
    coverage = tuple(
        (label, ("step-verneutstyr",)) if label == item else (label, ids)
        for label, ids in plan.coverage
    )

    assert _check(replace(plan, coverage=coverage), codes) == [
        f"coverage: {item!r} points to step-verneutstyr, whose Tema leaves it out"
    ]


# A minimal, well-formed ring for the parser tests below.
_RING_MD = """## Kursstegene

### Ring 1 · Verneutstyr
- **id:** `step-verneutstyr`
- **Tema (FR-1):** verneutstyr
- **Nøkkelverdier:**
  - `CE`: merket på alt verneutstyret
- **sourceIds:** `SK`
- **Avstand:** Figur
- **Illustrasjon:** Kari i verneutstyr.
- **Tekstalternativ (idé):** Kari i verneutstyr.
- **Innhold:**
  - Alt verneutstyret skal være CE-merket. (SK)
"""


def _parse(tmp_path: Path, text: str) -> Kursplan:
    path = tmp_path / "kursplan.md"
    path.write_text(text, encoding="utf-8")
    return parse_kursplan(path)


def test_kursplan_parser_well_formed_ring_has_nothing_unparsed(tmp_path: Path) -> None:
    plan = _parse(tmp_path, _RING_MD)

    assert plan.unparsed == ()
    assert len(plan.steps) == 1


@pytest.mark.parametrize(
    ("change", "message"),
    [
        (
            lambda t: t + "\n### Ring 2 Verneutstyr igjen\n- **Avstand:** Kart\n",
            "is not '### Ring N · Title'",
        ),
        (lambda t: t + "- **Farge:** grønn\n", "unknown field 'Farge'"),
        (lambda t: t + "- **Avstand:** Kart\n", "field 'Avstand' appears twice"),
        (lambda t: t + "Løs tekst i ringen.\n", "not a field or a sub-bullet"),
        (
            lambda t: t.replace(
                "- **Avstand:** Figur\n", "- **Avstand:** Figur\n  - Kart\n"
            ),
            "sub-bullet under 'Avstand', which takes no list",
        ),
    ],
)
def test_kursplan_parser_reports_malformed_lines(
    tmp_path: Path, codes: set[str], change, message: str
) -> None:
    plan = _parse(tmp_path, change(_RING_MD))

    assert _mentions(list(plan.unparsed), message)
    assert _mentions(_check(plan, codes), message)


def test_kursplan_parser_bad_heading_does_not_overwrite_the_ring_before(
    tmp_path: Path,
) -> None:
    plan = _parse(
        tmp_path, _RING_MD + "\n### Ring 2 uten skille\n- **Avstand:** Kart\n"
    )

    assert plan.steps[0].distance == "Figur"


def test_kursplan_parser_repeated_field_keeps_the_first(tmp_path: Path) -> None:
    plan = _parse(tmp_path, _RING_MD + "- **Innhold:**\n  - Mer. (SK)\n")

    assert plan.steps[0].content == (
        "Alt verneutstyret skal være CE-merket. (SK)",
        "Mer. (SK)",
    )


# --- content/course/*.md (Story 2.2) -----------------------------------------


@pytest.fixture(scope="module")
def course() -> list[CourseStep]:
    return load_course()


@pytest.fixture(scope="module")
def ring1(course: list[CourseStep]) -> CourseStep:
    return next(step for step in course if step.id == "step-verneutstyr")


def _course_check(
    steps: list[CourseStep],
    codes: set[str],
    plan: Kursplan,
    content_dir: Path = CONTENT_DIR,
) -> list[str]:
    return course_problems(steps, codes, content_dir, plan)


def _ring1_with(ring1: CourseStep, **update: object) -> list[CourseStep]:
    return [ring1.model_copy(update=update)]


def test_course_has_no_problems(
    course: list[CourseStep], codes: set[str], plan: Kursplan
) -> None:
    assert _course_check(course, codes, plan) == []


# (step id, what it says, a pattern searched in normalise(body)). The patterns
# follow the wording in docs/kursplan.md (Story 2.5). "[^.]*" keeps a match
# inside one sentence. If a reworded sentence stops matching, move the wording
# back toward the plan instead of loosening the pattern.
COURSE_SAYS = [
    ("step-sagas-sikkerhetsutstyr", "names the chain brake", r"kjedebrems"),
    ("step-sagas-sikkerhetsutstyr", "names the throttle lockout", r"gassperre"),
    ("step-sagas-sikkerhetsutstyr", "names the chain catcher", r"kjedefanger"),
    ("step-sagas-sikkerhetsutstyr", "names the right-hand guard", r"høyrehåndsvern"),
    ("step-sagas-sikkerhetsutstyr", "names the stop switch", r"stoppkontroll"),
    (
        "step-sagas-sikkerhetsutstyr",
        "names the 5 parts in one list",
        (
            r"5 sikkerhetsdeler: kastvern med kjedebrems, gassperre, kjedefanger, "
            r"høyrehåndsvern og stoppkontroll"
        ),
    ),
    (
        "step-sagas-sikkerhetsutstyr",
        "do not use the saw if a part is missing or does not work",
        r"ikke bruk sagen[^.]*mangler eller ikke virker",
    ),
    (
        "step-sagas-sikkerhetsutstyr",
        "check before each use",
        r"kontroller sagen på 3 måter før hver bruk",
    ),
    (
        "step-sagas-sikkerhetsutstyr",
        "check 2 tests the chain brake",
        r"kontroll 2, kjedebremsen virker",
    ),
    ("step-oppstart-og-kast", "start with the chain brake on", r"kjedebremsen på"),
    ("step-oppstart-og-kast", "start on the ground", r"på bakken"),
    ("step-oppstart-og-kast", "or between the legs", r"mellom bena"),
    (
        "step-oppstart-og-kast",
        "the kickback zone is the upper part of the bar tip",
        r"kastsektoren er den øvre delen av sverdspissen",
    ),
    ("step-oppstart-og-kast", "never cut with the tip", r"aldri sverdspissen"),
    (
        "step-oppstart-og-kast",
        "never above shoulder height",
        r"aldri over skulderhøyde",
    ),
    (
        "step-drivstoff",
        "stop the engine and let it cool",
        r"stopp motoren[^.]*kjøle seg",
    ),
    ("step-drivstoff", "cans of good quality", r"kanner av god kvalitet"),
    ("step-drivstoff", "never an open flame", r"aldri åpen ild"),
    ("step-drivstoff", "follow the manual for the mix", r"følg bruksanvisningen"),
    (
        "step-drivstoff",
        "move the saw away before starting, with no distance",
        r"flytt sagen bort[^.]*før du starter",
    ),
    ("step-arstid-og-vaer", "late autumn and winter", r"sen høst og vinter"),
    ("step-arstid-og-vaer", "birds nest in spring and summer", r"hekker"),
    ("step-arstid-og-vaer", "foliage can hide rot", r"løvet skjule råte"),
    (
        "step-arstid-og-vaer",
        "a dangerous tree does not wait",
        r"farlig tre[^.]*venter ikke",
    ),
    ("step-vurder-treet", "lean", r"\bhelling"),
    ("step-vurder-treet", "rot", r"\bråte\b"),
    ("step-vurder-treet", "wind", r"\bvind\b"),
    ("step-vurder-treet", "obstacles", r"\bhindringer\b"),
    # Story 2.6, rings 7–13.
    (
        "step-fallsone-og-fluktvei",
        "two escape routes about 45° diagonally backward",
        r"to fluktveier, ca\. 45° skrått bakover",
    ),
    (
        "step-fallsone-og-fluktvei",
        "nobody else closer than 2 tree lengths",
        r"ingen andre skal være nærmere enn 2 trelengder",
    ),
    (
        "step-fallsone-og-fluktvei",
        "2 tree lengths in every case",
        r"2 trelengder i alle tilfeller",
    ),
    ("step-fallsone-og-fluktvei", "never straight back", r"aldri rett bakover"),
    ("step-felleskar", "about 70–80° open", r"ca\. 70–80° åpent"),
    (
        "step-felleskar",
        "about 20–25 % of the diameter deep",
        r"ca\. 20–25 % av diameteren dypt",
    ),
    (
        "step-felleskar",
        "at least 2/3 of the diameter wide",
        r"minst 2/3 av diameteren bredt",
    ),
    (
        "step-brytekant-og-hovedskjaer",
        "hinge at least 10 %, preferably not over 15 %",
        r"minst 10 % og helst ikke over 15 % av diameteren",
    ),
    (
        "step-brytekant-og-hovedskjaer",
        "back cut parallel, level with or slightly above the notch floor",
        (
            r"hovedskjæret skal være parallelt med felleskåret, "
            r"i høyde med eller litt over underskjæret"
        ),
    ),
    (
        "step-brytekant-og-hovedskjaer",
        "wedge or felling lever before the tree settles",
        r"kile eller fellespett før treet kan sette seg",
    ),
    ("step-nar-noe-gar-galt", "the 4 never rules", r"4 ting du aldri gjør"),
    (
        "step-nar-noe-gar-galt",
        "the 4 never rules in one list",
        (
            r"4 ting du aldri gjør: fell et annet tre over det, prøv å felle et tre "
            r"som allerede er felt, arbeid i faresonen under det, eller gå fra det "
            r"uten å merke området"
        ),
    ),
    (
        "step-nar-noe-gar-galt",
        "never fell another tree over it",
        r"fell et annet tre over det",
    ),
    (
        "step-nar-noe-gar-galt",
        "never work in the danger zone under it",
        r"arbeid i faresonen under det",
    ),
    ("step-nar-noe-gar-galt", "never leave without marking", r"uten å merke området"),
    (
        "step-nar-noe-gar-galt",
        "mark the area and ask for help",
        r"merk området og be om hjelp",
    ),
    (
        "step-nar-noe-gar-galt",
        "if unsure, ask an expert",
        r"er du usikker, rådfør deg med en ekspert",
    ),
    (
        "step-nar-du-ikke-skal-felle-selv",
        "near a power line: do not do it yourself, contact the grid owner",
        r"strømledning, skal du ikke gjøre jobben selv\. kontakt netteieren",
    ),
    ("step-nar-du-ikke-skal-felle-selv", "40 m only as Elvia's", r"elvia[^.]*40 m"),
    (
        "step-nar-du-ikke-skal-felle-selv",
        "the hollow-oak quote",
        r"«ikke uten videre»",
    ),
    (
        "step-regler",
        "rules may apply, check with the kommune",
        r"regler kan gjelde[^.]*sjekke med kommunen",
    ),
    ("step-regler", "grannelova § 3", r"grannelova § 3"),
    ("step-regler", "grannelova § 12", r"grannelova § 12"),
    ("step-regler", "zoning plans", r"reguleringsplanen"),
    ("step-regler", "naturmangfoldloven § 6", r"naturmangfoldloven § 6"),
    (
        "step-regler",
        "naturmangfoldloven § 15 as avoid needless harm",
        r"naturmangfoldloven § 15: unngå unødig skade på reir",
    ),
    ("step-regler", "no national nesting period", r"ingen nasjonal hekketid"),
    (
        "step-regler",
        "Bærum's nesting period",
        r"bærum[^.]*1\. april–1\. august",
    ),
    ("step-regler", "as a local example", r"lokalt eksempel"),
    ("step-regler", "riparian vegetation", r"vegetasjonsbelte"),
    ("step-regler", "hollow oaks", r"hule eiker"),
    ("step-regler", "skogbrukslova", r"skogbrukslova"),
    ("step-regler", "check with the kommune", r"sjekk med kommunen før du feller"),
    ("step-ikke-alene-og-veien-videre", "ikke jobb alene", r"ikke jobb alene"),
    ("step-ikke-alene-og-veien-videre", "tenk smart", r"tenk smart"),
    ("step-ikke-alene-og-veien-videre", "hode før muskler", r"hode før muskler"),
    ("step-ikke-alene-og-veien-videre", "take a course", r"ta kurs"),
    ("step-ikke-alene-og-veien-videre", "kursbevis", r"du får kursbevis"),
    (
        "step-ikke-alene-og-veien-videre",
        "the training duty applies to employees",
        r"kravet gjelder arbeidstakere",
    ),
    (
        "step-ikke-alene-og-veien-videre",
        "Felleklar is not a course",
        r"felleklar er ikke et kurs",
    ),
]


@pytest.mark.parametrize(("step_id", "what", "pattern"), COURSE_SAYS)
def test_course_step_says(
    course: list[CourseStep], step_id: str, what: str, pattern: str
) -> None:
    step = next((s for s in course if s.id == step_id), None)
    assert step is not None, f"{step_id} has no course file"
    assert re.search(pattern, normalise(step.body)), f"{step.slug}.md: {what}"


# (step id, what it must not say, a pattern that must not match normalise(body)).
# The plan leaves the 3 m refuelling distance out on purpose, and the course
# gives no injury statistics (docs/kursplan.md, ring 3 and 4).
COURSE_NEVER_SAYS = [
    (
        "step-drivstoff",
        "a distance to move the saw",
        r"\d+(?:[.,]\d+)?\s*(?:m|meter|metre)\b|\bmeter\b",
    ),
    ("step-oppstart-og-kast", "a percentage", r"\d\s*%|\bprosent\b"),
    ("step-oppstart-og-kast", "the author's note on injury figures", r"skadetall"),
    # Story 2.6: no way to free a hung-up tree, no exemption for private
    # persons and no national nesting period. Injury figures are checked in
    # every step by test_course_gives_no_injury_figures.
    (
        "step-nar-noe-gar-galt",
        "a freeing technique",
        (
            r"\bvendekrok|\bvendehake|\bvinsj|\btalje|\bklatr|\btau\b"
            r"|\bkapp\w* (?:det|stammen|støttetreet)"
        ),
    ),
    (
        "step-ikke-alene-og-veien-videre",
        "private persons exempt",
        r"privatperson|unnta\w*|unntak\w*",
    ),
    (
        "step-regler",
        "a national nesting period",
        (
            r"nasjonal hekketid (?:er|gjelder|varer)"
            r"|hekketiden (?:er|varer|gjelder)[^.]*\d|hekketid[^.]*hele landet"
        ),
    ),
]


@pytest.mark.parametrize(("step_id", "what", "pattern"), COURSE_NEVER_SAYS)
def test_course_step_never_says(
    course: list[CourseStep], step_id: str, what: str, pattern: str
) -> None:
    step = next((s for s in course if s.id == step_id), None)
    assert step is not None, f"{step_id} has no course file"
    found = re.search(pattern, normalise(step.body))
    assert found is None, f"{step.slug}.md: has {what}: {found.group(0)!r}"


# The course gives no injury statistics in any step (docs/kursplan.md, FR-4).
_INJURY_FIGURES = re.compile(
    r"skadetall|\d+\s*(?:\w+\s+)?(?:døds\w*|ulykke\w*|skade\w*|skadd\w*|omkom\w*)"
)


@pytest.mark.parametrize("step", load_course(), ids=lambda step: step.id)
def test_course_gives_no_injury_figures(step: CourseStep) -> None:
    found = _INJURY_FIGURES.search(normalise(step.body))
    assert found is None, f"{step.slug}.md: has injury figures: {found.group(0)!r}"


def _svg_drawing(text: str) -> str:
    """The SVG without comments and whitespace: what is actually drawn."""
    return re.sub(r"<!--.*?-->|\s+", "", text, flags=re.DOTALL)


def test_course_illustrations_are_distinct(course: list[CourseStep]) -> None:
    paths = [step.illustration for step in course]
    assert len(set(paths)) == len(paths), f"illustration used twice: {paths}"

    seen: dict[str, str] = {}
    for path in sorted(paths):
        drawing = _svg_drawing((CONTENT_DIR / path).read_text(encoding="utf-8"))
        assert drawing not in seen, f"{path} draws the same as {seen[drawing]}"
        seen[drawing] = path


def test_course_follows_the_plan_order(
    course: list[CourseStep], plan: Kursplan
) -> None:
    ids = [step.id for step in sorted(course, key=lambda step: step.order)]

    assert ids == [step.id for step in plan.steps[: len(ids)]]


def _unwritten_plan_steps(course: list[CourseStep], plan: Kursplan) -> list[str]:
    """Plan step ids with no course file (Story 2.6: the whole plan is written)."""
    written = {step.id for step in course}
    return [step.id for step in plan.steps if step.id not in written]


def _unwritten_coverage(course: list[CourseStep], plan: Kursplan) -> list[str]:
    """Coverage rows that point to a step with no course file, as 'row -> id'."""
    written = {step.id for step in course}
    return [
        f"{label!r} -> {sid}"
        for label, ids in plan.coverage
        for sid in ids
        if sid not in written
    ]


def test_the_whole_plan_is_written(course: list[CourseStep], plan: Kursplan) -> None:
    missing = _unwritten_plan_steps(course, plan)
    assert missing == [], f"plan steps with no course file: {missing}"

    written = [step.id for step in sorted(course, key=lambda step: step.order)]
    assert written == [step.id for step in plan.steps]


def test_coverage_points_to_written_steps(
    course: list[CourseStep], plan: Kursplan
) -> None:
    unwritten = _unwritten_coverage(course, plan)
    assert unwritten == [], f"coverage rows point to unwritten steps: {unwritten}"


def test_a_plan_ring_with_no_course_file_is_named(
    course: list[CourseStep], plan: Kursplan
) -> None:
    without = [step for step in course if step.id != "step-regler"]

    assert _unwritten_plan_steps(without, plan) == ["step-regler"]
    unwritten = _unwritten_coverage(without, plan)
    assert "'FR-4: grannelova § 3' -> step-regler" in unwritten
    assert all(row.endswith("-> step-regler") for row in unwritten)


def test_course_loader_reads_ring_1(
    course: list[CourseStep], ring1: CourseStep
) -> None:
    files = sorted((CONTENT_DIR / "course").glob("*.md"))
    assert len(course) == len(files)
    first = ring1
    assert (first.slug, first.id, first.order, first.title) == (
        "verneutstyr",
        "step-verneutstyr",
        1,
        "Verneutstyr",
    )
    assert first.illustration == "images/verneutstyr.svg"
    assert first.sourceIds == ["SK", "FK", "STIHL"]
    assert [kv.value for kv in first.keyValues] == ["CE", "Visir"]
    assert first.body.startswith("Når du bruker motorsag")
    assert "---" not in first.body


def test_course_unknown_source_names_file_and_code(
    ring1: CourseStep, codes: set[str], plan: Kursplan
) -> None:
    problems = _course_check(_ring1_with(ring1, sourceIds=["SK", "XYZ"]), codes, plan)

    assert _mentions(problems, "verneutstyr.md", "XYZ", "not a code")


def test_course_duplicate_source_id_is_reported(
    ring1: CourseStep, codes: set[str], plan: Kursplan
) -> None:
    broken = _ring1_with(ring1, sourceIds=["SK", "SK", "FK", "STIHL"])

    assert _course_check(broken, codes, plan) == [
        "verneutstyr.md: sourceId SK is listed more than once"
    ]


def test_course_image_name_must_match_the_disk_exactly(
    tmp_path: Path, ring1: CourseStep, codes: set[str], plan: Kursplan
) -> None:
    (tmp_path / "images").mkdir()
    svg = (CONTENT_DIR / "images" / "verneutstyr.svg").read_text(encoding="utf-8")
    (tmp_path / "images" / "verneutstyr.svg").write_text(svg, encoding="utf-8")
    broken = _ring1_with(ring1, illustration="images/Verneutstyr.svg")

    assert _course_check(broken, codes, plan, tmp_path) == [
        "verneutstyr.md: illustration images/Verneutstyr.svg does not exist in content/"
    ]


def test_course_empty_source_ids_is_reported(
    ring1: CourseStep, codes: set[str], plan: Kursplan
) -> None:
    problems = _course_check(_ring1_with(ring1, sourceIds=[]), codes, plan)

    assert _mentions(problems, "verneutstyr.md", "has no sourceIds")


def test_course_missing_image_names_file_and_path(
    ring1: CourseStep, codes: set[str], plan: Kursplan
) -> None:
    broken = _ring1_with(ring1, illustration="images/nope.svg")

    assert _mentions(
        _course_check(broken, codes, plan),
        "verneutstyr.md",
        "images/nope.svg",
        "does not exist",
    )


@pytest.mark.parametrize(
    "path",
    [
        "../x.svg",
        "x.svg",
        "images/../x.svg",
        "/images/x.svg",
        "images/x.png",
        "images/bjørk.svg",
    ],
)
def test_course_image_outside_images_is_rejected(
    ring1: CourseStep, codes: set[str], plan: Kursplan, path: str
) -> None:
    broken = _ring1_with(ring1, illustration=path)

    assert _mentions(
        _course_check(broken, codes, plan), "verneutstyr.md", "not an .svg path"
    )


@pytest.mark.parametrize("alt", ["", "  "])
def test_course_empty_alt_is_reported(
    ring1: CourseStep, codes: set[str], plan: Kursplan, alt: str
) -> None:
    broken = _ring1_with(ring1, illustrationAlt=alt)

    assert _mentions(
        _course_check(broken, codes, plan), "verneutstyr.md", "illustrationAlt is empty"
    )


@pytest.mark.parametrize(
    ("orders", "listed"),
    [([1, 1], "[1, 1]"), ([1, 3], "[1, 3]"), ([2], "[2]")],
)
def test_course_bad_order_is_reported(
    ring1: CourseStep, codes: set[str], plan: Kursplan, orders: list[int], listed: str
) -> None:
    steps = [
        ring1.model_copy(update={"order": order, "slug": f"kopi-{i}"})
        for i, order in enumerate(orders)
    ]

    assert _mentions(_course_check(steps, codes, plan), "course order", listed)


@pytest.mark.parametrize("bad", ["Step_1", "step-", "step-annet", "steg-verneutstyr"])
def test_course_bad_id_is_reported(
    ring1: CourseStep, codes: set[str], plan: Kursplan, bad: str
) -> None:
    problems = _course_check(_ring1_with(ring1, id=bad), codes, plan)

    assert _mentions(problems, "verneutstyr.md", f"{bad!r}", "step-verneutstyr")


def test_course_duplicate_id_is_reported(
    ring1: CourseStep, codes: set[str], plan: Kursplan
) -> None:
    copy = ring1.model_copy(update={"order": 2, "slug": "kopi"})

    assert _mentions(
        _course_check([ring1, copy], codes, plan),
        "step-verneutstyr",
        "more than one course file",
    )


@pytest.mark.parametrize("count", [0, 4])
def test_course_key_value_count_is_reported(
    ring1: CourseStep, codes: set[str], plan: Kursplan, count: int
) -> None:
    values = [CourseKeyValue(value="CE", caption="merket") for _ in range(count)]
    broken = _ring1_with(ring1, keyValues=values)

    assert _mentions(
        _course_check(broken, codes, plan), "verneutstyr.md", f"has {count} key values"
    )


def test_course_value_not_in_body_names_the_value(
    ring1: CourseStep, codes: set[str], plan: Kursplan
) -> None:
    broken = _ring1_with(ring1, body=ring1.body.replace("CE-merket", "merket"))

    assert _mentions(
        _course_check(broken, codes, plan), "verneutstyr.md", "'CE'", "not in the body"
    )


def test_course_value_is_matched_case_insensitively(
    ring1: CourseStep, codes: set[str], plan: Kursplan
) -> None:
    broken = _ring1_with(ring1, body=ring1.body.replace("Visir", "visir"))

    assert _course_check(broken, codes, plan) == []


@pytest.mark.parametrize(
    ("update", "field"),
    [
        ({"title": "Hjelm"}, "title"),
        ({"order": 2}, "order 2 is not ring 1"),
        (
            {
                "keyValues": [
                    CourseKeyValue(value="Visir", caption="eller vernebriller"),
                    CourseKeyValue(value="CE", caption="merket"),
                ]
            },
            "keyValues values",
        ),
        (
            {
                "keyValues": [
                    CourseKeyValue(value="CE", caption="merket på hjelmen"),
                    CourseKeyValue(value="Visir", caption="eller vernebriller, alltid"),
                ]
            },
            "keyValues captions",
        ),
        ({"sourceIds": ["SK", "FK"]}, "sourceIds"),
        ({"sourceIds": ["FK", "SK", "STIHL"]}, "sourceIds"),
        ({"id": "step-hjelm", "slug": "hjelm"}, "not a step in kursplan.md"),
    ],
)
def test_course_step_not_in_the_plan_names_the_field(
    ring1: CourseStep,
    codes: set[str],
    plan: Kursplan,
    update: dict[str, object],
    field: str,
) -> None:
    problems = _course_check(_ring1_with(ring1, **update), codes, plan)

    assert _mentions(problems, field)


@pytest.mark.parametrize(
    "cited", ["(SK)", "(SK, FK)", "(SK; FK)", "(SK og FK)", "(HQ, PRD FR-4)"]
)
def test_course_body_with_citation_codes_is_reported(
    ring1: CourseStep, codes: set[str], plan: Kursplan, cited: str
) -> None:
    broken = _ring1_with(ring1, body=f"{ring1.body} {cited}")

    assert _mentions(
        _course_check(broken, codes, plan), "verneutstyr.md", f"cites {cited}"
    )


@pytest.mark.parametrize("text", ["(for eksempel en hjelm)", "(hjelm og visir)"])
def test_course_body_parentheses_without_codes_are_fine(
    ring1: CourseStep, codes: set[str], plan: Kursplan, text: str
) -> None:
    broken = _ring1_with(ring1, body=f"{ring1.body} {text}")

    assert _course_check(broken, codes, plan) == []


@pytest.mark.parametrize(
    ("markdown", "what"),
    [
        ("## Overskrift", "a heading"),
        ("Overskrift\n===", "a heading"),
        ("Se [lenken](https://example.no).", "a link"),
        ("Se <https://example.no>.", "a link"),
        ("![Kari](images/verneutstyr.svg)", "an image"),
        ("Bruk <b>hjelm</b>.", "an HTML tag"),
        ("Bruk <br/> hjelm.", "an HTML tag"),
        ("Bruk `hjelm`.", "code"),
        ("    kode i en blokk", "code"),
        ("> et sitat", "a block quote"),
        ("---", "a rule"),
        ("* * *", "a rule"),
        ("| a | b |\n|---|---|", "a table"),
    ],
)
def test_course_body_with_markdown_that_is_not_shown_is_reported(
    ring1: CourseStep, codes: set[str], plan: Kursplan, markdown: str, what: str
) -> None:
    broken = _ring1_with(ring1, body=f"{ring1.body}\n\n{markdown}")

    assert _mentions(
        _course_check(broken, codes, plan), "verneutstyr.md", f"the body has {what}"
    )


def test_course_body_with_bold_italics_and_lists_is_fine(
    ring1: CourseStep, codes: set[str], plan: Kursplan
) -> None:
    extra = "Bruk **hjelm** og *visir*.\n\n- hansker\n- jakke\n\n1. først\n2. så"
    broken = _ring1_with(ring1, body=f"{ring1.body}\n\n{extra}")

    assert _course_check(broken, codes, plan) == []


@pytest.mark.parametrize(
    ("update", "message"),
    [
        ({"body": "Bruk visir!"}, "exclamation mark"),
        ({"body": "Med visir er det trygt. CE og Visir."}, "forbidden word"),
        ({"body": "Det er lovlig. CE og Visir."}, "legal word"),
        ({"illustrationAlt": "Kari i godkjent utstyr."}, "illustrationAlt uses"),
        ({"title": "Verneutstyr!"}, "title has an exclamation mark"),
    ],
)
def test_course_voice_is_checked(
    ring1: CourseStep,
    codes: set[str],
    plan: Kursplan,
    update: dict[str, object],
    message: str,
) -> None:
    problems = _course_check(_ring1_with(ring1, **update), codes, plan)

    assert _mentions(problems, "verneutstyr.md", message)


def test_course_bad_color_in_the_illustration_names_file_and_color(
    tmp_path: Path, ring1: CourseStep, codes: set[str], plan: Kursplan
) -> None:
    (tmp_path / "images").mkdir()
    svg = '<svg xmlns="http://www.w3.org/2000/svg"><rect fill="#c4461a"/></svg>'
    (tmp_path / "images" / "verneutstyr.svg").write_text(svg, encoding="utf-8")

    problems = _course_check([ring1], codes, plan, tmp_path)

    assert problems == [
        (
            "verneutstyr.md: images/verneutstyr.svg: "
            "color '#c4461a' is not in the illustration palette"
        )
    ]


# --- course files on disk: parse errors --------------------------------------

_RING1_MD = (CONTENT_DIR / "course" / "verneutstyr.md").read_text(encoding="utf-8")


def _course_file(tmp_path: Path, text: str) -> Path:
    path = tmp_path / "verneutstyr.md"
    path.write_text(text, encoding="utf-8")
    return path


def test_course_file_on_disk_parses(tmp_path: Path) -> None:
    step = parse_course_file(_course_file(tmp_path, _RING1_MD))

    assert step.slug == "verneutstyr"
    assert step.keyValues[0] == CourseKeyValue(
        value="CE", caption="merket på alt verneutstyret"
    )


def test_course_unquoted_ratio_is_rejected(tmp_path: Path) -> None:
    # YAML 1.1 reads 50:1 as the base-60 int 3001.
    text = _RING1_MD.replace('value: "CE"', "value: 50:1")

    with pytest.raises(ValidationError, match="keyValues.0.value"):
        parse_course_file(_course_file(tmp_path, text))


@pytest.mark.parametrize(
    ("change", "field"),
    [
        (lambda t: t.replace("order: 1\n", "order: 1\nfoo: 1\n"), "foo"),
        (lambda t: t.replace("title: Verneutstyr\n", ""), "title"),
        (lambda t: t.replace("order: 1\n", "order: én\n"), "order"),
    ],
)
def test_course_extra_missing_or_mistyped_key_fails(
    tmp_path: Path, change, field: str
) -> None:
    with pytest.raises(ValidationError, match=field):
        parse_course_file(_course_file(tmp_path, change(_RING1_MD)))


@pytest.mark.parametrize(
    ("text", "message"),
    [
        ("Bare tekst.\n", "does not start with a --- block"),
        ("---\nid: step-verneutstyr\nTekst.\n", "never closed"),
        ("---\nid: [step\n---\nTekst.\n", "bad YAML"),
        ("---\n- en liste\n---\nTekst.\n", "not a mapping"),
        ("  ---\nid: step-verneutstyr\n---\nTekst.\n", "does not start with"),
        ("---\nid: step-verneutstyr\nslug: annet\n---\nTekst.\n", "'slug' is set"),
        ("---\nid: step-verneutstyr\nbody: Tekst.\n---\n", "'body' is set"),
    ],
)
def test_course_file_without_frontmatter_fails(
    tmp_path: Path, text: str, message: str
) -> None:
    with pytest.raises(CourseFileError, match=message):
        parse_course_file(_course_file(tmp_path, text))


def test_course_indented_dashes_do_not_end_the_frontmatter(tmp_path: Path) -> None:
    # The web loader only ends the block at "---" in column 0; so must api.
    alt = "illustrationAlt: |\n  Kari i verneutstyr.\n  ---\n  Et skrin.\n"
    text = re.sub(r'illustrationAlt: ".*"\n', lambda _: alt, _RING1_MD)

    step = parse_course_file(_course_file(tmp_path, text))

    assert step.illustrationAlt == "Kari i verneutstyr.\n---\nEt skrin.\n"
    assert step.body.startswith("Når du bruker motorsag")


def test_course_closing_dashes_may_have_trailing_spaces(tmp_path: Path) -> None:
    text = _RING1_MD.replace("\n---\n", "\n---  \n", 1)

    assert parse_course_file(_course_file(tmp_path, text)).title == "Verneutstyr"


# --- illustration style (svg_problems) ---------------------------------------


@pytest.mark.parametrize(
    ("svg", "message"),
    [
        ('<rect fill="#c4461a"/>', "'#c4461a'"),
        ('<rect fill="#C4461A"/>', "'#C4461A'"),
        ('<rect stroke="#8e2a1e"/>', "'#8e2a1e'"),
        ('<rect fill="#fff"/>', "'#fff'"),
        ('<rect fill="rgb(196, 70, 26)"/>', "'rgb(196, 70, 26)'"),
        ('<rect fill="red"/>', "'red'"),
        ('<rect style="fill: #f8ddcc; stroke: none"/>', "'#f8ddcc'"),
        ("<style>.a { stroke: #9c3410 }</style>", "'#9c3410'"),
        ('<stop stop-color="#c4461a"/>', "'#c4461a'"),
        ('<rect fill="url(#g)"/>', "'url(#g)'"),
        ("<linearGradient id='g'/>", "has a gradient"),
        ("<radialGradient id='g'/>", "has a gradient"),
        ('<animate attributeName="x"/>', "has animation"),
        ('<animateTransform attributeName="transform"/>', "has animation"),
        ('<set attributeName="x" to="1"/>', "has animation"),
        ("<script>alert(1)</script>", "has a script"),
        ("<style>@keyframes spin { }</style>", "has CSS animation"),
        ('<rect style="animation: spin 1s"/>', "has CSS animation"),
        ('<image href="foto.png"/>', "has a raster image"),
        ('<rect style="animation-name: spin"/>', "has CSS animation"),
        ("<style>.a { animation-duration: 1s }</style>", "has CSS animation"),
        ('<rect style="transition: fill 1s"/>', "has CSS animation"),
        ('<rect style="transition-duration: 1s"/>', "has CSS animation"),
        ('<rect onclick="x()"/>', "has an event handler"),
        ('<svg onload="x()"/>', "has an event handler"),
        ('<a href="javascript:x()"><rect/></a>', "has a javascript: URL"),
        ("<foreignObject><div/></foreignObject>", "has a foreignObject"),
        ('<filter id="f"><feGaussianBlur stdDeviation="2"/></filter>', "filter"),
        ('<feImage href="#r"/>', "has a filter effect"),
        ('<use href="other.svg#x"/>', "has an external href"),
        ('<use xlink:href="https://example.no/x.svg#a"/>', "has an external href"),
        ('<a href="https://example.no"><rect/></a>', "has an external href"),
    ],
)
def test_svg_breaking_the_style_is_reported(svg: str, message: str) -> None:
    problems = svg_problems(f'<svg xmlns="http://www.w3.org/2000/svg">{svg}</svg>')

    assert _mentions(problems, message)


@pytest.mark.parametrize(
    "svg",
    [
        '<rect fill="#F6F1E4" stroke="#2b2118" stroke-width="2"/>',
        '<rect fill="none" stroke="transparent"/>',
        '<rect fill="rgb(43, 33, 24)" fill-opacity="0.5"/>',
        '<rect style="fill:#e2a93b;stroke:#2B2118"/>',
        '<rect fill="#e7be96"/>',
        '<rect id="r" opacity="0.5"/><use href="#r"/>',
        '<use xlink:href="#r" stroke-opacity="0.6"/>',
    ],
)
def test_svg_in_the_palette_passes(svg: str) -> None:
    svg_root = (
        '<svg xmlns="http://www.w3.org/2000/svg"'
        ' xmlns:xlink="http://www.w3.org/1999/xlink">'
    )
    assert svg_problems(f"{svg_root}{svg}</svg>") == []


@pytest.mark.parametrize(
    ("svg", "message"),
    [
        ('<svg xmlns="http://www.w3.org/2000/svg"><g></svg>', "not well-formed"),
        ('<svg xmlns="http://www.w3.org/2000/svg">R & D</svg>', "not well-formed"),
        ("<svg><rect/></svg>", "not an SVG <svg> element"),
        ('<g xmlns="http://www.w3.org/2000/svg"/>', "not an SVG <svg> element"),
    ],
)
def test_svg_that_a_browser_cannot_show_is_reported(svg: str, message: str) -> None:
    assert _mentions(svg_problems(svg), message)


def test_illustration_colors_are_design_md_without_the_safety_colors() -> None:
    text = (DOCS / "ux" / "DESIGN.md").read_text(encoding="utf-8")
    frontmatter = yaml.safe_load(text.split("\n---\n", 1)[0].removeprefix("---\n"))
    safety = {"signal", "signal-tint", "signal-text", "stop"}
    expected = {
        color.lower()
        for name, color in frontmatter["colors"].items()
        if name not in safety
    }

    assert ILLUSTRATION_COLORS == expected


# --- content/quiz/question-bank.json (Story 3.1) -----------------------------


KURSPLAN_TEXT = DOCS / "kursplan.md"
KVALITET_TEXT = DOCS / "kvalitetssikring.md"


@pytest.fixture(scope="module")
def bank() -> QuestionBank:
    return load_question_bank()


@pytest.fixture(scope="module")
def step_sources(course: list[CourseStep]) -> dict[str, list[str]]:
    return {step.id: list(step.sourceIds) for step in course}


def _bank_check(
    bank: QuestionBank, codes: set[str], step_sources: dict[str, list[str]]
) -> list[str]:
    return question_bank_problems(bank, codes, step_sources)


def _with_question(bank: QuestionBank, index: int, **update: object) -> QuestionBank:
    questions = list(bank.questions)
    questions[index] = questions[index].model_copy(update=update)
    return bank.model_copy(update={"questions": questions})


def _first(bank: QuestionBank, kind: str) -> int:
    return next(i for i, q in enumerate(bank.questions) if q.type == kind)


def test_question_bank_has_no_problems(
    bank: QuestionBank, codes: set[str], step_sources: dict[str, list[str]]
) -> None:
    assert _bank_check(bank, codes, step_sources) == []


def test_question_bank_has_the_shape_of_ar8(bank: QuestionBank) -> None:
    raw = json.loads(load_text("quiz/question-bank.json"))
    assert set(raw) == {"version", "questions"}
    assert 40 <= len(bank.questions) <= 60
    assert {q.type for q in bank.questions} == {"multiple-choice", "order"}
    for question in bank.questions:
        assert re.fullmatch(r"q-[a-z0-9]+(?:-[a-z0-9]+)*-\d{3}", question.id)
        assert all(option.text for option in question.options)


def test_question_bank_spreads_the_correct_answer_over_the_positions(
    bank: QuestionBank,
) -> None:
    letters = [q.correct for q in bank.questions if q.type == "multiple-choice"]
    for letter in "abcd":
        share = letters.count(letter) / len(letters)
        assert 0.15 <= share <= 0.35, f"{letter} is correct in {share:.0%}"


def test_the_correct_option_is_not_given_away_by_its_length(
    bank: QuestionBank,
) -> None:
    for question in bank.questions:
        if question.type != "multiple-choice":
            continue
        lengths = {o.id: len(o.text) for o in question.options}
        right = lengths.pop(str(question.correct))
        assert right <= 1.5 * max(lengths.values()), question.id


def test_every_step_has_two_questions_and_the_plan_table_matches(
    bank: QuestionBank, plan: Kursplan
) -> None:
    ids = [step.id for step in plan.steps]
    coverage = question_coverage(bank, ids)
    assert all(sum(counts) >= 2 for counts in coverage.values())

    text = KURSPLAN_TEXT.read_text(encoding="utf-8")
    assert "## Spørsmål per steg" in text, "kursplan.md has no coverage section"
    section = text.split("## Spørsmål per steg", 1)[1].split("\n## ", 1)[0]
    rows = {}
    for line in section.splitlines():
        match = re.match(
            r"\|[^|]*\(`(step-[^`]+)`\)\s*\|\s*(\d+)\s*\|\s*(\d+)\s*\|\s*(\d+)\s*\|",
            line,
        )
        if match:
            rows[match[1]] = tuple(int(match[i]) for i in (2, 3, 4))
    expected = {sid: (m, o, m + o) for sid, (m, o) in coverage.items()}
    assert rows == expected


def test_the_owner_check_list_matches_the_bank(bank: QuestionBank) -> None:
    text = KVALITET_TEXT.read_text(encoding="utf-8")
    heading = "## Gjennomgang av spørsmålsbanken"
    assert heading in text, "kvalitetssikring.md has no question section"
    section = text.split(heading, 1)[1].split("\n## ", 1)[0]
    listed = {}
    for line in section.splitlines():
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if len(cells) >= 4 and re.fullmatch(r"`q-[^`]+`", cells[0]):
            listed[cells[0].strip("`")] = (
                cells[1],
                re.findall(r"`([^`]+)`", cells[2]),
                [c.strip() for c in cells[3].split(",")],
            )
    expected = {
        q.id: (
            "flervalg" if q.type == "multiple-choice" else "rekkefølge",
            list(q.stepIds),
            list(q.sourceIds),
        )
        for q in bank.questions
    }
    assert listed == expected


def test_question_bank_dangling_source_is_reported(
    bank: QuestionBank, codes: set[str], step_sources: dict[str, list[str]]
) -> None:
    broken = _with_question(bank, 0, sourceIds=["XYZ"])
    problems = _bank_check(broken, codes, step_sources)
    assert _mentions(problems, bank.questions[0].id, "XYZ")


def test_question_bank_dangling_step_is_reported(
    bank: QuestionBank, codes: set[str], step_sources: dict[str, list[str]]
) -> None:
    broken = _with_question(bank, 0, stepIds=["step-finnes-ikke"])
    assert _mentions(_bank_check(broken, codes, step_sources), "step-finnes-ikke")


def test_question_bank_source_outside_its_steps_is_reported(
    bank: QuestionBank, codes: set[str], step_sources: dict[str, list[str]]
) -> None:
    broken = _with_question(bank, 0, sourceIds=["UNT"])  # verneutstyr has no UNT
    assert _mentions(
        _bank_check(broken, codes, step_sources), "UNT", "not a source of its steps"
    )


@pytest.mark.parametrize("correct", ["z", "", ["a", "b"]])
def test_multiple_choice_correct_must_be_one_option_id(
    bank: QuestionBank,
    codes: set[str],
    step_sources: dict[str, list[str]],
    correct: object,
) -> None:
    index = _first(bank, "multiple-choice")
    broken = _with_question(bank, index, correct=correct)
    assert _mentions(_bank_check(broken, codes, step_sources), bank.questions[index].id)


def _order_correct(question: Question) -> list[str]:
    assert isinstance(question.correct, list)
    return question.correct


@pytest.mark.parametrize(
    "mutate",
    [
        lambda c: c[:-1],  # a missing id
        lambda c: [*c[:-1], c[0]],  # a repeated id
        lambda c: [*c[:-1], "zz"],  # a foreign id
        lambda c: c[0],  # one id instead of the sequence
    ],
    ids=["missing", "repeated", "foreign", "not-a-list"],
)
def test_order_correct_must_be_a_full_permutation(
    bank: QuestionBank,
    codes: set[str],
    step_sources: dict[str, list[str]],
    mutate: object,
) -> None:
    index = _first(bank, "order")
    question = bank.questions[index]
    broken = _with_question(bank, index, correct=mutate(_order_correct(question)))  # type: ignore[operator]
    assert _mentions(_bank_check(broken, codes, step_sources), question.id)


def test_question_bank_duplicate_id_is_reported(
    bank: QuestionBank, codes: set[str], step_sources: dict[str, list[str]]
) -> None:
    broken = _with_question(bank, 1, id=bank.questions[0].id)
    assert _mentions(
        _bank_check(broken, codes, step_sources),
        bank.questions[0].id,
        "more than one question",
    )


@pytest.mark.parametrize("bad", ["Q1", "q-verneutstyr-1", "q--001", "q-Foo-001", ""])
def test_question_bank_bad_id_is_reported(
    bank: QuestionBank,
    codes: set[str],
    step_sources: dict[str, list[str]],
    bad: str,
) -> None:
    broken = _with_question(bank, 0, id=bad)
    assert _mentions(_bank_check(broken, codes, step_sources), "q-<slug>-NNN")


def test_question_bank_step_with_one_question_is_reported(
    bank: QuestionBank, codes: set[str], step_sources: dict[str, list[str]]
) -> None:
    step_id = "step-nar-noe-gar-galt"
    kept = [q for q in bank.questions if step_id not in q.stepIds]
    kept += [q for q in bank.questions if step_id in q.stepIds][:1]
    broken = bank.model_copy(update={"questions": kept})
    assert _mentions(
        _bank_check(broken, codes, step_sources), step_id, "needs at least"
    )


def test_question_bank_size_and_types_are_checked(
    bank: QuestionBank, codes: set[str], step_sources: dict[str, list[str]]
) -> None:
    few = bank.model_copy(update={"questions": bank.questions[:10]})
    assert _mentions(_bank_check(few, codes, step_sources), "must have 40-60")
    only_mc = bank.model_copy(
        update={"questions": [q for q in bank.questions if q.type == "multiple-choice"]}
    )
    assert _mentions(_bank_check(only_mc, codes, step_sources), "needs both")


@pytest.mark.parametrize(
    ("field", "text"),
    [
        ("stem", "Er det trygt å felle treet nå?"),
        ("explanation", "Du er klar til å felle."),
        ("explanation", "Dette er godkjent."),
        ("stem", "Dette er et sertifikat!"),
        ("stem", "Gå 3 m unna."),
        ("stem", "Hold deg 40 m unna."),
    ],
)
def test_question_bank_forbidden_text_is_reported(
    bank: QuestionBank,
    codes: set[str],
    step_sources: dict[str, list[str]],
    field: str,
    text: str,
) -> None:
    broken = _with_question(bank, 0, **{field: text})
    assert _mentions(
        _bank_check(broken, codes, step_sources), bank.questions[0].id, field
    )


def test_question_bank_forbidden_word_in_an_option_is_reported(
    bank: QuestionBank, codes: set[str], step_sources: dict[str, list[str]]
) -> None:
    question = bank.questions[0]
    options = [question.options[0].model_copy(update={"text": "Det er trygt"})]
    options += question.options[1:]
    broken = _with_question(bank, 0, options=options)
    assert _mentions(
        _bank_check(broken, codes, step_sources),
        question.id,
        f"option {question.options[0].id}",
    )


def test_question_bank_40_m_next_to_elvia_is_allowed(
    bank: QuestionBank, codes: set[str], step_sources: dict[str, list[str]]
) -> None:
    index = next(i for i, q in enumerate(bank.questions) if "ELVIA" in q.sourceIds)
    text = "Elvia sier at ledningen er farlig innen 40 m."
    broken = _with_question(bank, index, stem=text)
    assert not _mentions(_bank_check(broken, codes, step_sources), "40 m")


def test_question_bank_duplicate_option_id_or_text_is_reported(
    bank: QuestionBank, codes: set[str], step_sources: dict[str, list[str]]
) -> None:
    question = bank.questions[0]
    same_id = [
        o.model_copy(update={"id": question.options[0].id}) for o in question.options
    ]
    broken = _with_question(bank, 0, options=same_id)
    assert _mentions(_bank_check(broken, codes, step_sources), "is used twice")
    same_text = [o.model_copy(update={"text": "Likt"}) for o in question.options]
    broken = _with_question(bank, 0, options=same_text)
    assert _mentions(_bank_check(broken, codes, step_sources), "same text")


def test_question_bank_duplicate_stem_is_reported(
    bank: QuestionBank, codes: set[str], step_sources: dict[str, list[str]]
) -> None:
    broken = _with_question(bank, 1, stem=bank.questions[0].stem.upper())
    assert _mentions(_bank_check(broken, codes, step_sources), "same stem")


@pytest.mark.parametrize(
    ("update", "message"),
    [
        ({"sourceIds": []}, "has no sourceIds"),
        ({"sourceIds": ["SK", "SK"]}, "listed twice"),
        ({"stepIds": []}, "has no stepIds"),
    ],
)
def test_question_bank_empty_or_repeated_ids_are_reported(
    bank: QuestionBank,
    codes: set[str],
    step_sources: dict[str, list[str]],
    update: dict[str, object],
    message: str,
) -> None:
    broken = _with_question(bank, 0, **update)
    assert _mentions(_bank_check(broken, codes, step_sources), message)


def test_question_bank_option_counts_are_checked(
    bank: QuestionBank, codes: set[str], step_sources: dict[str, list[str]]
) -> None:
    mc = _first(bank, "multiple-choice")
    two = bank.questions[mc].options[:2]
    broken = _with_question(bank, mc, options=two, correct=two[0].id)
    assert _mentions(_bank_check(broken, codes, step_sources), "3-4 options")
    order = _first(bank, "order")
    question = bank.questions[order]
    ids = [o.id for o in question.options]
    broken = _with_question(bank, order, options=question.options[:2], correct=ids[:2])
    assert _mentions(_bank_check(broken, codes, step_sources), "3-6 items")


def test_question_bank_json_with_a_bad_shape_fails(tmp_path: Path) -> None:
    (tmp_path / "quiz").mkdir()
    bad = {"version": 1, "questions": [{"id": "q-x-001", "extra": 1}]}
    (tmp_path / "quiz" / "question-bank.json").write_text(json.dumps(bad))
    with pytest.raises(ValidationError):
        load_question_bank(tmp_path)
