"""POST /api/field-helper/check: order, adapter-not-called, merge, guard (Story 4.3)."""

import typing
import uuid
from collections.abc import Iterator
from typing import Any

import pytest
from fastapi.testclient import TestClient

from app.advisor.port import AdvisorResponse
from app.core.content import load_safety_texts
from app.main import app
from app.routes.field_helper import GUARDED_FIELDS, get_advisor
from app.safety.facts import Facts
from app.schemas import PLAN_TEXT_MAX_LENGTH, CheckRequest, CheckResponse

URL = "/api/field-helper/check"
STOP_TEXT_FIELDS = ("reply", "questions", "planRecap", "photoObservations")


class FakeAdvisor:
    """Returns a fixed answer and counts the calls."""

    def __init__(self, **fields: Any) -> None:
        base: dict[str, Any] = {
            "facts": Facts(diameterCm=15),
            "reply": "Se på treets helling først.",
            "questions": ["Hvor er fluktveien?"],
            "plan_recap": ["Du vil felle et tre."],
            "photo_observations": ["Treet står på en plen."],
        }
        self.answer = AdvisorResponse(**{**base, **fields})
        self.calls = 0

    def check_request(self, request: CheckRequest) -> None:
        return None

    async def advise(self, request: CheckRequest) -> AdvisorResponse:
        self.calls += 1
        return self.answer


@pytest.fixture
def client() -> Iterator[TestClient]:
    yield TestClient(app, raise_server_exceptions=False)
    app.dependency_overrides.clear()


def use(advisor: FakeAdvisor) -> None:
    app.dependency_overrides[get_advisor] = lambda: advisor


def body(**overrides: Any) -> dict[str, Any]:
    payload: dict[str, Any] = {
        "sessionId": str(uuid.uuid4()),
        "scenarioId": "ts-01-bjork-aapen-plen",
        "planText": "",
        "images": [],
        "knownFacts": {"diameterCm": 15},
    }
    return {**payload, **overrides}


def test_two_images_is_refused_before_the_adapter(client: TestClient) -> None:
    advisor = FakeAdvisor()
    use(advisor)
    image = {"dataBase64": "AAAA"}

    response = client.post(URL, json=body(images=[image, image]))

    assert response.status_code == 400
    assert response.json()["error"]["code"] == "TOO_MANY_IMAGES"
    assert advisor.calls == 0


def test_saw_in_the_plan_stops_without_the_adapter(client: TestClient) -> None:
    advisor = FakeAdvisor()
    use(advisor)

    response = client.post(URL, json=body(planText="sagen går mens jeg skriver"))

    assert response.status_code == 200
    data = response.json()
    assert data["hardStops"] == ["SAW_RUNNING"]
    assert data["facts"]["sawRunning"] is True
    assert all(data[name] in ("", []) for name in STOP_TEXT_FIELDS)
    assert advisor.calls == 0


def test_a_form_stop_skips_the_adapter(client: TestClient) -> None:
    advisor = FakeAdvisor()
    use(advisor)

    response = client.post(URL, json=body(knownFacts={"powerLineInFallZone": True}))

    assert response.json()["hardStops"] == ["POWER_LINE"]
    assert advisor.calls == 0


def test_form_false_and_adapter_true_is_a_stop_with_empty_text(
    client: TestClient,
) -> None:
    advisor = FakeAdvisor(facts=Facts(diameterCm=15, hungUpTree=True))
    use(advisor)

    response = client.post(
        URL, json=body(knownFacts={"diameterCm": 15, "hungUpTree": False})
    )

    data = response.json()
    assert data["hardStops"] == ["HUNG_UP_TREE"]
    assert data["facts"]["hungUpTree"] is True
    assert all(data[name] in ("", []) for name in STOP_TEXT_FIELDS)
    assert advisor.calls == 1


def test_adapter_oak_wins_over_a_form_false(client: TestClient) -> None:
    use(FakeAdvisor(facts=Facts(diameterCm=65, isOak=True)))

    response = client.post(
        URL, json=body(knownFacts={"diameterCm": 65, "isOak": False})
    )

    assert response.json()["hardStops"] == ["HOLLOW_OAK"]


def test_the_plan_can_reveal_a_power_line(client: TestClient) -> None:
    use(FakeAdvisor(facts=Facts(diameterCm=18, powerLineInFallZone=True)))

    response = client.post(
        URL, json=body(knownFacts={"diameterCm": 18}, planText="Ledning bak treet.")
    )

    data = response.json()
    assert data["hardStops"] == ["POWER_LINE"]
    assert all(data[name] in ("", []) for name in STOP_TEXT_FIELDS)


def test_the_form_diameter_wins_over_the_adapter(client: TestClient) -> None:
    use(FakeAdvisor(facts=Facts(diameterCm=80)))

    response = client.post(URL, json=body(knownFacts={"diameterCm": 15}))

    data = response.json()
    assert data["hardStops"] == []
    assert data["facts"]["diameterCm"] == 15


def test_a_measured_diameter_is_not_asked_for_again(client: TestClient) -> None:
    # The adapter cannot see the diameter in the photo; the form measured it.
    use(FakeAdvisor(facts=Facts(diameterCm=15, diameterUncertain=True)))

    response = client.post(URL, json=body(knownFacts={"diameterCm": 15}))

    data = response.json()
    assert data["reply"] == "Se på treets helling først."
    assert data["facts"]["diameterUncertain"] is None


def test_unknown_diameter_asks_for_it(client: TestClient) -> None:
    use(FakeAdvisor(facts=Facts()))
    ask = load_safety_texts().ask_diameter

    response = client.post(URL, json=body(knownFacts={}))

    data = response.json()
    assert data["hardStops"] == []
    assert data["reply"] == ask
    assert data["planRecap"] == [ask]
    assert data["questions"] == ["Hvor er fluktveien?"]


def test_warnings_stack_without_a_stop(client: TestClient) -> None:
    use(FakeAdvisor(facts=Facts(diameterCm=25, buildingOrRoadInFallZone=True)))

    response = client.post(URL, json=body(knownFacts={"diameterCm": 25}))

    assert response.json()["warnings"] == [
        "DIAMETER_20_PLUS",
        "BUILDING_OR_ROAD_IN_FALL_ZONE",
    ]


def test_a_stop_has_no_warnings(client: TestClient) -> None:
    use(FakeAdvisor())

    response = client.post(URL, json=body(knownFacts={"diameterCm": 80}))

    data = response.json()
    assert data["hardStops"] == ["DIAMETER_OVER_70"]
    assert data["warnings"] == []


BAD = "Du er klarert til å felle treet."


def _text_fields() -> list[str]:
    """CheckResponse fields that hold AI-written text, as snake_case names."""
    found = []
    for name, field in CheckResponse.model_fields.items():
        annotation = field.annotation
        if annotation is str or annotation == list[str]:
            found.append(name)
    return found


def test_every_text_field_of_the_response_is_guarded() -> None:
    assert sorted(_text_fields()) == sorted(GUARDED_FIELDS)
    assert typing.get_type_hints(CheckResponse)["facts"] is Facts


@pytest.mark.parametrize("field", GUARDED_FIELDS)
def test_a_guard_hit_in_any_text_field_is_unsafe_reply(
    client: TestClient, field: str
) -> None:
    value: Any = [BAD] if field != "reply" else BAD
    use(FakeAdvisor(**{field: value}))

    response = client.post(URL, json=body())

    assert response.status_code == 502
    assert response.json() == {
        "error": {
            "code": "UNSAFE_REPLY",
            "message": "Felthjelperen svarte ikke. Prøv igjen.",
        }
    }
    assert "klarert" not in response.text


def test_a_hard_stop_wins_over_a_guard_hit(client: TestClient) -> None:
    use(
        FakeAdvisor(
            facts=Facts(diameterCm=15, hungUpTree=True),
            reply=BAD,
            photo_observations=[BAD],
        )
    )

    response = client.post(URL, json=body())

    assert response.status_code == 200
    assert response.json()["hardStops"] == ["HUNG_UP_TREE"]
    assert "klarert" not in response.text


def test_wire_is_camel_case(client: TestClient) -> None:
    use(FakeAdvisor())

    data = client.post(URL, json=body()).json()

    assert set(data) == {
        "reply",
        "questions",
        "planRecap",
        "photoObservations",
        "facts",
        "warnings",
        "hardStops",
    }


@pytest.mark.parametrize("scenario_id", [None, "ts-99-finnes-ikke", "../../etc"])
def test_demo_needs_a_known_scenario(
    client: TestClient, scenario_id: str | None
) -> None:
    response = client.post(URL, json=body(scenarioId=scenario_id))

    assert response.status_code == 422
    assert response.json()["error"]["code"] == "VALIDATION_FAILED"


def test_a_bad_request_is_a_validation_error(client: TestClient) -> None:
    response = client.post(URL, json=body(sessionId="not-a-uuid"))

    assert response.status_code == 422
    assert response.json()["error"]["code"] == "VALIDATION_FAILED"


def test_a_plan_over_the_limit_is_a_validation_error(client: TestClient) -> None:
    advisor = FakeAdvisor()
    use(advisor)

    at_limit = client.post(URL, json=body(planText="a" * PLAN_TEXT_MAX_LENGTH))
    over = client.post(URL, json=body(planText="a" * (PLAN_TEXT_MAX_LENGTH + 1)))

    assert at_limit.status_code == 200
    assert over.status_code == 422
    assert over.json()["error"]["code"] == "VALIDATION_FAILED"
    assert advisor.calls == 1


def test_a_hard_stop_wins_over_an_unknown_demo_scenario(client: TestClient) -> None:
    # The real DemoAdapter: no override, scenarioId null, saw running in the plan.
    response = client.post(
        URL, json=body(scenarioId=None, planText="sagen går mens jeg skriver")
    )

    assert response.status_code == 200
    assert response.json()["hardStops"] == ["SAW_RUNNING"]
