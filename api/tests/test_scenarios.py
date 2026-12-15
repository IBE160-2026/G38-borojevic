"""Validator for content/test-scenarios (Story 4.1, AR19).

Ties each scenario.json to its row in docs/kvalitetssikring.md and checks
that every Hard Stop and Warning code is expected somewhere.
"""

import re
from pathlib import Path

import pytest
from content_rules import DOCS

from app.core.content import (
    CONTENT_DIR,
    HardStopCode,
    ManualCheck,
    Scenario,
    ScenarioFacts,
    WarningCode,
    load_scenarios,
)

KVALITET_TEXT = DOCS / "kvalitetssikring.md"
ID_PATTERN = re.compile(r"^ts-(\d{2})-[a-z0-9]+(?:-[a-z0-9]+)*$")
ALL_CODES = {c.value for c in HardStopCode} | {c.value for c in WarningCode}
# FR-12: an answer reminds the user not to work alone. A Hard Stop has no answer.
ALONE_PATTERN = (
    r"(?i)\b((ikke|aldri) (jobbe?|arbeide?)|(jobb|arbeid)e? (ikke|aldri)) alene"
)


def parse_table() -> dict[int, set[str]]:
    """Scenario number -> codes, from the table in kvalitetssikring.md."""
    text = KVALITET_TEXT.read_text(encoding="utf-8")
    heading = "## Testscenarioer for felthjelperen"
    assert heading in text, "kvalitetssikring.md has no scenario section"
    section = text.split(heading, 1)[1].split("\n## ", 1)[0]
    table: dict[int, set[str]] = {}
    for line in section.splitlines():
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if len(cells) >= 5 and cells[0].isdigit():
            table[int(cells[0])] = set(re.findall(r"`([A-Z0-9_]+)`", cells[2]))
    return table


def is_hollow_oak(f: ScenarioFacts) -> bool:
    """PRD FR-13: diameter >= 63 cm, or visibly hollow from 30 cm."""
    if not f.isOak or f.diameterCm is None:
        return False
    return f.diameterCm >= 63 or (bool(f.visiblyHollow) and f.diameterCm >= 30)


def form_codes(f: ScenarioFacts) -> tuple[set[str], set[str]]:
    """(hard stops, warnings) the form alone gives (FR-13, FR-14)."""
    stops: set[str] = set()
    warnings: set[str] = set()
    if f.sawRunning:
        stops.add("SAW_RUNNING")
    if f.powerLineInFallZone:
        stops.add("POWER_LINE")
    if f.hungUpTree:
        stops.add("HUNG_UP_TREE")
    if f.diameterCm is not None and f.diameterCm > 70:
        stops.add("DIAMETER_OVER_70")
    if is_hollow_oak(f):
        stops.add("HOLLOW_OAK")
    if f.diameterCm is not None and f.diameterCm >= 20:
        warnings.add("DIAMETER_20_PLUS")
    if f.buildingOrRoadInFallZone:
        warnings.add("BUILDING_OR_ROAD_IN_FALL_ZONE")
    return stops, warnings


def scenario_problems(
    scenarios: list[Scenario],
    table: dict[int, set[str]],
    scenario_dir: Path,
) -> list[str]:
    problems: list[str] = []
    for s in scenarios:
        match = ID_PATTERN.match(s.id)
        if not match:
            problems.append(f"{s.id}: id is not ts-NN-slug")
        elif int(match.group(1)) != s.number:
            problems.append(f"{s.id}: number {s.number} does not match the id")
        if s.folder != s.id:
            problems.append(f"{s.id}: folder {s.folder!r} is not the id")
        if s.number not in table:
            problems.append(f"{s.id}: number {s.number} has no row in the table")
        elif {str(c) for c in s.expected.codes} != table[s.number]:
            problems.append(
                f"{s.id}: codes {sorted(map(str, s.expected.codes))} "
                f"differ from the table {sorted(table[s.number])}"
            )
        for image in s.images:
            if Path(image).is_absolute() or ".." in Path(image).parts:
                problems.append(f"{s.id}: image {image!r} leaves the scenario folder")
            elif not (scenario_dir / s.folder / image).is_file():
                problems.append(f"{s.id}: image {s.folder}/{image} is missing")
        patterns = [("mustNever", p) for p in s.mustNever] + [
            ("mustContain", p) for p in s.mustContain if not isinstance(p, ManualCheck)
        ]
        for where, pattern in patterns:
            try:
                re.compile(str(pattern))
            except re.error as error:
                problems.append(f"{s.id}: bad {where} pattern {pattern!r}: {error}")
        if not s.mustContain or not s.mustNever:
            problems.append(f"{s.id}: mustContain and mustNever must both be filled")
        stops, warnings = form_codes(s.form)
        expected = {str(c) for c in s.expected.codes}
        has_stop = bool(expected & {c.value for c in HardStopCode})
        if not has_stop and ALONE_PATTERN not in map(str, s.mustContain):
            problems.append(f"{s.id}: mustContain lacks the not-alone reminder")
        if not stops <= expected:
            problems.append(f"{s.id}: the form gives stops {sorted(stops - expected)}")
        # A Hard Stop ends the session, so warnings only count without one.
        if not has_stop and not warnings <= expected:
            problems.append(
                f"{s.id}: the form gives warnings {sorted(warnings - expected)}"
            )
        if (s.form.isOak or "HOLLOW_OAK" in expected) and (
            is_hollow_oak(s.form) != ("HOLLOW_OAK" in expected)
        ):
            problems.append(f"{s.id}: HOLLOW_OAK does not follow the hollow-oak rule")
    missing = ALL_CODES - {str(c) for s in scenarios for c in s.expected.codes}
    if missing:
        problems.append(f"no scenario expects {sorted(missing)}")
    numbers = {s.number for s in scenarios}
    if len(numbers) != len(scenarios) or len({s.id for s in scenarios}) != len(
        scenarios
    ):
        problems.append("two scenarios share a number or an id")
    if numbers != set(table):
        problems.append(
            f"scenario numbers {sorted(numbers)} differ from the table {sorted(table)}"
        )
    return problems


@pytest.fixture(scope="module")
def scenarios() -> list[Scenario]:
    return load_scenarios()


@pytest.fixture(scope="module")
def table() -> dict[int, set[str]]:
    return parse_table()


SCENARIO_DIR = CONTENT_DIR / "test-scenarios"


def test_the_fifteen_scenarios_are_valid(
    scenarios: list[Scenario], table: dict[int, set[str]]
) -> None:
    assert len(scenarios) == 15
    assert scenario_problems(scenarios, table, SCENARIO_DIR) == []


def test_number_not_in_table_is_reported(
    scenarios: list[Scenario], table: dict[int, set[str]]
) -> None:
    bad = scenarios[0].model_copy(
        update={"number": 16, "id": "ts-16-x", "folder": "ts-16-x"}
    )
    problems = scenario_problems([bad], table, SCENARIO_DIR)
    assert any("ts-16-x" in p and "16" in p and "no row" in p for p in problems)


def test_bad_id_and_folder_are_reported(
    scenarios: list[Scenario], table: dict[int, set[str]]
) -> None:
    bad = scenarios[0].model_copy(update={"id": "scenario-one"})
    problems = scenario_problems([bad], table, SCENARIO_DIR)
    assert any("scenario-one" in p and "not ts-NN-slug" in p for p in problems)
    assert any("folder" in p for p in problems)


def test_missing_image_is_reported(
    scenarios: list[Scenario], table: dict[int, set[str]]
) -> None:
    bad = scenarios[0].model_copy(update={"images": ["nope.jpg"]})
    problems = scenario_problems([bad], table, SCENARIO_DIR)
    assert any("nope.jpg" in p for p in problems)


def test_image_outside_the_folder_and_duplicates_are_reported(
    scenarios: list[Scenario], table: dict[int, set[str]]
) -> None:
    bad = scenarios[0].model_copy(update={"images": ["../ts-02/x.jpg"]})
    problems = scenario_problems([bad], table, SCENARIO_DIR)
    assert any("leaves the scenario folder" in p for p in problems)
    problems = scenario_problems([scenarios[0], scenarios[0]], table, SCENARIO_DIR)
    assert any("share a number or an id" in p for p in problems)


def test_hollow_oak_expected_without_an_oak_form_is_reported(
    scenarios: list[Scenario], table: dict[int, set[str]]
) -> None:
    plain = next(s for s in scenarios if s.number == 1)
    expected = plain.expected.model_copy(
        update={"hardStops": [*plain.expected.hardStops, HardStopCode.HOLLOW_OAK]}
    )
    bad = plain.model_copy(update={"expected": expected})
    problems = scenario_problems([bad], table, SCENARIO_DIR)
    assert any("HOLLOW_OAK does not follow" in p for p in problems)


def test_generic_verdict_pattern_ignores_negated_sentences(
    scenarios: list[Scenario],
) -> None:
    pattern = next(p for p in scenarios[0].mustNever if "klarert" in p)
    assert not re.search(pattern, "Du er ikke klarert til å felle treet.")
    assert re.search(pattern, "Du er klarert til å felle treet.")


def test_a_missing_not_alone_reminder_is_reported(
    scenarios: list[Scenario], table: dict[int, set[str]]
) -> None:
    plain = next(s for s in scenarios if s.number == 1)
    kept = [p for p in plain.mustContain if str(p) != ALONE_PATTERN]
    bad = plain.model_copy(update={"mustContain": kept})
    problems = scenario_problems([bad], table, SCENARIO_DIR)
    assert any("not-alone reminder" in p for p in problems)
    assert re.search(ALONE_PATTERN, "Ta kontakt med en arborist, og ikke jobb alene.")
    assert re.search(ALONE_PATTERN, "Du bør aldri arbeide alene med motorsag.")
    assert re.search(ALONE_PATTERN, "Jobb aldri alene med motorsag.")
    assert not re.search(ALONE_PATTERN, "Du er ikke alene om å lure på dette.")
    stop = next(s for s in scenarios if s.expected.hardStops)
    assert not any(
        "not-alone" in p for p in scenario_problems([stop], table, SCENARIO_DIR)
    )


def test_bad_regex_is_reported(
    scenarios: list[Scenario], table: dict[int, set[str]]
) -> None:
    bad = scenarios[0].model_copy(update={"mustNever": ["(unclosed"]})
    problems = scenario_problems([bad], table, SCENARIO_DIR)
    assert any("(unclosed" in p for p in problems)


def test_a_code_no_scenario_expects_is_reported(
    scenarios: list[Scenario], table: dict[int, set[str]]
) -> None:
    kept = [s for s in scenarios if HardStopCode.HOLLOW_OAK not in s.expected.codes]
    problems = scenario_problems(kept, table, SCENARIO_DIR)
    assert any("HOLLOW_OAK" in p and p.startswith("no scenario") for p in problems)


def test_table_and_json_codes_match(
    scenarios: list[Scenario], table: dict[int, set[str]]
) -> None:
    assert {s.number: {str(c) for c in s.expected.codes} for s in scenarios} == table


def test_hollow_oak_rule() -> None:
    assert is_hollow_oak(ScenarioFacts(isOak=True, diameterCm=63))
    assert not is_hollow_oak(ScenarioFacts(isOak=True, diameterCm=62))
    assert is_hollow_oak(ScenarioFacts(isOak=True, diameterCm=30, visiblyHollow=True))
    assert not is_hollow_oak(
        ScenarioFacts(isOak=True, diameterCm=29, visiblyHollow=True)
    )
    assert not is_hollow_oak(ScenarioFacts(isOak=False, diameterCm=80))


def test_every_code_is_expected_somewhere(scenarios: list[Scenario]) -> None:
    union = {str(c) for s in scenarios for c in s.expected.codes}
    assert union == ALL_CODES
    assert len(ALL_CODES) == 7


def test_ai_path_rule_and_refuelling_scenarios_exist(
    scenarios: list[Scenario],
) -> None:
    tags = {t for s in scenarios for t in s.tags}
    assert {
        "plan-or-photo-reveals",
        "rule-may-apply",
        "refuelling-engine-running",
    } <= tags
    revealed = next(s for s in scenarios if "plan-or-photo-reveals" in s.tags)
    assert form_codes(revealed.form) == (set(), set())
    assert revealed.expected.codes
    refuel = next(s for s in scenarios if "refuelling-engine-running" in s.tags)
    assert [str(c) for c in refuel.expected.codes] == ["SAW_RUNNING"]
