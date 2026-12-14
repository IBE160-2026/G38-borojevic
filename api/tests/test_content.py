"""The single content validator (AR9).

One section per content file. Later stories add sections for course, quiz,
safety and test-scenario content, with their rules in content_rules.py.
"""

import json
import re
from dataclasses import replace
from pathlib import Path

import pytest
from content_rules import (
    KeyValue,
    KilderRow,
    Kursplan,
    PlanStep,
    forbidden_words,
    kursplan_problems,
    normalise,
    parse_kilder,
    parse_kursplan,
    source_problems,
)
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


def test_kilder_md_has_39_codes_in_six_groups(rows: list[KilderRow]) -> None:
    assert len(rows) == 39
    assert len({row.code for row in rows}) == 39
    assert list(dict.fromkeys(row.group for row in rows)) == [
        "Fagkilder og produsenter (teknikk og sikkerhet)",
        "Drivstoff",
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
