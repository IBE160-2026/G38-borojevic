import re
from pathlib import Path

import pytest

from app.core.content import HardStopCode, WarningCode
from app.safety import rules
from app.safety.facts import Facts, merge
from app.safety.rules import evaluate


def codes(**fields: object) -> list[str]:
    return [str(c) for c in evaluate(Facts(**fields))]


@pytest.mark.parametrize(
    ("cm", "expected"),
    [
        (0, []),
        (19, []),
        (19.5, []),
        (19.9, []),
        (20, ["DIAMETER_20_PLUS"]),
        (70, ["DIAMETER_20_PLUS"]),
        (70.5, ["DIAMETER_OVER_70", "DIAMETER_20_PLUS"]),
        (71, ["DIAMETER_OVER_70", "DIAMETER_20_PLUS"]),
    ],
)
def test_diameter_boundaries(cm: float, expected: list[str]) -> None:
    assert codes(diameterCm=cm) == expected


@pytest.mark.parametrize(
    ("fields", "stops"),
    [
        ({"isOak": True, "diameterCm": 62}, False),
        ({"isOak": True, "diameterCm": 63}, True),
        ({"isOak": True, "visiblyHollow": True, "diameterCm": 29}, False),
        ({"isOak": True, "visiblyHollow": True, "diameterCm": 30}, True),
        ({"isOak": True, "visiblyHollow": True}, True),
        ({"isOak": True, "visiblyHollow": True, "diameterCm": None}, True),
        ({"isOak": True, "diameterCm": None}, False),
        ({"isOak": True, "visiblyHollow": False, "diameterCm": 40}, False),
        ({"isOak": False, "visiblyHollow": True, "diameterCm": 40}, False),
        ({"isOak": None, "visiblyHollow": True, "diameterCm": 65}, False),
        ({"isOak": False, "diameterCm": 65}, False),
    ],
)
def test_hollow_oak(fields: dict[str, object], stops: bool) -> None:
    assert ("HOLLOW_OAK" in codes(**fields)) is stops


def test_only_true_derives_a_code() -> None:
    assert codes() == []
    assert (
        codes(
            sawRunning=False,
            powerLineInFallZone=False,
            hungUpTree=False,
            buildingOrRoadInFallZone=False,
        )
        == []
    )
    assert codes(someonePresent=True, diameterUncertain=True) == []


def test_every_code_is_derived_and_priority_is_fixed() -> None:
    result = evaluate(
        Facts(
            diameterCm=80,
            isOak=True,
            sawRunning=True,
            powerLineInFallZone=True,
            hungUpTree=True,
            buildingOrRoadInFallZone=True,
        )
    )
    assert [str(c) for c in result] == [
        "SAW_RUNNING",
        "POWER_LINE",
        "HUNG_UP_TREE",
        "HOLLOW_OAK",
        "DIAMETER_OVER_70",
        "DIAMETER_20_PLUS",
        "BUILDING_OR_ROAD_IN_FALL_ZONE",
    ]
    assert {c.value for c in result} == {c.value for c in HardStopCode} | {
        c.value for c in WarningCode
    }


def test_merge_keeps_known_values_and_fills_nulls() -> None:
    known = Facts(diameterCm=25, isOak=None, sawRunning=False, someonePresent=False)
    new = Facts(diameterCm=80, isOak=True, hungUpTree=False, someonePresent=True)
    merged = merge(known, new)
    assert merged.diameterCm == 25
    assert merged.isOak is True
    assert merged.someonePresent is False
    assert merged.hungUpTree is False
    assert merged.powerLineInFallZone is None


def test_merge_keeps_a_hazard_true() -> None:
    assert merge(Facts(hungUpTree=True), Facts(hungUpTree=False)).hungUpTree is True
    assert merge(Facts(hungUpTree=True), Facts()).hungUpTree is True
    assert merge(Facts(powerLineInFallZone=False), Facts(powerLineInFallZone=True)) == (
        Facts(powerLineInFallZone=True)
    )
    assert merge(Facts(), Facts(sawRunning=True)).sawRunning is True


def test_merge_isoak_true_wins_over_a_form_false() -> None:
    assert merge(Facts(isOak=False), Facts(isOak=True)).isOak is True
    assert merge(Facts(isOak=True), Facts(isOak=False)).isOak is True
    assert merge(Facts(isOak=False), Facts(isOak=False)).isOak is False


def test_merge_fills_a_null_diameter() -> None:
    assert merge(Facts(), Facts(diameterCm=33)).diameterCm == 33


def test_diameter_uncertain_goes_with_the_diameter_it_describes() -> None:
    # A measured diameter from the form is not made uncertain by the photo.
    measured = merge(Facts(diameterCm=25), Facts(diameterCm=40, diameterUncertain=True))
    assert (measured.diameterCm, measured.diameterUncertain) == (25, None)
    # A diameter from the adapter brings its own uncertainty along.
    guessed = merge(Facts(), Facts(diameterCm=40, diameterUncertain=True))
    assert (guessed.diameterCm, guessed.diameterUncertain) == (40, True)
    assert merge(Facts(), Facts(diameterCm=40)).diameterUncertain is None
    # No diameter on either side: the flag is merged like any other field.
    assert merge(Facts(), Facts(diameterUncertain=True)).diameterUncertain is True


def test_thresholds_apply_to_an_uncertain_diameter() -> None:
    assert codes(diameterCm=75, diameterUncertain=True) == [
        "DIAMETER_OVER_70",
        "DIAMETER_20_PLUS",
    ]
    assert codes(diameterCm=25, diameterUncertain=True) == ["DIAMETER_20_PLUS"]


THRESHOLD = re.compile(r"(?<![\d.,])(?:20|30|63|70)(?![\d])")
ROOT = Path(__file__).resolve().parents[1] / "app"


def test_prompts_contain_no_threshold_number() -> None:
    files = [
        p
        for p in (ROOT / "advisor" / "prompts").rglob("*")
        if p.is_file() and p.suffix != ".pyc"
    ]
    problems = [
        f"{p.name}: {m.group()}"
        for p in files
        for m in THRESHOLD.finditer(p.read_text(encoding="utf-8"))
    ]
    assert problems == []


def test_threshold_scan_would_catch_a_number() -> None:
    assert THRESHOLD.search("Over 70 cm skal du stoppe")
    assert not THRESHOLD.search("kl. 1700 og 2,30")


def test_thresholds_live_only_in_rules() -> None:
    others = [p for p in (ROOT / "safety").glob("*.py") if p.name != "rules.py"]
    assert others
    for path in others:
        assert not THRESHOLD.search(path.read_text(encoding="utf-8")), path.name
    assert (
        rules.WARN_DIAMETER_CM,
        rules.HOLLOW_DIAMETER_CM,
        rules.OAK_DIAMETER_CM,
        rules.STOP_DIAMETER_CM,
    ) == (20, 30, 63, 70)
