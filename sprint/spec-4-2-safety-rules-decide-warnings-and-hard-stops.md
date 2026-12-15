---
title: 'Story 4.2: Safety rules decide Warnings and Hard Stops'
type: 'feature'
created: '2026-12-15'
status: 'done'
baseline_revision: '06ec79fdb06cf1f890d5a673007db3026b49ba6b'
review_loop_iteration: 0
followup_review_recommended: false
context: ['{project-root}/docs/architecture/ARCHITECTURE-SPINE.md', '{project-root}/docs/prd.md', '{project-root}/sprint/epic-4-context.md']
warnings: ['oversized']
deferred:
  - summary: >-
      The saw pre-check is a plain substring match, so punctuation or filler inside a phrase ("sagen, går") is missed.
    evidence: |-
      precheck.py normalizes but does not strip punctuation. The spec chose substring matching and accepts false positives; the pre-check is a backstop to the adapter's sawRunning fact.
    location: >-
      api/app/safety/precheck.py:16
    severity: medium (unverified)
  - summary: >-
      An AI-detected oak (isOak true) does not override a form answer of false, so a hollow oak can be missed.
    evidence: |-
      merge() keeps known values per AD-5; isOak is not in the hazard list of issue #25. Needs a product decision for Story 4.3 (same family as the hazard-merge note on #25).
    location: >-
      api/app/safety/facts.py:18
    severity: medium (unverified)
  - summary: >-
      Zero-width characters and soft hyphens inside words evade the normalizer, guard and pre-check.
    evidence: |-
      normalize() does NFKC, casefold and whitespace only. Needs an adversarial-input decision before the text reaches users in Story 4.3.
    location: >-
      api/app/core/text.py:12
    severity: low (unverified)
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

### 2026-12-15 — Review pass
- verdicts: grouped rows below (Blind Hunter 5 grouped items, Edge Case Hunter 20) — patch 1, defer 3, reject the rest; none high
- findings:
  - `[low]` `[patch]` Empty phrase in forbidden-phrases or saw phrases would match every text (guard.py, precheck.py) — empty phrases are now filtered; test added.
  - `[medium]` `[defer]` Saw pre-check misses punctuation or filler inside a phrase — see `deferred`.
  - `[medium]` `[defer]` AI-detected `isOak` cannot override a form `false` — see `deferred`.
  - `[low]` `[defer]` Zero-width characters and soft hyphens evade normalize — see `deferred`.
  - `[false]` `[reject]` Known diameter wins over a larger adapter diameter — spec and AD-5 say a known diameter is kept.
  - `[false]` `[reject]` `diameterUncertain` None with a diameter passes as known — None means unknown, only `true` is uncertain (spec: only true derives).
  - `[false]` `[reject]` Missing or empty prompts directory should fail the scan — the directory is meant to be empty now.
  - `[false]` `[reject]` Union of scenario codes == enums is untested — `test_every_code_is_expected_somewhere` and the refuelling test exist in `test_scenarios.py`.
  - `[low]` `[reject]` Remaining Blind Hunter and Edge Case items (inflected forms, extra guard phrases, caching of phrase files, `{diameterCm}` rendering, HOLLOW_OAK wording, Hard Stop text selection, negative or NaN diameter, test import path, wording of the ask text) — rendering and text selection belong to Story 4.3; the others are cosmetic or fixes that add branches for cases nobody showed reachable.

## Design Notes

`apply_safety` takes plain fields (`reply`, `questions`, `planRecap`, `photoObservations`, merged facts, codes) so Story 4.3 can wrap it with the real `CheckResponse`. Hard Stop wins before the guard runs.

## Verification

**Commands:**
- `uv run ruff check && uv run ruff format --check && uv run pytest` (in `api/`) -- expected: all green

## Auto Run Result

Status: done

**Summary:** Pure-Python safety rules: `core/text.normalize`, `safety/{facts,rules,guard,precheck,postprocess}`, `content/safety/*.json` and `load_safety_texts()`. No route or adapter (Story 4.3).

**Files changed:**
- `api/app/core/text.py` — single normalizer.
- `api/app/core/content.py` — `load_safety_json`, `load_safety_texts`.
- `api/app/safety/*` — merge, thresholds and `evaluate`, guard, pre-check, `apply_safety`.
- `content/safety/*.json` — five texts and phrase files.
- `api/tests/test_safety_*.py` — one test per matrix row, phrase and key check.

**Review:** Blind Hunter and Edge Case Hunter ran. Patches applied: 1 (empty phrases, low). Deferred: 3. Rejected: see the triage log. An AI error found in the generated code: `planRecap` was left empty on diameter-first, against the matrix; fixed to the ask-diameter text before review.

**Follow-up review recommended:** false.

**Verification:** in `api/`, `uv run ruff check`, `uv run ruff format --check`, `uv run pytest` — all green (439 passed). Every matrix row is covered by a test.

**Residual risks:** the forbidden and saw phrase lists are the agent's own wording, not from `docs/kilder.md`; the owner should review them. `{diameterCm}` is not substituted yet (Story 4.3).
