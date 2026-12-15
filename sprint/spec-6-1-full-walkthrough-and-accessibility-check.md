---
title: 'Story 6.1: Full walkthrough and accessibility check'
type: 'chore'
created: '2026-12-15'
status: 'done'
baseline_revision: '8bcfa5d5d4d4b463b56cc3af12c7f9723a115748'
review_loop_iteration: 0
followup_review_recommended: false
context: ['{project-root}/docs/ux/EXPERIENCE.md', '{project-root}/docs/ux/DESIGN.md']
warnings: []
deferred:
  - summary: >-
      The owner walks UJ-1, UJ-2 and the Demo Mode flow on a phone in a fresh browser (issue #91).
    evidence: |-
      Owner-only: needs a phone and a person with no outside help.
  - summary: >-
      The owner tests the whole app with VoiceOver and keyboard only, and with the contrast pairs on a real screen (issue #92).
    evidence: |-
      Owner-only: needs a phone with VoiceOver.
---

<intent-contract>

## Intent

**Problem:** Nobody has checked the whole app as one loop: all surfaces S0–S12 at 360 px and 200 % text, by keyboard, for readiness claims, and every Course Step and Question item for a source.

**Approach:** Add automated checks for what a browser can verify (SM-3 source references, forbidden phrases, no sideways scroll, focus ring and names, contrast), record the result in `docs/kvalitetssikring.md`, and file `needs-owner` issues for the phone and VoiceOver parts. NFR7, NFR13, NFR16, UX-DR33, DR3.

## Boundaries & Constraints

**Always:** Content facts come from existing content only. Tests run offline in Demo Mode. Owner-only criteria stay unticked.

**Never:** No fake sign-off of the phone or VoiceOver checks. No change to app behaviour unless a check finds a real defect.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Source reference | any step or question | at least one id that exists in `sources.json` | test fails, names the id |
| Readiness claim | surface text | no forbidden phrase unless negated | test fails, names the phrase |
| Narrow screen | 360 px, text 200 % | `scrollWidth` ≤ `clientWidth`, nothing past the right edge | test fails, names the surface |
| Keyboard | Tab through a surface | each stop has a ring ≥ 2 px and a name | test fails, names the element |

</intent-contract>

## Code Map

- `web/tests/walkthrough-checks.test.ts` -- SM-3 and readiness phrases over `content/`.
- `web/e2e/walkthrough.spec.ts` -- browser audit of S0–S12 at 360 px, 200 % text.
- `web/tests/tokens.test.ts` -- contrast pairs, extended.
- `docs/kvalitetssikring.md` -- result and owner checklist.

## Tasks & Acceptance

**Execution:**
- `web/tests/walkthrough-checks.test.ts` -- new -- SM-3
- `web/e2e/walkthrough.spec.ts` -- new -- layout, focus, claims
- `web/tests/tokens.test.ts` -- more pairs -- DR3 spot check
- `docs/kvalitetssikring.md` -- add section -- record result
- GitHub -- two `needs-owner` issues (#91, #92)

**Acceptance Criteria:**
- Given the content, when the tests run, then 100 % of steps and questions have a known source.
- Given any surface at 360 px and 200 % text, then it does not scroll sideways and every Tab stop has a visible ring and a name.
- Given the result, then it is in `docs/kvalitetssikring.md` and every open part has an issue.

## Spec Change Log

## Review Triage Log

### 2026-12-15 — Review pass
- verdicts: 41 findings (23 Blind Hunter, 18 Edge Case Hunter) — high 0, medium 7, low 9, false 4, maybe-false 0 (grouped where one defect gave several findings)
- findings:
  - `[medium]` `[patch]` Any `box-shadow` counted as a focus ring (both layers) — only a 2 px outline counts now, as DESIGN.md says
  - `[medium]` `[patch]` Tab audit cut off at 60 stops and passed (both layers) — runs to 80, stops on wrap, fails if cut short
  - `[medium]` `[patch]` Invisible Tab stop skipped without a word — now a problem; the Next dev overlay element is excluded as a dev tool
  - `[medium]` `[patch]` A «ikke» in the previous sentence negated a readiness claim (both layers) — the window is cut at sentence end in e2e spec and unit test
  - `[medium]` `[patch]` Name check accepted unresolved `aria-labelledby` and `innerText` of select/textarea — labelledby resolved, `labels` used
  - `[medium]` `[patch]` 200 % check could pass with no text growth — asserts the body font size doubled
  - `[medium]` `[patch]` Quiz audit could audit a pass screen, hard-coded count unclear — asserts «Ikke bestått», count named
  - `[low]` `[patch]` Left-edge overflow unmeasured — `left < -1` counted
  - `[low]` `[patch]` `ids[5]` unguarded, «Send» not exact, Enter hold not asserted — guarded, exact, asserted
  - `[low]` `[patch]` Unit scan skipped title, alt text and key values — added
  - `[low]` `[patch]` Doc omitted S12, overstated hold-ring and Tab claims, wrong test-location claim for the publisher exemption, no browser named — doc corrected (Chromium only, Safari to the owner in #91)
  - `[low]` `[reject]` Negative tests for the checks — the sentence-window fix is covered by running the e2e against real pages; a mutation harness is more than a cheap correction
  - `[low]` `[reject]` Course id parser duplicated from `demo-flow.spec.ts` — same pattern already used there; sharing needs a new module for two callers
  - `[low]` `[reject]` Substring matches such as «klar» inside longer words — the phrase list holds whole phrases (`du er klar`), none is a bare short word
  - `[low]` `[reject]` `waitForTimeout(2400)`, `networkidle` — the same 2 s hold wait is used across Epic 4 specs
  - `[false]` `[reject]` Spec/doc e2e count and «24 par» wrong — the spec has 3 tests, and 13 old plus 11 new pairs give 24
  - `[false]` `[reject]` Process gaps (empty logs, empty owner columns, no trace artifacts, spec `review_loop_iteration`) — logs are filled by this pass, owner columns are meant to be empty, nothing needs a trace
  - `[false]` `[reject]` Tab-reachability of every control unproven — the doc now says so; the test checks the stops Tab reaches, as written
  - `[false]` `[reject]` «Dekning» paragraph leftover above the new section — it ends the previous section; the heading follows
- Found by running the patched audit (not by a reviewer): at 200 % text the quiz progress row (20 segments plus «‹ Avslutt»), the answer options with the «Riktig svar» badge and the order-question rows overflowed 360 px. Fixed by letting those rows wrap (`QuizAttempt.tsx`, `QuestionView.tsx`).

## Verification

**Commands:**
- `npm --prefix web run lint && npm --prefix web run format:check && npm --prefix web test` -- expected: clean
- `npm --prefix web run test:e2e -- e2e/walkthrough.spec.ts` -- expected: 3 passed

## Auto Run Result

Status: done

**Summary:** Automated whole-app checks for Story 6.1: SM-3 source references (13 of 13 steps, 57 of 57 questions), readiness-phrase scan of content and rendered screens, a Playwright audit of S0–S12 at 360 px and 200 % text (sideways scroll, clipping, focus ring, names), more contrast pairs (24 in all). Result recorded in `docs/kvalitetssikring.md`. The audit found a real defect: at 200 % text the quiz progress row, answer options and order rows overflowed 360 px. Fixed.

**Files changed:** `web/tests/walkthrough-checks.test.ts`, `web/e2e/walkthrough.spec.ts`, `web/tests/tokens.test.ts`, `web/features/quiz/QuizAttempt.tsx`, `web/features/quiz/QuestionView.tsx`, `docs/kvalitetssikring.md`.

**Review:** Blind Hunter and Edge Case Hunter ran. 11 patch groups applied (7 medium, 4 low), 7 rejected with reasons in the log, nothing deferred by review. Errors found in the AI-generated checks: any box-shadow accepted as a focus ring, truncated Tab audit, cross-sentence negation, unresolved labels, a 200 % check that could pass without growth.

**Follow-up review recommended:** false. Patches by verdict: medium 7, low 4, high 0 (all in the new tests, which pass against the real app).

**Verification:** `npm run lint`, `npm run format:check`, `npm test` (368 passed); `npx playwright test e2e/walkthrough.spec.ts` (3 passed, repeated); quiz and demo-flow e2e rerun after the layout fix (one slow reload timed out under parallel load and passed alone). No api code changed.

**Deferred (owner-only, issues #91 and #92):** the phone walkthrough of UJ-1, UJ-2 and Demo Mode; VoiceOver and keyboard-only on a real device (also collects the open screen-reader issues #41, #45, #48, #50, #65, #67, #79); contrast by eye on a real screen.

**Residual risks:** Only Chromium was checked, not Safari on iOS. The audit shows that the stops Tab reaches are fine, not that every control is reachable.
