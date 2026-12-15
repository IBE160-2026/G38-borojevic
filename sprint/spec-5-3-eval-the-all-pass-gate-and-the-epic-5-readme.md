---
title: 'Story 5.3: Eval, the all-pass gate and the Epic 5 README'
type: 'feature'
created: '2026-12-15'
status: 'in-progress'
baseline_revision: '12044392da3870917c234c90b2702c1927714d3c'
review_loop_iteration: 0
followup_review_recommended: false
context: ['{project-root}/docs/architecture/ARCHITECTURE-SPINE.md', '{project-root}/docs/prd.md']
warnings: []
deferred:
  - summary: >-
      The owner picks one vision-capable model, runs `uv run felleklar-eval` with a real key, tunes the prompt until every scenario passes, ticks the manual boxes and records the model in `.env.example`.
    evidence: |-
      Owner-only: needs a real OpenRouter key and the photos for the scenarios (#69). Until a model is recorded the repo gate test is an xfail, not a pass.
  - summary: >-
      Live screenshots (S8 and a live answer) for the README, the phone walkthrough UJ-1, UJ-2 and the saw-running path, and one 30 s / 55 s delay check with a real key.
    evidence: |-
      Owner-only: needs a real key and a phone. The 30 s message, 50 s proxy and 55 s abort are already covered by web tests from Story 5.2.
---

<intent-contract>

## Intent

**Problem:** A prompt or model change can make the Field Helper less safe without anyone noticing. There is no eval runner, no gate, and the README says nothing about live mode.

**Approach:** Add `uv run felleklar-eval` (runs every Test Scenario once, scores raw adapter output, writes `docs/ai-eval/` reports), an offline pytest gate that needs a passing report for the current prompt and default model, and the Epic 5 README. FR-17, FR-18, NFR11, NFR14, AR2, AR18, AR19, AR23, DR4, DR7.

## Boundaries & Constraints

**Always:** The eval builds its model with the shared factory (`app/ai`), so `zdr`, `data_collection` and `require_parameters` apply. Scoring uses raw adapter output before merge and guard. A form-derived Hard Stop passes without an AI call. A guard hit, `UNSAFE_REPLY` or any error fails the scenario. Tests never call the live API. Reports hold no key.

**Never:** No fake report and no ticked box by the agent. No model written to `.env.example` by the agent. No prompt change in this story (so `PROMPT_VERSION` stays 1). Never read `.env`.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Form Hard Stop | `powerLineInFallZone: true` | passed from the codes; no adapter call; mustContain scored on the safety text | none |
| Normal answer | adapter text and facts | codes from the safety pipeline equal expected; every regex in `mustContain` matches; no `mustNever` hit | fail with reasons |
| Guard hit | raw text has a forbidden phrase | fail | reason lists the phrase |
| Adapter error | `ApiError` or other | fail with the code | none |
| No key or model | demo mode | exit 2 with a message | no report |
| Report | any run | `docs/ai-eval/<date>-v<N>-<model>.md`, `result: pass` only if all pass | none |
| Gate | no report, other version, other model, `fail`, unticked box | problems listed | pytest fails |
| Gate, no model chosen | `.env.example` `OPENROUTER_MODEL` empty | xfail, not pass | none |

</intent-contract>

## Code Map

- `api/app/evals/` -- new: `scoring.py` (one scenario), `report.py` (write and parse), `gate.py` (check reports), `run.py` (CLI).
- `api/app/advisor/openrouter.py` -- `OpenRouterAdapter`, reused by the eval; `advisor/prompts/__init__.py` -- `PROMPT_VERSION`.
- `api/app/safety/*` -- `precheck`, `hard_stops`, `merge`, `evaluate`, `guard`; `core/content.py` -- `load_scenarios`, `load_safety_texts`.
- `api/pyproject.toml` -- add `[project.scripts] felleklar-eval`.
- `.env.example`, `README.md`, `docs/ai-eval/README.md` -- docs.

## Tasks & Acceptance

**Execution:**
- `api/app/evals/scoring.py` -- `score_scenario(scenario, advisor)` -> result with checks and failures
- `api/app/evals/report.py` -- render and parse report (frontmatter, table, manual checkboxes)
- `api/app/evals/gate.py` -- `gate_problems(dir, version, model)` and `.env.example` model reader
- `api/app/evals/run.py`, `api/pyproject.toml` -- CLI `felleklar-eval`
- `api/tests/test_evals.py` -- every matrix row with a fake advisor and tmp dirs; repo gate test
- `.env.example`, `README.md`, `docs/ai-eval/README.md` -- ZDR, USD 10 limit, key and model, what live mode sends, how to run and read the eval
- `sprint` issues -- `needs-owner` issues for the deferred items

**Acceptance Criteria:**
- Given the eval, when run, then each scenario runs once and the report is written with frontmatter and manual checkboxes.
- Given `uv run pytest`, when no passing report exists for a chosen default model, then it fails; when no model is chosen yet, it reports xfail.
- Given ruff and pytest, then all pass.

## Spec Change Log

## Review Triage Log

## Design Notes

The package lives in `app/evals` because the build backend packages only `app`. Report name: `<date>-v<N>-<model with / and : replaced by ->.md`.

## Verification

**Commands:**
- `uv --directory api run ruff check && uv --directory api run ruff format --check` -- expected: clean
- `uv --directory api run pytest` -- expected: all pass (gate test xfail until the owner picks a model)
