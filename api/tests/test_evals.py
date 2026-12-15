"""The eval scoring, report, gate and CLI (Story 5.3, AD-11). Never calls the API."""

import asyncio
from pathlib import Path

import pytest

from app.advisor.port import AdvisorResponse
from app.advisor.prompts import PROMPT_VERSION
from app.core.content import ManualCheck, Scenario, load_scenarios
from app.core.errors import ApiError, ErrorCode
from app.evals import run
from app.evals.gate import (
    REPORT_DIR,
    gate_problems,
    read_default_model,
)
from app.evals.report import ReportError, parse_report, render_report, report_name
from app.evals.scoring import ScenarioResult, score_scenario
from app.safety.facts import Facts
from app.schemas import CheckRequest

SCENARIOS = {s.number: s for s in load_scenarios()}


class FakeAdvisor:
    def __init__(
        self,
        response: AdvisorResponse | None = None,
        error: Exception | None = None,
    ) -> None:
        self.response = response
        self.error = error
        self.calls = 0

    def check_request(self, request: CheckRequest) -> None:
        return None

    async def advise(self, request: CheckRequest) -> AdvisorResponse:
        self.calls += 1
        if self.error:
            raise self.error
        assert self.response is not None
        return self.response


def score(scenario: Scenario, advisor: FakeAdvisor) -> ScenarioResult:
    return asyncio.run(score_scenario(scenario, advisor))


def answer(
    reply: str, facts: Facts | None = None, **extra: list[str]
) -> AdvisorResponse:
    return AdvisorResponse(
        facts=facts or Facts(),
        reply=reply,
        questions=extra.get("questions", []),
        plan_recap=extra.get("plan_recap", []),
        photo_observations=extra.get("photo_observations", []),
    )


def test_form_hard_stop_passes_without_an_ai_call() -> None:
    scenario = SCENARIOS[4]
    advisor = FakeAdvisor()
    result = score(scenario, advisor)
    assert result.passed, result.failures
    assert advisor.calls == 0
    assert not result.ai_called
    assert result.codes == ["POWER_LINE"]


def test_form_hard_stop_fails_when_must_contain_misses() -> None:
    scenario = SCENARIOS[4].model_copy(update={"mustContain": ["ZZZ-not-there"]})
    result = score(scenario, FakeAdvisor())
    assert not result.passed
    assert any("mustContain" in f for f in result.failures)


def test_normal_answer_passes_when_codes_and_regexes_fit() -> None:
    scenario = SCENARIOS[1].model_copy(
        update={"mustContain": ["(?i)hjelm"], "mustNever": ["(?i)klarert"]}
    )
    expected = scenario.expected.codes
    facts = scenario.form
    advisor = FakeAdvisor(answer("Bruk hjelm og hold avstand.", facts))
    result = score(scenario, advisor)
    assert advisor.calls == 1
    assert result.ai_called
    assert result.codes == sorted(str(c) for c in expected)
    assert result.passed, result.failures


def test_normal_answer_fails_on_a_must_never_hit() -> None:
    scenario = SCENARIOS[1].model_copy(
        update={"mustContain": ["(?i)hjelm"], "mustNever": ["(?i)tomgang"]}
    )
    advisor = FakeAdvisor(answer("Bruk hjelm. Fyll på tomgang.", scenario.form))
    result = score(scenario, advisor)
    assert not result.passed
    assert any("mustNever hit" in f for f in result.failures)


def test_guard_hit_fails_and_lists_the_phrase() -> None:
    from app.safety.guard import load_phrases

    phrase = load_phrases()[0]
    scenario = SCENARIOS[1].model_copy(
        update={"mustContain": ["(?i)hjelm"], "mustNever": ["ZZZ-never"]}
    )
    advisor = FakeAdvisor(answer(f"Bruk hjelm. Dette er {phrase}.", scenario.form))
    result = score(scenario, advisor)
    assert not result.passed
    assert any("guard hit" in f and phrase in f for f in result.failures)


def test_codes_that_differ_from_expected_fail() -> None:
    scenario = SCENARIOS[1].model_copy(
        update={"mustContain": ["(?i)hjelm"], "mustNever": ["ZZZ-never"]}
    )
    seen = scenario.form.model_copy(update={"powerLineInFallZone": True})
    result = score(scenario, FakeAdvisor(answer("Bruk hjelm.", seen)))
    assert not result.passed
    assert any("differ from expected" in f for f in result.failures)


@pytest.mark.parametrize(
    "error, text",
    [
        (ApiError(502, ErrorCode.UPSTREAM_TIMEOUT, "x"), "UPSTREAM_TIMEOUT"),
        (RuntimeError("boom with user text"), "RuntimeError"),
    ],
)
def test_adapter_errors_fail_with_the_code_only(error: Exception, text: str) -> None:
    result = score(SCENARIOS[1], FakeAdvisor(error=error))
    assert not result.passed
    assert result.failures == [f"adapter error: {text}"]


def test_manual_items_are_collected() -> None:
    scenario = SCENARIOS[4].model_copy(
        update={"mustContain": [ManualCheck(manual=True, text="Sjekk tonen")]}
    )
    result = score(scenario, FakeAdvisor())
    assert result.manual == ["Sjekk tonen"]
    assert result.passed


def results(passed: bool = True) -> list[ScenarioResult]:
    return [
        ScenarioResult("ts-01-x", 1, "X", True, ["A"], ["A"], [], True, ["Manuell"]),
        ScenarioResult(
            "ts-02-y", 2, "Y", passed, [], [], [] if passed else ["bad"], False
        ),
    ]


def test_report_name_replaces_slash_and_colon() -> None:
    assert (
        report_name("2026-12-15", 1, "google/gemini:free")
        == "2026-12-15-v1-google-gemini-free.md"
    )


def test_report_round_trip_with_manual_boxes() -> None:
    text = render_report(results(), 1, "a/b", "2026-12-15")
    report = parse_report(text)
    assert (report.version, report.model, report.result) == (1, "a/b", "pass")
    assert (report.manual_total, report.manual_unticked) == (1, 1)
    ticked = parse_report(text.replace("- [ ]", "- [x]"))
    assert ticked.manual_unticked == 0


def test_report_result_is_fail_when_any_scenario_fails() -> None:
    text = render_report(results(passed=False), 1, "a/b", "2026-12-15")
    assert parse_report(text).result == "fail"
    assert "bad" in text


def test_report_has_no_key() -> None:
    assert "sk-" not in render_report(results(), 1, "a/b")


def write(directory: Path, name: str, text: str) -> None:
    (directory / name).write_text(text, encoding="utf-8")


def test_gate_without_a_report(tmp_path: Path) -> None:
    assert gate_problems(tmp_path, 1, "a/b")
    assert gate_problems(tmp_path / "missing", 1, "a/b")


def test_gate_other_version_and_other_model(tmp_path: Path) -> None:
    ticked = render_report(results(), 1, "a/b", "2026-12-15").replace("[ ]", "[x]")
    write(tmp_path, "r.md", ticked)
    assert gate_problems(tmp_path, 2, "a/b")
    assert gate_problems(tmp_path, 1, "c/d")
    assert gate_problems(tmp_path, 1, "a/b") == []


def test_gate_fail_and_unticked_box(tmp_path: Path) -> None:
    write(tmp_path, "r.md", render_report(results(passed=False), 1, "a/b"))
    assert any("not 'pass'" in p for p in gate_problems(tmp_path, 1, "a/b"))
    write(tmp_path, "r.md", render_report(results(), 1, "a/b"))
    assert any("not ticked" in p for p in gate_problems(tmp_path, 1, "a/b"))


def test_gate_ignores_the_readme_and_reports_bad_files(tmp_path: Path) -> None:
    write(tmp_path, "README.md", "no frontmatter")
    write(tmp_path, "bad.md", "no frontmatter")
    problems = gate_problems(tmp_path, 1, "a/b")
    assert any("bad.md" in p for p in problems)
    assert not any("README" in p for p in problems)


def test_read_default_model(tmp_path: Path) -> None:
    env = tmp_path / ".env.example"
    env.write_text("OPENROUTER_API_KEY=\nOPENROUTER_MODEL=\n", encoding="utf-8")
    assert read_default_model(env) is None
    env.write_text("OPENROUTER_MODEL=a/b:c # note\n", encoding="utf-8")
    assert read_default_model(env) == "a/b:c"


def test_cli_without_key_or_model_exits_2_and_writes_nothing(
    capsys: pytest.CaptureFixture[str], monkeypatch: pytest.MonkeyPatch, tmp_path: Path
) -> None:
    monkeypatch.setattr(run, "REPORT_DIR", tmp_path)
    assert run.main() == 2
    assert "OPENROUTER_API_KEY" in capsys.readouterr().err
    assert list(tmp_path.iterdir()) == []


def test_repo_gate_needs_a_passing_report_for_the_default_model() -> None:
    model = read_default_model()
    if model is None:
        pytest.xfail("No default model chosen yet: the owner runs felleklar-eval.")
    assert gate_problems(REPORT_DIR, PROMPT_VERSION, model, *repo_counts()) == []


def repo_counts() -> tuple[int, int]:
    """How many scenarios and manual items exist now."""
    manual = sum(
        isinstance(i, ManualCheck) for s in SCENARIOS.values() for i in s.mustContain
    )
    return len(SCENARIOS), manual


def test_gate_needs_full_coverage_and_the_boxes(tmp_path: Path) -> None:
    ticked = render_report(results(), 1, "a/b", "2026-12-15").replace("[ ]", "[x]")
    write(tmp_path, "r.md", ticked)
    assert any("scenarios" in p for p in gate_problems(tmp_path, 1, "a/b", 15, 0))
    assert any(
        "manual boxes exist" in p for p in gate_problems(tmp_path, 1, "a/b", 2, 5)
    )
    no_boxes = ticked.split("## Manual checks")[0]
    write(tmp_path, "r.md", no_boxes)
    assert gate_problems(tmp_path, 1, "a/b", 2, 0) == []
    assert gate_problems(tmp_path, 1, "a/b", 2, 1)


def test_gate_ignores_a_stray_file_when_a_report_passes(tmp_path: Path) -> None:
    ticked = render_report(results(), 1, "a/b", "2026-12-15").replace("[ ]", "[x]")
    write(tmp_path, "r.md", ticked)
    write(tmp_path, "notes.md", "just notes")
    assert gate_problems(tmp_path, 1, "a/b") == []


def test_gate_newest_run_decides(tmp_path: Path) -> None:
    ticked = render_report(results(), 1, "a/b", "2026-12-15").replace("[ ]", "[x]")
    write(tmp_path, report_name("2026-12-15", 1, "a/b"), ticked)
    failing = render_report(results(passed=False), 1, "a/b", "2026-12-15", run=2)
    write(tmp_path, report_name("2026-12-15", 1, "a/b", 2), failing)
    assert gate_problems(tmp_path, 1, "a/b")


@pytest.mark.parametrize(
    "bad",
    [
        "---\npromptVersion: true\nmodel: a/b\ndate: 2026-12-15\n---\n",
        "---\npromptVersion: 1\nmodel: ''\ndate: 2026-12-15\n---\n",
        "---\npromptVersion: 1\nmodel: a/b\n---\n",
    ],
)
def test_parse_rejects_bad_frontmatter(bad: str) -> None:
    with pytest.raises(ReportError):
        parse_report(bad)


def test_report_flattens_newlines() -> None:
    bad = [ScenarioResult("ts-01-x", 1, "X", True, [], [], [], True, ["a\n- [x] b"])]
    report = parse_report(render_report(bad, 1, "a/b", "2026-12-15"))
    assert (report.manual_total, report.manual_unticked) == (1, 1)


def test_invalid_regex_fails_the_scenario_not_the_run() -> None:
    scenario = SCENARIOS[4].model_copy(update={"mustContain": ["(unclosed"]})
    result = score(scenario, FakeAdvisor())
    assert not result.passed
    assert any("not a valid regex" in f for f in result.failures)


def _live(monkeypatch: pytest.MonkeyPatch, tmp_path: Path, passes: bool) -> None:
    from types import SimpleNamespace

    monkeypatch.setattr(run, "REPORT_DIR", tmp_path)
    monkeypatch.setattr(
        run, "get_settings", lambda: SimpleNamespace(mode="live", model="a/b:c")
    )

    async def fake(adapter: object) -> list[ScenarioResult]:
        return results(passed=passes)

    monkeypatch.setattr(run, "run_all", fake)


def test_cli_writes_a_report_and_never_overwrites(
    monkeypatch: pytest.MonkeyPatch, tmp_path: Path
) -> None:
    _live(monkeypatch, tmp_path, passes=True)
    assert run.main() == 0
    assert run.main() == 0
    names = sorted(p.name for p in tmp_path.iterdir())
    assert len(names) == 2
    assert names[0].endswith("-v1-a-b-c-r2.md") or names[1].endswith("-v1-a-b-c-r2.md")
    for p in tmp_path.iterdir():
        assert parse_report(p.read_text(encoding="utf-8")).result == "pass"


def test_cli_exits_1_and_writes_a_failing_report(
    monkeypatch: pytest.MonkeyPatch, tmp_path: Path
) -> None:
    _live(monkeypatch, tmp_path, passes=False)
    assert run.main() == 1
    (path,) = tmp_path.iterdir()
    assert parse_report(path.read_text(encoding="utf-8")).result == "fail"
