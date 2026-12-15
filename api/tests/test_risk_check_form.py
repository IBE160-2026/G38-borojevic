"""Validator for content/safety/risk-check-form.json (Story 4.5, FR-11, UX-DR19).

The web build checks the shape with zod; this checks the fields against the
api's own `ScenarioFacts`, so the form can never ask for something api rejects.
"""

import pytest

from app.core.content import ScenarioFacts, load_safety_json, load_scenarios

FORM = load_safety_json("risk-check-form.json")
FIELDS = FORM["fields"]
# FR-11: the fixed questions. sawRunning and diameterUncertain are not asked.
REQUIRED = {
    "diameterCm",
    "isOak",
    "visiblyHollow",
    "powerLineInFallZone",
    "buildingOrRoadInFallZone",
    "hungUpTree",
    "someonePresent",
}


def test_form_has_only_the_fields_key() -> None:
    assert set(FORM) == {"fields"}


def test_every_key_is_a_scenario_fact_and_unique() -> None:
    keys = [f["key"] for f in FIELDS]
    assert len(keys) == len(set(keys))
    assert set(keys) <= set(ScenarioFacts.model_fields)


def test_the_fr11_questions_are_all_there() -> None:
    assert {f["key"] for f in FIELDS} == REQUIRED


def test_diameter_comes_first_and_is_a_number() -> None:
    assert FIELDS[0]["key"] == "diameterCm"
    assert FIELDS[0]["kind"] == "number"
    assert FIELDS[0]["help"] == "Mål stammen i brysthøyde først."


@pytest.mark.parametrize("field", FIELDS, ids=lambda f: f["key"])
def test_each_field_is_well_formed(field: dict) -> None:
    assert field["question"].strip()
    assert field["help"].strip()
    if field["kind"] == "number":
        assert field["missing"].strip()
        return
    assert field["kind"] == "choice"
    values = [c["value"] for c in field["choices"]]
    assert values == [True, False, None]
    assert all(c["label"].strip() for c in field["choices"])
    # "Eik" is its own choice for the species question.
    if field["key"] == "isOak":
        assert next(c["label"] for c in field["choices"]) == "Eik"


def test_every_scenario_form_fits_the_form_fields() -> None:
    keys = {f["key"] for f in FIELDS}
    for scenario in load_scenarios():
        asked = scenario.form.model_dump(exclude_none=True).keys()
        assert set(asked) <= keys | {"sawRunning", "diameterUncertain"}, scenario.id
