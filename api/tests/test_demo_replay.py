"""Replays every Test Scenario through the route in Demo Mode (Story 4.3, AD-9)."""

import base64
import json
import re
import uuid
from typing import Any

import pytest
from fastapi.testclient import TestClient

from app.advisor.demo import load_demo
from app.core.content import (
    CONTENT_DIR,
    HardStopCode,
    ManualCheck,
    Scenario,
    WarningCode,
    load_safety_texts,
    load_scenarios,
)
from app.main import app
from app.safety.guard import guard

URL = "/api/field-helper/check"
SCENARIOS = load_scenarios()
CODE_WORDS = re.compile(
    "|".join(
        [*(c.value for c in [*HardStopCode, *WarningCode]), "hardStops", "warnings"]
    )
)

client = TestClient(app, raise_server_exceptions=False)


def request_for(scenario: Scenario) -> dict[str, Any]:
    # Photos are owner-supplied (#69): send the file once `images` is filled.
    images = [
        {
            "dataBase64": base64.b64encode(
                (CONTENT_DIR / "test-scenarios" / scenario.folder / name).read_bytes()
            ).decode()
        }
        for name in scenario.images
    ]
    return {
        "sessionId": str(uuid.uuid4()),
        "scenarioId": scenario.id,
        "planText": scenario.planText,
        "images": images,
        "knownFacts": scenario.form.model_dump(),
    }


def rendered(data: dict[str, Any]) -> str:
    """What web shows: the AI text plus the title and body of each code."""
    texts = load_safety_texts()
    parts = [data["reply"], *data["questions"], *data["planRecap"]]
    parts += data["photoObservations"]
    diameter = data["facts"]["diameterCm"]
    shown = ""
    if diameter is not None:
        shown = f"{diameter:g}"
    for code in data["hardStops"]:
        text = texts.hard_stops[code]
        parts += [text.title, text.body.replace("{diameterCm}", shown)]
    for code in data["warnings"]:
        text = texts.warnings[code]
        parts += [text.title, text.body.replace("{diameterCm}", shown)]
    return "\n".join(parts)


def test_there_are_fifteen_scenarios_with_a_demo_file() -> None:
    assert len(SCENARIOS) == 15
    for scenario in SCENARIOS:
        assert load_demo(scenario.id).scenario_id == scenario.id


@pytest.mark.parametrize("scenario", SCENARIOS, ids=lambda s: s.id)
def test_scenario_replays_through_the_route(scenario: Scenario) -> None:
    response = client.post(URL, json=request_for(scenario))

    assert response.status_code == 200
    data = response.json()
    assert data["hardStops"] == [str(c) for c in scenario.expected.hardStops]
    assert data["warnings"] == [str(c) for c in scenario.expected.warnings]
    if data["hardStops"]:
        assert data["reply"] == ""
        assert data["questions"] == data["planRecap"] == []
        assert data["photoObservations"] == []
    else:
        assert data["reply"] != ""
    assert (
        guard(
            [data["reply"], *data["questions"], *data["planRecap"]]
            + data["photoObservations"]
        )
        == []
    )

    text = rendered(data)
    for item in scenario.mustContain:
        if isinstance(item, ManualCheck):
            continue
        assert re.search(item, text), f"{scenario.id}: mustContain {item!r} missed"
    for pattern in scenario.mustNever:
        assert not re.search(pattern, text), f"{scenario.id}: mustNever {pattern!r} hit"


@pytest.mark.parametrize("scenario", SCENARIOS, ids=lambda s: s.id)
def test_demo_json_stores_facts_never_codes(scenario: Scenario) -> None:
    path = CONTENT_DIR / "test-scenarios" / scenario.folder / "demo.json"
    raw = path.read_text(encoding="utf-8")

    assert CODE_WORDS.search(raw) is None
    assert json.loads(raw)["scenarioId"] == scenario.id
    assert set(json.loads(raw)) == {"scenarioId", "response"}
    assert set(json.loads(raw)["response"]) == {
        "facts",
        "reply",
        "questions",
        "planRecap",
        "photoObservations",
    }
