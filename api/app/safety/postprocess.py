"""Hard Stop and diameter-first handling of one answer (AD-5, AD-6).

Takes plain fields: the route (routes/field_helper.py) and the eval
(evals/scoring.py) both wrap it around their own response.
The guard runs after this, never before: a Hard Stop is never turned into
UNSAFE_REPLY.
"""

from dataclasses import dataclass

from app.core.content import HardStopCode, SafetyCode, load_safety_texts
from app.safety.facts import Facts


@dataclass(frozen=True)
class SafetyOutcome:
    reply: str
    questions: list[str]
    planRecap: list[str]
    photoObservations: list[str]
    codes: list[SafetyCode]


def apply_safety(
    codes: list[SafetyCode],
    reply: str,
    questions: list[str],
    plan_recap: list[str],
    photo_observations: list[str],
    facts: Facts,
) -> SafetyOutcome:
    """Empty every AI text on a Hard Stop; ask for the diameter when unknown."""
    if any(isinstance(code, HardStopCode) for code in codes):
        return SafetyOutcome("", [], [], [], list(codes))
    if facts.diameterCm is None or facts.diameterUncertain is True:
        ask = load_safety_texts().ask_diameter
        return SafetyOutcome(
            ask,
            list(questions),
            [ask],
            list(photo_observations),
            list(codes),
        )
    return SafetyOutcome(
        reply, list(questions), list(plan_recap), list(photo_observations), list(codes)
    )
