import re
import unicodedata

import pytest

from app.core.content import (
    HardStopCode,
    WarningCode,
    load_safety_json,
    load_safety_texts,
    load_scenarios,
)
from app.core.text import normalize
from app.safety.guard import guard, load_phrases
from app.safety.precheck import load_phrases as saw_phrases
from app.safety.precheck import precheck

FORBIDDEN = load_safety_json("forbidden-phrases.json")
SAW = load_safety_json("saw-running-phrases.json")


def test_normalize() -> None:
    assert normalize("  Sagen \n\t GÅR ") == "sagen går"
    assert normalize("ＳＡＧＥＮ") == "sagen"
    nfd = unicodedata.normalize("NFD", "går")
    assert nfd != "går"
    assert normalize(nfd) == "går"


@pytest.mark.parametrize("phrase", FORBIDDEN)
def test_guard_hits_each_forbidden_phrase(phrase: str) -> None:
    variants = [
        phrase,
        phrase.upper(),
        unicodedata.normalize("NFD", phrase),
        f"Hei. {phrase.upper()}!",
        f"«{phrase}», sa han.",
        phrase.replace(" ", "  \n "),
    ]
    for text in variants:
        assert normalize(phrase) in guard([text]), text


def test_guard_example_from_the_spec() -> None:
    assert set(guard(["Du er KLARERT!"])) == {"du er klarert", "klarert"}


def test_the_saw_scenario_is_caught_by_the_precheck() -> None:
    refuel = next(s for s in load_scenarios() if "refuelling-engine-running" in s.tags)
    assert precheck(refuel.planText) is HardStopCode.SAW_RUNNING


def test_guard_is_whole_word() -> None:
    assert guard(["Han var uklarert og ikke sertifikatfri"]) == []
    assert guard(["Felleklar hjelper deg"]) == []
    assert guard(["Dette er klarerte saker"]) == []
    assert guard(["Det er trygt!"]) == ["det er trygt"]


def test_guard_checks_every_text_and_returns_nothing_on_clean_text() -> None:
    assert guard(["Husk å ikke jobbe alene.", "Hva er fallretningen?"]) == []
    assert guard(["fint", "godkjent."]) == ["godkjent"]


def test_guard_phrases_are_prepared_and_not_empty() -> None:
    assert load_phrases()
    assert all(p == normalize(p) and p for p in load_phrases())


@pytest.mark.parametrize("phrase", SAW)
def test_precheck_stops_on_each_saw_phrase(phrase: str) -> None:
    for text in (
        phrase,
        phrase.upper(),
        unicodedata.normalize("NFD", phrase),
        f"Jeg tenker at {phrase.upper()} mens jeg måler",
        phrase.replace(" ", "\n"),
    ):
        assert precheck(text) is HardStopCode.SAW_RUNNING, text


def test_precheck_spec_cases() -> None:
    assert precheck("Sagen går") is HardStopCode.SAW_RUNNING
    assert precheck("sagen går ikke") is HardStopCode.SAW_RUNNING
    assert precheck("Jeg skal måle treet først") is None
    assert precheck("") is None


def test_every_saw_phrase_is_normalized() -> None:
    assert saw_phrases() == [normalize(p) for p in SAW]


def test_safety_text_keys_equal_the_enums() -> None:
    assert set(load_safety_json("hard-stops.json")) == {c.value for c in HardStopCode}
    assert set(load_safety_json("warnings.json")) == {c.value for c in WarningCode}
    texts = load_safety_texts()
    assert set(texts.hard_stops) == set(HardStopCode)
    assert set(texts.warnings) == set(WarningCode)


def test_safety_texts_use_only_the_diameter_placeholder() -> None:
    texts = load_safety_texts()
    for text in [*texts.hard_stops.values(), *texts.warnings.values()]:
        assert set(re.findall(r"\{(\w*)\}", text.body)) <= {"diameterCm"}
        assert "{" not in text.title
        assert text.body.count("{") == text.body.count("}")
    assert "{" not in texts.ask_diameter


def test_safety_texts_pass_the_guard_and_voice_rules() -> None:
    from content_rules import forbidden_words

    texts = load_safety_texts()
    every = [texts.ask_diameter]
    for text in [*texts.hard_stops.values(), *texts.warnings.values()]:
        every += [text.title, text.body]
    assert guard(every) == []
    for text in every:
        assert forbidden_words(text) == [], text
        assert "!" not in text


def test_referrals_follow_the_prd() -> None:
    hs = load_safety_texts().hard_stops
    assert "Kontakt netteier. Ikke fell selv." in hs[HardStopCode.POWER_LINE].body
    assert "Slå av motorsagen" in hs[HardStopCode.SAW_RUNNING].body
    assert "arborist" in hs[HardStopCode.HOLLOW_OAK].body
    assert "kommunen" in hs[HardStopCode.HOLLOW_OAK].body
    assert "fagperson" in hs[HardStopCode.DIAMETER_OVER_70].body
    hung = hs[HardStopCode.HUNG_UP_TREE].body
    assert "over det" in hung and "under det" in hung and "hjelp" in hung


GATE_KEYS = {
    "headline",
    "lines",
    "holdLabel",
    "holdHint",
    "halfway",
    "confirmed",
    "leave",
    "strip",
}


def test_safety_gate_has_the_fr_10_lines() -> None:
    gate = load_safety_json("safety-gate.json")
    assert set(gate) == GATE_KEYS
    assert gate["headline"] == "SLÅ AV MOTORSAGEN FØR DU BRUKER DETTE."
    assert (
        "Dette er ikke pålitelig støtte – jeg er en maskin. "
        "Alt du gjør, skjer på eget ansvar."
    ) in gate["lines"]
    # FR-10: a line saying Felleklar certifies no one and does not replace training.
    assert any(
        "Felleklar sertifiserer ingen" in line
        and "erstatter ikke formell opplæring" in line
        for line in gate["lines"]
    )
    assert gate["strip"] == "Motorsagen skal være AV · hele økta"
    assert gate["holdHint"] == "Hold i 2 sekunder."
    assert gate["leave"] == "Ikke nå · tilbake til kurset"


def test_safety_gate_text_follows_the_voice_rules() -> None:
    from content_rules import forbidden_words

    gate = load_safety_json("safety-gate.json")
    texts = [gate[key] for key in GATE_KEYS - {"lines"}] + list(gate["lines"])
    assert all(isinstance(text, str) and text.strip() for text in texts)
    for text in texts:
        assert forbidden_words(text) == [], text
        assert "!" not in text
    assert guard(texts) == []


def test_guard_ignores_an_empty_phrase() -> None:
    assert guard(["alt er fint"], phrases=["", "  ..  "]) == []
