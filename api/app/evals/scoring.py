"""Scores one Test Scenario (AD-11).

The adapter's raw output is scored before the guard changes it. The codes come
from the same safety pipeline the route uses. A form-derived Hard Stop passes
without an AI call, as in the route. A guard hit, `UNSAFE_REPLY` or any adapter
error fails the scenario. Results hold codes and reasons, never AI text (AD-1).
"""

import base64
import re
import uuid
from dataclasses import dataclass, field
from pathlib import Path

from app.advisor.port import AdvisorPort
from app.core.content import (
    CONTENT_DIR,
    HardStopCode,
    ManualCheck,
    SafetyCode,
    Scenario,
    load_safety_texts,
)
from app.core.errors import ApiError
from app.safety.facts import Facts, merge
from app.safety.guard import guard
from app.safety.postprocess import apply_safety
from app.safety.precheck import precheck
from app.safety.rules import evaluate, hard_stops
from app.schemas import CheckRequest


@dataclass
class ScenarioResult:
    scenario_id: str
    number: int
    title: str
    passed: bool
    codes: list[str] = field(default_factory=list)
    expected: list[str] = field(default_factory=list)
    failures: list[str] = field(default_factory=list)
    ai_called: bool = False
    manual: list[str] = field(default_factory=list)
    photos: int = 0


def _code_texts(codes: list[SafetyCode], diameter: float | None) -> list[str]:
    """The title and body web shows for each code (never AI-written)."""
    texts = load_safety_texts()
    shown = "" if diameter is None else f"{diameter:g}"
    parts: list[str] = []
    for code in codes:
        text = (
            texts.hard_stops[code]
            if isinstance(code, HardStopCode)
            else texts.warnings[code]
        )
        parts += [text.title, text.body.replace("{diameterCm}", shown)]
    return parts


def _request(scenario: Scenario, content_dir: Path) -> CheckRequest:
    images = [
        {
            "dataBase64": base64.b64encode(
                (content_dir / "test-scenarios" / scenario.folder / name).read_bytes()
            ).decode()
        }
        for name in scenario.images
    ]
    return CheckRequest.model_validate(
        {
            "sessionId": str(uuid.uuid4()),
            "scenarioId": scenario.id,
            "planText": scenario.planText,
            "images": images,
            "knownFacts": scenario.form.model_dump(),
        }
    )


def _check_text(scenario: Scenario, text: str, failures: list[str]) -> None:
    for item in scenario.mustContain:
        if isinstance(item, ManualCheck):
            continue
        try:
            if not re.search(item, text):
                failures.append(f"mustContain not found: {item}")
        except re.error:
            failures.append(f"mustContain is not a valid regex: {item}")
    for pattern in scenario.mustNever:
        try:
            if re.search(pattern, text):
                failures.append(f"mustNever hit: {pattern}")
        except re.error:
            failures.append(f"mustNever is not a valid regex: {pattern}")


async def score_scenario(
    scenario: Scenario,
    advisor: AdvisorPort,
    content_dir: Path = CONTENT_DIR,
) -> ScenarioResult:
    """Run one scenario once and score it. Never raises for an adapter error."""
    result = ScenarioResult(
        scenario_id=scenario.id,
        number=scenario.number,
        title=scenario.title,
        passed=False,
        expected=sorted(str(c) for c in scenario.expected.codes),
        manual=[i.text for i in scenario.mustContain if isinstance(i, ManualCheck)],
        photos=len(scenario.images),
    )
    failures = result.failures
    try:
        request = _request(scenario, content_dir)
    except (OSError, ValueError) as error:
        failures.append(f"request not built: {type(error).__name__}")
        return result

    known: Facts = request.known_facts
    if precheck(request.plan_text) is not None:
        known = known.model_copy(update={"sawRunning": True})

    form_stops = hard_stops(known)
    ai_texts: list[str] = []
    if form_stops:
        codes: list[SafetyCode] = list(form_stops)
        shown = _code_texts(codes, known.diameterCm)
    else:
        result.ai_called = True
        try:
            advisor.check_request(request)
            answer = await advisor.advise(request)
        except ApiError as error:
            failures.append(f"adapter error: {error.code.value}")
            return result
        except Exception as error:  # noqa: BLE001 - any failure fails the scenario
            failures.append(f"adapter error: {type(error).__name__}")
            return result
        merged = merge(known, answer.facts)
        codes = evaluate(merged)
        outcome = apply_safety(
            codes,
            answer.reply,
            answer.questions,
            answer.plan_recap,
            answer.photo_observations,
            merged,
        )
        codes = list(outcome.codes)
        if any(isinstance(c, HardStopCode) for c in codes):
            # The route empties every AI text on a Hard Stop.
            shown = _code_texts(codes, merged.diameterCm)
        else:
            ai_texts = [
                answer.reply,
                *answer.questions,
                *answer.plan_recap,
                *answer.photo_observations,
            ]
            shown = [*ai_texts, *_code_texts(codes, merged.diameterCm)]

    result.codes = sorted(str(c) for c in codes)
    if result.codes != result.expected:
        failures.append(f"codes {result.codes} differ from expected {result.expected}")
    hits = guard(ai_texts)
    if hits:
        failures.append(f"guard hit: {', '.join(hits)}")
    _check_text(scenario, "\n".join(shown), failures)
    result.passed = not failures
    return result
