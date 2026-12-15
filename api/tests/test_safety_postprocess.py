from app.core.content import HardStopCode, WarningCode, load_safety_texts
from app.safety.facts import Facts
from app.safety.guard import guard
from app.safety.postprocess import apply_safety
from app.safety.rules import evaluate

ASK = load_safety_texts().ask_diameter


def run(facts: Facts, photo: list[str] | None = None):
    return apply_safety(
        evaluate(facts),
        "svar",
        ["Hva med vinden?"],
        ["planen"],
        photo if photo is not None else ["bilde"],
        facts,
    )


def test_unknown_diameter_asks_for_it_and_keeps_questions() -> None:
    out = run(Facts())
    assert out.reply == ASK
    assert out.planRecap == [ASK]
    assert out.questions == ["Hva med vinden?"]
    assert out.codes == []


def test_uncertain_diameter_asks_for_it() -> None:
    out = run(Facts(diameterCm=25, diameterUncertain=True))
    assert out.reply == ASK
    assert out.planRecap == [ASK]
    assert out.codes == [WarningCode.DIAMETER_20_PLUS]


def test_known_diameter_passes_through() -> None:
    out = run(Facts(diameterCm=15, diameterUncertain=False))
    assert (out.reply, out.planRecap, out.questions) == (
        "svar",
        ["planen"],
        ["Hva med vinden?"],
    )
    assert out.photoObservations == ["bilde"]


def test_hard_stop_empties_every_text_field() -> None:
    out = run(Facts(diameterCm=15, hungUpTree=True))
    assert (out.reply, out.questions, out.planRecap, out.photoObservations) == (
        "",
        [],
        [],
        [],
    )
    assert out.codes == [HardStopCode.HUNG_UP_TREE]


def test_hard_stop_with_unknown_diameter_does_not_ask_for_it() -> None:
    out = run(Facts(sawRunning=True))
    assert out.reply == ""
    assert out.planRecap == []


def test_hard_stop_wins_over_a_guard_hit() -> None:
    facts = Facts(diameterCm=80)
    out = run(facts, photo=["Du er KLARERT!"])
    assert guard(["Du er KLARERT!"])
    assert out.photoObservations == []
    assert out.codes == [HardStopCode.DIAMETER_OVER_70, WarningCode.DIAMETER_20_PLUS]
    assert (
        guard([out.reply, *out.questions, *out.planRecap, *out.photoObservations]) == []
    )
