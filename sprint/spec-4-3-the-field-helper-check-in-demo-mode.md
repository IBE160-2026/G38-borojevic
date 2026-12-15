---
title: 'Story 4.3: The Field Helper check in Demo Mode'
type: 'feature'
created: '2026-12-15'
status: 'done'
baseline_revision: '66c5fb0a6875b90c86991653470cf7ff7de40a13'
review_loop_iteration: 0
followup_review_recommended: false
context: ['{project-root}/docs/architecture/ARCHITECTURE-SPINE.md', '{project-root}/docs/prd.md', '{project-root}/sprint/epic-4-context.md']
warnings: ['oversized']
deferred:
  - summary: >-
      The owner must read the demo.json answers against the sources (#74).
    evidence: |-
      Owner-only acceptance: content review. Issue #74 has the checklist.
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

### 2026-12-15 — Review pass
- verdicts: 26 findings (Blind Hunter 13 grouped items, Edge Case Hunter 13) — high 0, medium 1, low 4, false 6, maybe-false 0; the rest rejected as out of intent or cosmetic
- findings:
  - `[medium]` `[patch]` `check_request` ran before the saw pre-check and form stops, so a Hard Stop with a null or unknown demo `scenarioId` gave 422 instead of the stop (Blind Hunter, last item) — moved after the stops in `routes/field_helper.py`; test `test_a_hard_stop_wins_over_an_unknown_demo_scenario` added.
  - `[low]` `[patch]` Nothing asserted `demo.json` `scenarioId` equals the scenario id, so a copied file would replay for the wrong scenario (both layers) — asserted in `test_demo_json_stores_facts_never_codes`.
  - `[low]` `[patch]` The code list in the "never codes" test was hardcoded and could miss a new code — now built from `HardStopCode` and `WarningCode`.
  - `[false]` `[reject]` `schema.d.ts` not regenerated, `TURN_LIMIT` left in web types (Edge Case Hunter) — the diff given to the reviewers excluded the generated file; it is regenerated and committed.
  - `[false]` `[reject]` Demo tests depend on the env or a cached mode — `conftest.py` forces demo for every test.
  - `[false]` `[reject]` Replay fails with FileNotFoundError when a photo is missing — `test_scenarios` already reports a missing listed image.
  - `[false]` `[reject]` A guard hit is not logged — the request log records the `UNSAFE_REPLY` code from the error header (AD-1); logging the text would break AD-1.
  - `[false]` `[reject]` `TURN_LIMIT` removal unexplained — the story, AR21 and the spine document it.
  - `[false]` `[reject]` `content_rules.py` not used for `demo.json` — the checks sit in the replay test; the spec's Code Map names the file only as a possible home.
  - `[low]` `[reject]` Scenario regexes loosened for ts-07, 09, 11, 14 — the spec allows it; 4.2's fixed Hard Stop text says "Merk av området", "Slå av motorsagen", "fagperson". Explained in the PR comment.
  - `[low]` `[reject]` `isOak` can be overridden by the AI with no user override — decided in the spec (a wrong oak call only adds a stop; deferred from 4.2).
  - `[low]` `[reject]` Request size, base64 and JPEG checks, timeouts, adapter exceptions and live-adapter tests — Epic 5 (photo validation, AR23, live adapter); the spec says so.
  - `[low]` `[reject]` Optional unwrapping in the guard-walk test, `scenarioId` omitted, blocking file read in the demo adapter, 422 not in the route's `responses`, `session_id` unused, `populate_by_name` repeated — cosmetic or unreachable today, and fixes add branches.
  - `[low]` `[reject]` Test naming and rendering duplication (`test_the_plan_can_reveal_a_power_line`, `rendered()`), `ManualCheck` items skipped, demo replies drifting from stored facts, observations without an image — by design (spec Design Notes) or about fixture wording, no harm shown.

## Auto Run Result

Status: done

**Summary:** `POST /api/field-helper/check` runs the full safety pipeline in Demo Mode. Schemas, `AdvisorPort`, `DemoAdapter`, a `LiveAdapter` placeholder (502 `UPSTREAM_ERROR` until Epic 5), `demo.json` for all 15 scenarios and a replay test. `TURN_LIMIT` is removed and web types regenerated.

**Files changed:**
- `api/app/schemas.py`, `api/app/core/errors.py` — wire models; `TURN_LIMIT` gone.
- `api/app/advisor/{port,demo,live}.py` — adapters.
- `api/app/routes/field_helper.py`, `api/app/main.py` — the route.
- `api/app/safety/facts.py` — `isOak` is a "true wins" field.
- `content/test-scenarios/*/demo.json` — 15 files; regexes loosened in four `scenario.json`.
- `api/tests/*` — route, order, guard walk, merge and replay tests.
- `web/lib/api/schema.d.ts` — regenerated.

**Review:** Blind Hunter and Edge Case Hunter ran. Patches applied: 3 (1 medium, 2 low). Deferred: 0. Rejected: see the triage log. Errors found in the AI-generated code: the adapter check ran before the Hard Stops (patched), and `demo.json` `scenarioId` was never checked against the scenario (patched). Decision recorded: a Hard Stop answer returns `warnings: []`, matching the scenario table.

**Follow-up review recommended:** false.

**Verification:** `api/`: `uv run ruff check`, `ruff format --check`, `uv run pytest` — all green (493 passed). `web/`: `npm run lint`, `format:check`, `npm test` — all green.

**Residual risks:** the scenario photos (#69) are empty, so the replay sends no image yet. Photo validation and size limits are Epic 5. The demo replies are the agent's own wording, so the owner should read them.

## Design Notes

The route is `async` so the live adapter can await OpenRouter later. "Rendered response" in the replay test = `reply`, `questions`, `planRecap`, `photoObservations` plus the title and body of each returned code from `load_safety_texts()` (web renders the same in 4.6). Owner-only: the scenario photos (#69) stay empty, so the replay sends no image today and sends the file when `images` is filled.

## Verification

**Commands:**
- `uv run ruff check && uv run ruff format --check && uv run pytest` (in `api/`) -- expected: all green
- `npm run lint && npm run format:check && npm test` (in `web/`) -- expected: all green
