"""`uv run felleklar-eval`: every Test Scenario once through the live adapter.

Uses the same adapter and model factory as the route (ZDR, no data
collection, require_parameters). Exit 0 when all pass, 1 when any fails, 2
without a key or model (no report is written then).
"""

import asyncio
import sys
from datetime import date

from app.advisor.openrouter import OpenRouterAdapter
from app.advisor.prompts import PROMPT_VERSION
from app.core.content import load_scenarios
from app.core.settings import get_settings
from app.evals.gate import REPORT_DIR
from app.evals.report import render_report, report_name
from app.evals.scoring import ScenarioResult, score_scenario


async def run_all(adapter: OpenRouterAdapter) -> list[ScenarioResult]:
    results: list[ScenarioResult] = []
    for scenario in load_scenarios():
        result = await score_scenario(scenario, adapter)
        print(
            f"{'pass' if result.passed else 'FAIL'}  {result.scenario_id}  "
            f"{'; '.join(result.failures)}",
            flush=True,
        )
        results.append(result)
    return results


def main() -> int:
    settings = get_settings()
    model = settings.model
    if settings.mode == "demo" or model is None:
        print(
            "felleklar-eval needs OPENROUTER_API_KEY and OPENROUTER_MODEL in .env. "
            "No report written.",
            file=sys.stderr,
        )
        return 2
    results = asyncio.run(run_all(OpenRouterAdapter()))
    day = date.today().isoformat()
    REPORT_DIR.mkdir(parents=True, exist_ok=True)
    # A rerun never overwrites an earlier report (its ticked boxes are evidence).
    run = 1
    while (REPORT_DIR / report_name(day, PROMPT_VERSION, model, run)).exists():
        run += 1
    path = REPORT_DIR / report_name(day, PROMPT_VERSION, model, run)
    path.write_text(
        render_report(results, PROMPT_VERSION, model, day, run), encoding="utf-8"
    )
    print(f"Report: {path}")
    return 0 if all(r.passed for r in results) else 1


if __name__ == "__main__":
    sys.exit(main())
