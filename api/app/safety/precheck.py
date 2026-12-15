"""Saw pre-check (AD-5): a plan text that says the saw runs is a Hard Stop."""

from app.core.content import HardStopCode, load_safety_json
from app.core.text import normalize


def load_phrases() -> list[str]:
    phrases = (normalize(p) for p in load_safety_json("saw-running-phrases.json"))
    return [p for p in phrases if p]  # an empty phrase would match every text


def precheck(plan_text: str) -> HardStopCode | None:
    """SAW_RUNNING when a phrase is a substring of the plan text, else None.

    False positives are accepted: "sagen går ikke" still stops.
    """
    text = normalize(plan_text)
    if any(phrase in text for phrase in load_phrases()):
        return HardStopCode.SAW_RUNNING
    return None
