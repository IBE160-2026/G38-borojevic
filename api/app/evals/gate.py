"""The all-pass gate (AD-11): a passing report must exist for the current
prompt version and the default model, with every manual box ticked."""

import re
from pathlib import Path

from app.core.content import CONTENT_DIR
from app.evals.report import Report, ReportError, parse_report

REPO_ROOT = CONTENT_DIR.parent
REPORT_DIR = REPO_ROOT / "docs" / "ai-eval"
ENV_EXAMPLE = REPO_ROOT / ".env.example"

_MODEL_LINE = re.compile(r"^\s*OPENROUTER_MODEL\s*=\s*(.*)$")


def read_default_model(env_example: Path = ENV_EXAMPLE) -> str | None:
    """The `OPENROUTER_MODEL` value in `.env.example`, or None when empty."""
    for line in env_example.read_text(encoding="utf-8").splitlines():
        match = _MODEL_LINE.match(line)
        if match:
            value = match.group(1).split(" #", 1)[0].strip().strip("\"'")
            return value or None
    return None


def gate_problems(
    directory: Path,
    version: int,
    model: str,
    scenarios: int = 0,
    manual: int = 0,
) -> list[str]:
    """Why the gate is not met; an empty list means it is.

    `scenarios` and `manual` are how many scenarios and manual items exist now:
    the report must cover at least that many.
    """
    unreadable: list[str] = []
    problems: list[str] = []
    reports: list[tuple[str, Report]] = []
    for path in sorted(directory.glob("*.md")) if directory.is_dir() else []:
        if path.name.lower() == "readme.md":
            continue
        try:
            reports.append((path.name, parse_report(path.read_text(encoding="utf-8"))))
        except ReportError as error:
            unreadable.append(f"{path.name}: unreadable report ({error})")
    if not reports:
        return [*unreadable, f"no report in {directory.name}/"]
    matching = [(n, r) for n, r in reports if r.version == version and r.model == model]
    if not matching:
        others = sorted({f"v{r.version} {r.model}" for _, r in reports})
        return [
            *unreadable,
            f"no report for prompt v{version} and model {model} (found {others})",
        ]
    # The newest report for this prompt and model decides.
    name, report = max(matching, key=lambda item: (item[1].day, item[1].run))
    if report.result != "pass":
        problems.append(f"{name}: result is {report.result!r}, not 'pass'")
    if report.scenarios < scenarios:
        problems.append(f"{name}: covers {report.scenarios} of {scenarios} scenarios")
    if report.manual_total < manual:
        problems.append(f"{name}: {report.manual_total} of {manual} manual boxes exist")
    if report.manual_unticked:
        problems.append(
            f"{name}: {report.manual_unticked} of {report.manual_total} "
            "manual boxes are not ticked"
        )
    return problems
