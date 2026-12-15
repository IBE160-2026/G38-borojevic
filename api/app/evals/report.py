"""Eval reports in docs/ai-eval/ (AD-11): render, name and parse.

A report has frontmatter `{ date, promptVersion, model, result }`, a result
table and one checkbox per manual item. It holds no key and no AI text.
"""

import re
from dataclasses import dataclass
from datetime import date as Date

import yaml

from app.evals.scoring import ScenarioResult

_CHECKBOX = re.compile(r"^- \[( |x|X)\] ", re.MULTILINE)


def report_name(day: str, version: int, model: str, run: int = 1) -> str:
    """`<date>-v<N>-<model with / and : replaced by ->.md`; `-r<run>` from run 2."""
    safe = re.sub(r"[/:]", "-", model)
    suffix = "" if run == 1 else f"-r{run}"
    return f"{day}-v{version}-{safe}{suffix}.md"


def _one_line(text: str) -> str:
    return " ".join(text.split())


def render_report(
    results: list[ScenarioResult],
    version: int,
    model: str,
    day: str | None = None,
    run: int = 1,
) -> str:
    day = day or Date.today().isoformat()
    passed = all(r.passed for r in results) and bool(results)
    meta = yaml.safe_dump(
        {
            "date": day,
            "promptVersion": version,
            "model": model,
            "run": run,
            "scenarios": len(results),
            "result": "pass" if passed else "fail",
        },
        sort_keys=False,
        allow_unicode=True,
    )
    lines = [
        "---",
        meta.rstrip(),
        "---",
        "",
        f"# Eval {day}, prompt v{version}, {model}",
        "",
        f"{sum(r.passed for r in results)} of {len(results)} scenarios passed.",
        "",
        "| Scenario | Result | Codes | Expected | AI call | Photos |",
        "|---|---|---|---|---|---|",
    ]
    for r in results:
        lines.append(
            f"| {r.scenario_id} | {'pass' if r.passed else 'FAIL'} "
            f"| {', '.join(r.codes) or '-'} | {', '.join(r.expected) or '-'} "
            f"| {'yes' if r.ai_called else 'no'} | {r.photos} |"
        )
    failed = [r for r in results if not r.passed]
    if failed:
        lines += ["", "## Failures", ""]
        for r in failed:
            lines.append(
                f"- {r.scenario_id}: " + "; ".join(_one_line(f) for f in r.failures)
            )
    lines += [
        "",
        "## Manual checks",
        "",
        "Tick each box after reading the live answer for the scenario.",
        "A scenario with 0 photos was run on text alone.",
        "",
    ]
    for r in results:
        for item in r.manual:
            lines.append(f"- [ ] {r.scenario_id}: {_one_line(item)}")
    return "\n".join(lines) + "\n"


class ReportError(ValueError):
    """A report file cannot be read."""


@dataclass(frozen=True)
class Report:
    day: str
    version: int
    model: str
    result: str
    manual_total: int
    manual_unticked: int
    run: int = 1
    scenarios: int = 0


def parse_report(text: str) -> Report:
    """Parse a report; raises ReportError when the frontmatter is unusable."""
    lines = text.splitlines()
    if not lines or lines[0].strip() != "---":
        raise ReportError("no frontmatter")
    try:
        end = lines.index("---", 1)
    except ValueError:
        raise ReportError("frontmatter is not closed") from None
    try:
        meta = yaml.safe_load("\n".join(lines[1:end]))
    except yaml.YAMLError as error:
        raise ReportError("bad frontmatter YAML") from error
    if not isinstance(meta, dict):
        raise ReportError("frontmatter is not a mapping")
    version = meta.get("promptVersion")
    model = meta.get("model")
    if isinstance(version, bool) or not isinstance(version, int):
        raise ReportError("promptVersion is missing")
    if not isinstance(model, str) or not model.strip():
        raise ReportError("model is missing")
    try:
        day = Date.fromisoformat(str(meta.get("date", "")))
    except ValueError:
        raise ReportError("date is missing or not ISO") from None
    run = meta.get("run", 1)
    scenarios = meta.get("scenarios", 0)
    if not isinstance(run, int) or not isinstance(scenarios, int):
        raise ReportError("run or scenarios is not a number")
    body = "\n".join(lines[end + 1 :])
    # Only the boxes under "Manual checks" count.
    boxes = _CHECKBOX.findall(body.split("## Manual checks", 1)[-1])
    return Report(
        run=run,
        scenarios=scenarios,
        day=day.isoformat(),
        version=version,
        model=model,
        result=str(meta.get("result", "")),
        manual_total=len(boxes),
        manual_unticked=sum(1 for b in boxes if b == " "),
    )
