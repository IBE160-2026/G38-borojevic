---
title: "Story 4.7: The assessor's demo flow end to end, and the Epic 4 README"
type: 'feature'
created: '2026-12-15'
status: 'done'
baseline_revision: 'a9c8191b373d002d2e5950168e40882dce7fc73c'
review_loop_iteration: 0
followup_review_recommended: false
context: ['{project-root}/sprint/epic-4-context.md']
warnings: []
deferred:
  - summary: >-
      Owner check: the owner runs the demo flow (README steps 1 to 7) on a phone once and fixes or files findings.
    evidence: |-
      AC "the owner has run the demo flow on a phone once". Owner-only. Issue #81 (needs-owner).
    severity: medium
---

<intent-contract>

## Intent

**Problem:** Epic 4 ends without a test that walks the whole assessor path (Course, Quiz, gate, scenario, Hard Stop) in Demo Mode, and the README does not say how to try the Field Helper without a key.

**Approach:** Add Playwright specs for UJ-1 and for two scenarios in a row (gate shown twice), check that the Field Helper screens swap instantly (no animation), add Warning and Hard Stop screenshots, and write the Epic 4 README section. FR-16, NFR15 (SM-4), AR4, UX-DR32, DR4.

## Boundaries & Constraints

**Always:** Run the real api in Demo Mode, no mocking. README in bokmål, code and spec in English. Screenshots made by Playwright (`npm run screenshot`).

**Never:** No change to app code, api, safety rules or content. Do not mark the phone test done.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected |
|----------|---------------|----------|
| UJ-1 | fresh browser, no key | Course, 20 right Quiz answers, hold gate, scenario 4, Send gives `POWER_LINE`, S10 with focus on STOPP |
| Two in a row | passed Quiz, scenario 5 then 4 | gate shown, Avslutt økta, gate shown again, twice |
| Instant swap | S10 on screen | no running CSS animation or transition on `main` except the loading pulse and the hold-ring fill |

</intent-contract>

## Code Map

- `web/e2e/demo-flow.spec.ts` -- new: UJ-1, two scenarios, instant-swap check. Reuses the quiz answering approach from `quiz.spec.ts`.
- `web/e2e/screenshot.spec.ts` -- opt-in screenshots (`npm run screenshot`).
- `README.md` -- Status, test table, new section "Felthjelperen i Demo-modus".
- `docs/skjermbilder/felthjelper-{advarsel,hard-stopp}.png` -- outputs.

## Tasks & Acceptance

**Execution:**
- `web/e2e/demo-flow.spec.ts` -- the three tests -- FR-16, NFR15, UX-DR32.
- `web/e2e/screenshot.spec.ts`, `docs/skjermbilder/` -- two screenshots -- DR4.
- `README.md` -- the Epic 4 section -- DR4.

**Acceptance Criteria:**
- Given no key, then a test completes the Course, passes the Quiz, holds the gate, picks scenario 4, sends and reaches the `POWER_LINE` Hard Stop; and a second test shows the gate twice for two scenarios.
- Given the Field Helper screens, then they change instantly (checked by computed style).
- Given the README, then it has the demo steps, what Demo Mode is and is not, how safety rules and scenarios are tested, and a Warning and a Hard Stop screenshot.
- Given the phone run, then it is owner-only: issue with `needs-owner`.

## Spec Change Log

## Review Triage Log

### 2026-12-15 — Review pass
- verdicts: 25 findings (Blind Hunter 8, Edge Case Hunter 17) — high 0, medium 0, low 12, false 13, maybe-false 0; 4 patched, 21 rejected. Rows below group related findings.
- findings:
  - `[low]` `[patch]` The `gates` counter in the two-scenario test could never fail (both layers) — removed; the test now runs one continuous page session and asserts the gate before each scenario and after the last end.
  - `[low]` `[patch]` `holdGate` did not check that the gate opened (Edge Case Hunter) — it now expects the gate to be gone.
  - `[low]` `[patch]` Tests 2 and 3 used the 30 s default timeout (Edge Case Hunter) — 120 s.
  - `[low]` `[patch]` `getByRole("heading", { name: "STOPP" })` matches by substring (Edge Case Hunter) — `exact: true`.
  - `[false]` `[reject]` README missing from the diff (Blind Hunter) — the README section is in the working tree; the diff file was staged before it was added to the reviewed set. It has the steps, what Demo Mode is, how tests run and two screenshots.
  - `[false]` `[reject]` Scenario 5 expects `answer-view` but the screenshot spec waits for `warning-cards` (both layers) — both exist on that screen; the test passes.
  - `[low]` `[reject]` Duplicated step-id parsing and hold-gate code in two specs — test-only code that follows the existing specs (each spec has its own copy); a shared helper is more than a direct fix.
  - `[low]` `[reject]` Instant-swap check only on S10, ignores `pulse`, first transition only, no reduced-motion run — the AC is about the Field Helper moments the story names; the pulse is the loading indicator and the hold ring is the gate, not a screen change.
  - `[low]` `[reject]` Negative paths (early release, no pass, outage), `networkidle`, dev-overlay hiding, `mkdir`, hard-coded 2400 ms — out of the story's scope or the same pattern as `risk-check.spec.ts` and `screenshot.spec.ts`, which pass.
  - `[false]` `[reject]` Seeded localStorage overwritten, stem normalisation, missing ids, null `boundingBox` — the seeded runs and UJ-1 pass; the bank stems and front matter are validated by `web/tests/content.test.ts`.

## Auto Run Result

Status: done

**Summary:** Added `web/e2e/demo-flow.spec.ts`: UJ-1 on the real api in Demo Mode (all 13 course steps, a 20/20 Quiz, the hold gate, scenario 4, `POWER_LINE` Hard Stop with focus on STOPP), two scenarios in one session that show the gate twice, and a computed-style check that the Field Helper screens have no animation or transition. Added two README screenshots (Warning, Hard Stop) and the Epic 4 README section "Felthjelperen i Demo-modus": the demo steps, what Demo Mode is and is not, how the safety rules and Test Scenarios are tested. The sprint file marks Story 4.7 and Epic 4 as done.

**Files changed:** `web/e2e/demo-flow.spec.ts` (new), `web/e2e/screenshot.spec.ts`, `README.md`, `docs/skjermbilder/felthjelper-{advarsel,hard-stopp}.png`, `sprint/sprint-status.yaml`.

**Review:** Blind Hunter and Edge Case Hunter ran. Patches: 4 (all low). Deferred: 0 (one owner-only check, #81). Rejected: the rest, see the log. Errors found in the AI-generated code: a counter assertion that could never fail, a gate hold that was not checked, a substring heading match, and short timeouts on two tests. During development: the first versions clicked "Start kurset" before hydration and clicked "Ferdig" twice without waiting for navigation; the badge locator matched stale elements after client navigation.

**Follow-up review recommended:** false.

**Verification:** `web/`: `npm run lint`, `format:check`, `tsc --noEmit`, `npm test` (339 passed), `npx playwright test` (150 passed, 6 skipped). `api/`: `ruff check`, `ruff format --check`, `pytest` (507 passed).

**Residual risks:** The README says 19 of 20 passes the Quiz; the test answers all 20 rightly, so the threshold is not tested here (Epic 3 tests cover it). The phone run is owner-only (#81). No Docker check (not available on this machine, #29).

## Verification

**Commands:**
- `npm run lint && npm run format:check && npm test` (in `web/`)
- `npx playwright test` (in `web/`)
- `uv run ruff check && uv run ruff format --check && uv run pytest` (in `api/`)
