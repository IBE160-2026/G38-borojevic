---
title: 'Story 4.1: Test Scenarios updated for the new limits'
type: 'feature'
created: '2026-12-15'
status: 'in-progress'
baseline_revision: '4a8175c76806f982c20b9aba63975ad5c6a5db5c'
review_loop_iteration: 0
followup_review_recommended: false
context: ['{project-root}/docs/kvalitetssikring.md', '{project-root}/docs/prd.md']
warnings: []
deferred: []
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

## Verification

**Commands:**
- `uv run ruff check && uv run ruff format --check && uv run pytest` (in `api/`) -- expected: all green
- `npm run lint && npm run format:check && npm test` (in `web/`) -- expected: all green (unchanged)
