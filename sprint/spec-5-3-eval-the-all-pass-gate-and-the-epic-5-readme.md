---
title: 'Story 5.3: Eval, the all-pass gate and the Epic 5 README'
type: 'feature'
created: '2026-12-15'
status: 'done'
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

### 2026-12-15 — Review pass
- verdicts: 21 findings (9 Blind Hunter, 12 Edge Case Hunter) — high 0, medium 4, low 8, false 4, maybe-false 0 (grouped where one defect gave several findings)
- findings:
  - `[medium]` `[patch]` Rerun the same day overwrites a report with ticked boxes (both layers) — `-r<N>` suffix, `run` in frontmatter, gate orders by (date, run), tests added
  - `[medium]` `[patch]` Gate passes a `result: pass` report with zero manual boxes (both layers) — gate takes the number of scenarios and manual items now and requires the report to cover them; boxes counted only under "Manual checks"
  - `[medium]` `[patch]` `ValidationError` or invalid regex escapes `score_scenario` and loses the run (both layers) — `ValueError` and `re.error` become scenario failures
  - `[medium]` `[patch]` Whole run lost on interrupt, no progress output — each result printed as it finishes (a partial report is rejected on purpose: an unfinished run must not look like a result)
  - `[low]` `[patch]` Text-only run satisfies the gate unnoticed — Photos column in the table and a note in the report and docs
  - `[low]` `[patch]` Stray `.md` in `docs/ai-eval/` fails the gate next to a passing report — unreadable files are only reported when no matching report exists
  - `[low]` `[patch]` Bool `promptVersion`, empty model, missing or bad date accepted — rejected with `ReportError`
  - `[low]` `[patch]` Newline in a manual item or failure breaks the checkbox lines — whitespace flattened
  - `[low]` `[patch]` CLI success and failure paths untested — tests for exit 0 and 1, report written, no overwrite
  - `[low]` `[patch]` "Costs a few cents" claim unbacked — replaced by the USD 10 key limit
  - `[low]` `[reject]` Model name sanitising collides (`a/b` vs `a-b`) — the spec fixes the mapping; the gate matches the frontmatter model and reruns no longer overwrite
  - `[low]` `[reject]` `.env.example` missing or `value#comment` without space — the file is in the repo; the comment form is not used
  - `[false]` `[reject]` CLI test can hit the live API — the autouse `demo_env` fixture in `conftest.py` blanks key and model and clears the settings cache
  - `[false]` `[reject]` `UNSAFE_REPLY` only fails indirectly — a guard hit fails explicitly (`guard hit: …`); the route's `UNSAFE_REPLY` is that same check
  - `[false]` `[reject]` Advisor called when `precheck` sets `sawRunning` — `hard_stops` then returns `SAW_RUNNING` and no call is made (same order as the route)
  - `[false]` `[reject]` Needs-owner issues missing — #87 and #88 exist and are labelled
  - `[low]` `[reject]` Repo gate test breaks CI after a prompt or model change — that is the requested all-pass gate (AD-11)

## Design Notes

The package lives in `app/evals` because the build backend packages only `app`. Report name: `<date>-v<N>-<model with / and : replaced by ->.md`.

## Verification

**Commands:**
- `uv --directory api run ruff check && uv --directory api run ruff format --check` -- expected: clean
- `uv --directory api run pytest` -- expected: all pass (gate test xfail until the owner picks a model)

## Auto Run Result

Status: done

**Summary:** `uv run felleklar-eval` runs every Test Scenario once through `OpenRouterAdapter`, scores raw output (codes, `mustContain`, `mustNever`, guard) and writes `docs/ai-eval/` reports. An offline pytest gate needs a passing, fully ticked report for the current prompt, the default model and every scenario. The Epic 5 README describes key, model, ZDR, the USD 10 limit, what live mode sends and how to read a report.

**Files changed:** `api/app/evals/{scoring,report,gate,run}.py`, `api/pyproject.toml` (script), `api/tests/test_evals.py`, `.env.example`, `README.md`, `docs/ai-eval/README.md`.

**Review:** Blind Hunter and Edge Case Hunter ran. 10 patches applied (4 medium, 6 low), 7 rejected with reasons in the log, nothing deferred by review. Errors found in the AI-generated code: reports overwritten on rerun, gate satisfied by a report with no manual boxes, uncaught validation and regex errors, lost progress, text-only runs invisible, a stray file blocking the gate, loose frontmatter checks, unflattened newlines, an unbacked cost claim.

**Follow-up review recommended:** false. Patches by verdict: medium 4, low 6, high 0.

**Verification:** `ruff check`, `ruff format --check`, `pytest` (565 passed, 1 xfailed). No web code changed, so web checks were not rerun.

**Deferred (owner-only, issues #87 and #88):** choosing the model, running the eval with a real key, ticking the manual boxes and tuning the prompt (DR7 evidence); live screenshots; the phone walkthrough (UJ-1, UJ-2, saw running); one delay check with a real key. The repo gate test is `xfail` until the owner writes a model in `.env.example`, so the gate does not yet block anything. The 30 s message, 50 s proxy and 55 s abort exist from Story 5.2.

**Residual risks:** The live path through the eval CLI has never run with a real key. The Hard Stop path scores `mustContain` on the fixed safety texts, not on AI text.
