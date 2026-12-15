---
title: 'Story 4.2: Safety rules decide Warnings and Hard Stops'
type: 'feature'
created: '2026-12-15'
status: 'in-progress'
baseline_revision: '06ec79fdb06cf1f890d5a673007db3026b49ba6b'
review_loop_iteration: 0
followup_review_recommended: false
context: ['{project-root}/docs/architecture/ARCHITECTURE-SPINE.md', '{project-root}/docs/prd.md', '{project-root}/sprint/epic-4-context.md']
warnings: ['oversized']
deferred: []
---

<intent-contract>

## Intent

**Problem:** Hard Stops and Warnings must be decided by fixed code, not by what the AI says, but no `safety/` code, safety texts or shared text normalizer exist yet.

**Approach:** Build pure-Python modules `core/text`, `safety/facts` (merge), `safety/rules`, `safety/guard`, `safety/precheck`, a diameter-first/Hard-Stop post-processor, and the `content/safety/` JSON texts, each with pytest. No route or adapter (Story 4.3).

## Boundaries & Constraints

**Always:** Codes reuse `HardStopCode`/`WarningCode` from `core/content.py`. Thresholds (20, 30, 63, 70) are constants only in `safety/rules.py`. Only `true` derives a code; `null` = unknown. Hard Stop priority: SAW_RUNNING, POWER_LINE, HUNG_UP_TREE, HOLLOW_OAK, DIAMETER_OVER_70; rules return all matching codes. Safety texts are bokmål, FR-13 referrals word for word from `docs/prd.md`; `body` uses only `{diameterCm}`. One normalizer (NFKC, casefold, collapsed whitespace) in `core/text.py`.

**Never:** No route, adapter, schema for the request/response or web code (Story 4.3+). No threshold number in `api/app/advisor/prompts/`. No invented facts or sources: the only added sourced line is the POWER_LINE sentence quoted in the story (ELVIA, `kilder.md`). Do not edit or close issue #13 beyond one comment; do not close #25.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Diameter boundaries | 19/20, 70/71 cm | 19 none; 20 `DIAMETER_20_PLUS`; 70 warn only; 71 `DIAMETER_OVER_70` (+ warning) | none |
| Hollow oak | oak: 62/63; hollow oak: 29/30 or unknown diameter | 63 → `HOLLOW_OAK`; hollow 30 or unknown → stop; hollow 29 → none | non-oak never |
| Merge | known value vs new | known kept (diameter too); null filled; hazard `true` stays `true` | none |
| Pre-check | `planText` with "Sagen går", NFD, upper case | `SAW_RUNNING`; "sagen går ikke" also stops | none |
| Guard | "Du er KLARERT!" / NFD / punctuation | hit returned; substring of a longer word is no hit | none |
| Diameter first | no stop, diameter null or uncertain | `reply` and `planRecap` = ask-diameter text, questions kept | none |
| Hard Stop | any stop, guard-hitting `photoObservations` | `reply`, `questions`, `planRecap`, `photoObservations` empty; stop still returned | none |

</intent-contract>

## Code Map

- `api/app/core/content.py` -- `HardStopCode`, `WarningCode`, `ScenarioFacts` (same fields as `Facts`), loaders; add a `load_safety_json` helper style here.
- `api/app/core/text.py` -- new: `normalize(text)`.
- `api/app/safety/{__init__,facts,rules,guard,precheck,postprocess}.py` -- new.
- `content/safety/{hard-stops,warnings,ask-diameter,forbidden-phrases,saw-running-phrases}.json` -- new.
- `api/app/advisor/prompts/` -- exists, empty; threshold test scans it.
- `api/tests/test_scenarios.py`, `api/tests/content_rules.py` -- existing scenario validator and coverage checks; extend.
- `docs/prd.md` l.195-225 -- FR-13/FR-14 wording; `docs/architecture/ARCHITECTURE-SPINE.md` AD-5, AD-6.

## Tasks & Acceptance

**Execution:**
- `api/app/core/text.py` -- `normalize` -- single normalizer for pre-check and guard.
- `api/app/safety/facts.py` -- `Facts` (reuse `ScenarioFacts` shape) and `merge(known, new)` -- AD-5.
- `api/app/safety/rules.py` -- threshold constants and `evaluate(facts) -> codes` -- AD-5.
- `api/app/safety/guard.py`, `precheck.py` -- phrase JSON loaders, whole-word guard, substring pre-check.
- `api/app/safety/postprocess.py` -- `apply_safety(codes, response, ...)`: Hard Stop empties text fields; diameter-first replacement.
- `content/safety/*.json` -- the five files above.
- `api/app/core/content.py` -- `load_safety_texts()` returning hard stops, warnings, ask-diameter.
- `api/tests/test_safety_*.py`, `test_content.py` -- tests per I/O row, per forbidden/saw phrase, prompts-threshold scan, texts keys == enums, union of scenario codes == enums, refuelling tag.
- `docs` -- comment on #13 with the interim rule now in code.

**Acceptance Criteria:**
- Given the modules, when `uv run pytest`, `ruff check` and `ruff format --check` run in `api/`, then all pass.
- Given the safety JSON keys differ from the enums, or the scenarios' expected codes differ from both enums, or no scenario has `refuelling-engine-running`, then pytest fails.

## Spec Change Log

## Review Triage Log

## Design Notes

`apply_safety` takes plain fields (`reply`, `questions`, `planRecap`, `photoObservations`, merged facts, codes) so Story 4.3 can wrap it with the real `CheckResponse`. Hard Stop wins before the guard runs.

## Verification

**Commands:**
- `uv run ruff check && uv run ruff format --check && uv run pytest` (in `api/`) -- expected: all green
