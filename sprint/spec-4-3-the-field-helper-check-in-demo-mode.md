---
title: 'Story 4.3: The Field Helper check in Demo Mode'
type: 'feature'
created: '2026-12-15'
status: 'ready-for-dev'
baseline_revision: '66c5fb0a6875b90c86991653470cf7ff7de40a13'
review_loop_iteration: 0
followup_review_recommended: false
context: ['{project-root}/docs/architecture/ARCHITECTURE-SPINE.md', '{project-root}/docs/prd.md', '{project-root}/sprint/epic-4-context.md']
warnings: ['oversized']
deferred: []
---

<intent-contract>

## Intent

**Problem:** The safety rules (Story 4.2) have no route, no request/response contract and no adapter, so nothing can run a check end to end, in Demo Mode or live.

**Approach:** Add the wire schemas, `AdvisorPort` + `DemoAdapter` (reads `demo.json` per scenario) and `POST /api/field-helper/check` that runs the fixed pipeline. Write `demo.json` for all 15 scenarios and a replay test through the route. FR-12 to FR-16, AR6, AR14, AR15, AR17, AR21.

## Boundaries & Constraints

**Always:** Pipeline order: validate (more than 1 image: `TOO_MANY_IMAGES`), saw pre-check on `planText`, rules on `knownFacts` alone, adapter, merge, rules, diameter-first (`apply_safety`), guard on every AI string. A pre-check or form Hard Stop skips the adapter. A Hard Stop empties all AI text before the guard, so it wins over `UNSAFE_REPLY`. A guard hit returns `UNSAFE_REPLY` and none of the adapter content. Wire is camelCase; `ErrorCode` loses `TURN_LIMIT`. For hazard fields (and `isOak`) `true` from the adapter wins over a form `false` (#25; `isOak` decided here, deferred from 4.2: a wrong "oak" only adds a stop). Demo `scenarioId` must match an existing scenario folder.

**Never:** No request text, image or reply in logs (AD-1). `demo.json` holds facts, never codes. No live adapter, photo validation or prompt (Epic 5). No web code besides regenerated types. No threshold number in `schemas.py`, route or adapter. No new safety text beyond the 4.2 content.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Two images | `images` has 2 items | 400 `TOO_MANY_IMAGES`, adapter not called | envelope |
| Saw in plan | `planText` "sagen går ..." | `SAW_RUNNING`, AI text empty, adapter not called | none |
| Form stop | `powerLineInFallZone: true` | stop, adapter not called | none |
| Form false, AI true | form `false`, adapter `true` | merged `true` -> stop, AI text empty | none |
| Plan reveals line | ts-12: form 18 cm, adapter says line | `POWER_LINE`, text empty | none |
| Diameter unknown | no stop, no diameter | reply and recap = ask-diameter text | none |
| Guard hit | any AI string has a forbidden phrase | 502 `UNSAFE_REPLY`, no content | envelope |
| Hard Stop + bad text | stop and guard-hitting photo text | the stop, not `UNSAFE_REPLY` | none |
| Demo, `scenarioId` null or unknown | | 422 `VALIDATION_FAILED` | envelope |

</intent-contract>

## Code Map

- `api/app/schemas.py` -- add `JpegImage`, `CheckRequest`, `CheckResponse` on `CamelModel`.
- `api/app/core/errors.py`, `api/tests/test_errors.py` -- drop `TURN_LIMIT`; add `UNSAFE_REPLY` 502 use.
- `api/app/advisor/port.py`, `demo.py`, `__init__.py` -- new; `prompts/` untouched.
- `api/app/routes/field_helper.py` (new) and `api/app/main.py` -- route and wiring; adapter by `get_settings().mode`; live raises `UPSTREAM_ERROR` until Epic 5.
- `api/app/safety/{facts,rules,postprocess,guard,precheck}.py` -- reuse as is; `facts.py` gets `isOak` in `HAZARD_FIELDS`.
- `content/test-scenarios/*/demo.json` -- 15 new files; `scenario.json` regexes may be corrected where the 4.2 safety text legitimately words it differently.
- `api/tests/` -- `test_field_helper_route.py`, `test_demo_replay.py`, schema and merge tests; `content_rules.py` for `demo.json` checks.
- `web/lib/api/schema.d.ts` -- regenerate with `npm run gen:api`, never edit.
- Issue #25 (hazard merge) and #13 (diameter-first) feed the constraints.

## Tasks & Acceptance

**Execution:**
- `api/app/schemas.py` -- request, response and image models -- FR-12, AR21.
- `api/app/core/errors.py`, `api/tests/test_errors.py` -- remove `TURN_LIMIT` -- AR21.
- `api/app/advisor/*` -- `AdvisorPort`, `AdvisorResponse`, `DemoAdapter` -- AR14.
- `api/app/routes/field_helper.py`, `api/app/main.py` -- the pipeline route -- FR-13, FR-15, AR15.
- `api/app/safety/facts.py` -- `isOak` is a "true wins" field -- #25.
- `content/test-scenarios/*/demo.json` -- one per scenario, written to its `mustContain` and `mustNever`, rule scenario says check with the kommune -- FR-15, FR-16.
- `api/tests/*` -- route, order, adapter-not-called, guard-bypass walk, merge false/true, replay of all 15 scenarios, `demo.json` has no codes -- AR6.
- `web/lib/api/schema.d.ts` -- `npm run gen:api`.
- `docs` -- comment on #25 and #13 with what is now in code.

**Acceptance Criteria:**
- Given the 15 scenarios, when each form, plan text and image goes through the route in demo, then expected Hard Stops and Warnings match, every `mustContain` regex hits the rendered response and no `mustNever` regex does.
- Given a new text field on `CheckResponse` that the guard does not cover, then a pytest fails.
- Given `uv run ruff check`, `ruff format --check`, `pytest` in `api/` and lint, format and tests in `web/`, then all pass.

## Spec Change Log

## Review Triage Log

## Design Notes

The route is `async` so the live adapter can await OpenRouter later. "Rendered response" in the replay test = `reply`, `questions`, `planRecap`, `photoObservations` plus the title and body of each returned code from `load_safety_texts()` (web renders the same in 4.6). Owner-only: the scenario photos (#69) stay empty, so the replay sends no image today and sends the file when `images` is filled.

## Verification

**Commands:**
- `uv run ruff check && uv run ruff format --check && uv run pytest` (in `api/`) -- expected: all green
- `npm run lint && npm run format:check && npm test` (in `web/`) -- expected: all green
