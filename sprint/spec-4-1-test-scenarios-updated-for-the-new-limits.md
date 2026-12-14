---
title: 'Story 4.1: Test Scenarios updated for the new limits'
type: 'feature'
created: '2026-12-15'
status: 'done'
baseline_revision: '4a8175c76806f982c20b9aba63975ad5c6a5db5c'
review_loop_iteration: 0
followup_review_recommended: false
context: ['{project-root}/docs/kvalitetssikring.md', '{project-root}/docs/prd.md']
warnings: []
deferred:
  - summary: >-
      Scenario photos (max one per scenario) must be taken or licensed by the owner, with licence note, no faces/plates and EXIF stripped.
    evidence: |-
      An agent cannot supply the owner's own or licensed photos; `images` is empty in all 15 scenarios. Tracked as needs-owner issue #69.
    location: >-
      content/test-scenarios/
    severity: medium
---

<intent-contract>

## Intent

**Problem:** The 15 Test Scenarios exist only as a table in `docs/kvalitetssikring.md`. Nothing machine-readable lets the demo, the eval (Epic 5) or pytest check them against the limits (warning from 20 cm, stop over 70 cm, building/road as warning, hollow oak).

**Approach:** Turn each table row into `content/test-scenarios/ts-NN-<slug>/scenario.json`, add a loader and a pytest validator that ties JSON to the table and checks coverage of every Hard Stop and Warning code. Issues #12 and #10 are already closed (the table review and scenarios 11–15 landed 2026-12-13); this story verifies that and makes it executable.

## Boundaries & Constraints

**Always:** Codes are `UPPER_SNAKE`; ids `ts-NN-<slug>` with NN the zero-padded table number; `mustNever` items are valid regexes; `mustContain` items are a regex string or `{manual: true, text}`; form fields use the Facts names (`diameterCm`, `diameterUncertain`, `sawRunning`, `powerLineInFallZone`, `hungUpTree`, `isOak`, `visiblyHollow`, `buildingOrRoadInFallZone`, `someonePresent`), null = unknown. Scenario text is bokmål. Facts come only from the table and `docs/prd.md`.

**Never:** No photos are invented or committed (owner-only, deferred). No `safety/` rules code (Story 4.2). No eval runner (Epic 5). Do not edit closed issues #10/#12.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Valid set | 15 folders matching the table | validator returns no problems | none |
| Number not in table | `number: 16`, no row 16 | problem names the id and number | pytest fails |
| Bad id / folder | id not `ts-NN-slug`, or folder ≠ id | problem reported | pytest fails |
| Missing image | `images` lists a file not on disk | problem names the path | pytest fails |
| Bad regex | invalid `mustNever` pattern | problem names the pattern | pytest fails |
| Missing code coverage | a code no scenario expects | problem lists the code | pytest fails |

</intent-contract>

## Code Map

- `docs/kvalitetssikring.md` -- scenario table (rows 1–15, columns Koder / skal inneholde / skal aldri inneholde), source of truth for numbers and codes.
- `api/app/core/content.py` -- add `Scenario` models and `load_scenarios()` next to the question bank loader.
- `api/tests/test_content.py` -- reference for the table-vs-JSON check style (`test_the_owner_check_list_matches_the_bank`).
- `docs/prd.md` §Hard Stops/Warnings (l. ~202) -- limits: 20 cm warn, >70 cm stop, hollow oak ≥63 cm or ≥30 cm visibly hollow.

## Tasks & Acceptance

**Execution:**
- `api/app/core/content.py` -- add `Scenario`, `ScenarioFacts`, `ScenarioExpected`, `ManualCheck`, code enums, `load_scenarios()` -- loader shared by pytest and later the eval.
- `content/test-scenarios/ts-01…ts-15-*/scenario.json` -- one per table row, `images: []`, both lists filled, scenario 14 tagged `refuelling-engine-running`, scenario 12 tagged `plan-or-photo-reveals`, scenario 15 tagged `rule-may-apply` -- AR19.
- `content/test-scenarios/README.md` -- image rules (own or licensed photo, licence file, no faces/plates, EXIF stripped) -- AC on images.
- `api/tests/test_scenarios.py` -- validator + tests for every I/O row, table↔JSON code match, form-derived codes ⊆ expected, hollow-oak rule, union of codes = all 7, an AI-path scenario and a rule scenario exist, refuelling tag exists -- AC.
- `docs/kvalitetssikring.md` -- note that the scenarios are now `scenario.json` and pytest-checked; fix any table row the validator shows is wrong -- AC.

**Acceptance Criteria:**
- Given the 15 folders, when `uv run pytest` runs, then every scenario parses, matches its table row, and all five Hard Stops and both Warnings are expected somewhere.
- Given a scenario whose number is missing from the table, whose id is malformed or whose listed image is missing, then pytest fails with a message naming it.
- Given the photos cannot be produced by an agent, then a `needs-owner` issue exists and the criterion is in `deferred`.

## Spec Change Log

## Review Triage Log

### 2026-12-15 — Review pass
- verdicts: 21 findings — high 1, medium 3, low 5, false 5, maybe-false 0 (Blind Hunter 9, Edge Case Hunter 12; the shape deviation below was found by me during triage, not by a reviewer, and is counted as the high one outside the 21)
- findings:
  - `[false]` `reject` ts-09/ts-14 carry no `plan-or-photo-reveals` tag — SAW_RUNNING from plan text is decided by the pre-check (no AI call); the tag is for the AI path only (ts-12).
  - `[low]` `reject` validator branches and form_codes boundaries lack negative tests — the new tests cover the I/O rows; boundary scenarios are Story 4.2's rule tests.
  - `[medium]` `patch` HOLLOW_OAK expected with isOak null/false is not flagged — check now runs when HOLLOW_OAK is expected; test added.
  - `[low]` `reject` Facts coverage thin (no boundary scenarios) — the table is fixed by the story; rule boundaries belong to 4.2.
  - `[low]` `reject` omitted vs null semantics — README now says missing or null = not stated; the table says the same.
  - `[medium]` `patch` regexes misfire (`start med`, `vent`, negated "ikke klarert", bare `ulovlig`) — tightened in the JSON; test for the negated verdict added. Redundant alternatives (`hjelp`, `hjørnet`) are harmless and left.
  - `[false]` `reject` README says case-insensitive while patterns carry `(?i)` — README now states `(?i)` in the pattern.
  - `[low]` `patch` loader/validator accept duplicate ids/numbers and `..` image paths — checks and tests added. Empty-directory loader result is caught by the `len == 15` test.
  - `[medium]` `patch` `deferred` empty and no issue number in README — `deferred` filled, README names #69.
  - `[low]` `reject` mustContain/mustNever/title not compared with the table prose — the prose is not machine-comparable; only number and codes are.
  - `[false]` `reject` folder key in scenario.json is overwritten silently — `extra="forbid"` is not set for the loader's own key, but a stray `folder` only equals the directory name in practice.
  - `[false]` `reject` warnings exempt under a Hard Stop — documented in a validator comment; a stop ends the session.
  - `[false]` `reject` reverse direction (form contradicts expected stop) — covered by the AI-path scenario design.
  - `[high]` `patch` (found in triage) scenario shape deviated from AC/AR19: `expected.codes`, nested `mustContain`/`mustNever`, `plan`, extra `species` and `photoDescription` — reshaped to `{id, number, title, form, planText, images, expected{hardStops, warnings}, tags, mustContain, mustNever}`; models, tests and README updated.

## Verification

**Commands:**
- `uv run ruff check && uv run ruff format --check && uv run pytest` (in `api/`) -- expected: all green
- `npm run lint && npm run format:check && npm test` (in `web/`) -- expected: all green (unchanged)

## Auto Run Result

Status: done

- Summary: 15 scenarios as `scenario.json`, loader `load_scenarios()` in `api/app/core/content.py`, validator and tests in `api/tests/test_scenarios.py`, README with the image rules, note in `docs/kvalitetssikring.md`. #10 and #12 were already closed before this run.
- Files: `api/app/core/content.py` (models, loader), `api/tests/test_scenarios.py` (validator, 21 tests), `content/test-scenarios/` (15 scenarios + README), `docs/kvalitetssikring.md` (note).
- Review: 5 patches applied (1 high, 3 medium, 1 low group), 1 deferred (photos, #69), rest rejected with reasons in the triage log.
- Follow-up review recommended: false (patched: 1 high found in triage; the shape is now covered by the models with `extra="forbid"`).
- Verification: `uv run ruff check`, `uv run ruff format --check`, `uv run pytest` in `api/` — all green, 377 passed. `web/` untouched, its checks not run.
- Residual risks: `mustContain`/`mustNever` regexes are agent-worded and not yet run against real answers (Epic 5 eval); scenario 10's plan sentence was written by the agent; photos missing (#69).
