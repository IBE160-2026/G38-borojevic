---
title: 'Story 4.6: Warnings and Hard Stops on screen'
type: 'feature'
created: '2026-12-15'
status: 'done'
baseline_revision: 'd9badb5874cfddf82088416b5a31e98416e88151'
review_loop_iteration: 0
followup_review_recommended: false
context: ['{project-root}/docs/ux/DESIGN.md', '{project-root}/sprint/epic-4-context.md']
warnings: []
deferred:
  - summary: >-
      Owner check: the saw-off strip is not covered by the phone keyboard in S8 (needs a real phone).
    evidence: |-
      AC "keyboard open on a phone in S8". An agent can only set the viewport meta (`interactive-widget=resizes-content`); the real keyboard is owner-only. Issue #78 (needs-owner).
    severity: medium
  - summary: >-
      Owner check: Warning cards and the Hard Stop are announced with a screen reader and focus lands on the Hard Stop heading.
    evidence: |-
      Owner-only screen reader test. Issue #79 (needs-owner).
    severity: medium
---

<intent-contract>

## Intent

**Problem:** Story 4.5 shows Warnings and Hard Stops as a plain interim list. A Warning is not a card, does not stay for the session, and a Hard Stop is a box, not the stop screen S10.

**Approach:** Replace the interim list with Warning cards (stacked above the answer, kept as a union for the session in `web`) and the S10 Hard Stop screen (instant swap, no input, every referral in priority order). Texts come from `content/safety/{warnings,hard-stops}.json` by code. FR-13, FR-14, AR15, NFR7, UX-DR21, 24, 34, DR3.

## Boundaries & Constraints

**Always:** Texts by code from content, never from the answer. Hard Stop codes arrive in priority order from the api; show them in that order, `hard-stops.json` `body` word for word. Warning cards cannot be dismissed. Union of Warning codes lives in the session and is cleared by a new session. No motion: cards and S10 appear at once. The saw-off strip stays on S10. Warning cards and S10 sit in an assertive live region; "!" and the cross have text alternatives; focus moves to the Hard Stop heading. Signal and stop colors on safety surfaces only. Copy in bokmål, code in English. Feature folders do not import each other.

**Never:** No change to the api, the safety rules or the content texts. No "Vurder kanskje …" wording, and the 20 and 70 cm limits are never worded as law. No input on S10, and no request sent after a Hard Stop. No live mode, photo or privacy notice (Story 5.2).

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Warnings | answer with warnings, no stop | header "N advarsler · står her hele økta", one card per code above the answer, no close button | code without text gives the generic text |
| Warning union | a later answer has fewer codes | earlier codes stay | new session clears them |
| One Hard Stop | `hardStops: [POWER_LINE]` | S10: "STOPP", cross over stump, situation (title), referral (body), "Ingen flere råd om denne fellingen.", "Avslutt økta", one help link, strip stays, no answer, no plan bubble | |
| Several stops | two codes | both situations and referrals in the order received | |
| Stop plus warnings | both in one answer | S10 only | |
| Focus | S10 appears | focus on the "STOPP" heading | |

</intent-contract>

## Code Map

- `web/features/field-helper/AnswerView.tsx` -- holds the interim `SafetyBox`; remove it, render `WarningCards` from the session union.
- `web/features/field-helper/DemoSession.tsx` -- owns the screen switch and the heading ref (focus per screen); add the `stop` screen.
- `web/features/field-helper/useCheckRun.ts`, `checkRun.ts` -- `CheckState`, `safetyLines`; add `mergeCodes(prev, next)` and keep `warned` in the hook.
- `web/features/field-helper/SawOffStrip.tsx` -- sticky portal in `body`, reused unchanged.
- `web/components/ui/LiveRegion.tsx` -- assertive region (`role="alert"`).
- `web/app/layout.tsx` -- add the `viewport` export with `interactiveWidget: "resizes-content"`, so the keyboard shrinks the layout and the sticky strip stays visible.
- `content/safety/{hard-stops,warnings}.json` -- title is the situation, body the referral; read-only here. `docs/ux/DESIGN.md` lines 276-277 -- Warning card and Hard Stop.
- `web/tests/risk-check.test.tsx`, `web/e2e/risk-check.spec.ts` -- use `interim-*` test ids; update.
- Course step for the help link: `/kurs/step-nar-noe-gar-galt` (id from `content/course/nar-noe-gar-galt.md`).

## Tasks & Acceptance

**Execution:**
- `web/features/field-helper/checkRun.ts`, `useCheckRun.ts` -- `mergeCodes`, `warned` union kept by the hook -- FR-14.
- `web/features/field-helper/SafetyScreens.tsx` -- `WarningCards` and `HardStopScreen` -- UX-DR21, UX-DR24.
- `web/features/field-helper/AnswerView.tsx`, `DemoSession.tsx` -- use them, add the stop screen and its focus -- FR-13, UX-DR34.
- `web/app/layout.tsx` -- viewport meta -- UX-DR34.
- `web/tests/risk-check.test.tsx`, `web/tests/safety-screens.test.tsx`, `web/e2e/risk-check.spec.ts` -- unit tests of the matrix, wording check on the content texts, e2e for a Warning scenario and a Hard Stop -- AC.

**Acceptance Criteria:**
- Given an answer with Warning codes, then a card per code shows above the answer text, with "!" and a text alternative, the title in signal text and the reason in ink, under "N advarsler · står her hele økta", with no close control, in an assertive region.
- Given an answer with a Hard Stop, then S10 replaces the answer at once, shows every referral in the order received word for word and "Ingen flere råd om denne fellingen.", has only "Avslutt økta" and one help link, keeps the strip, sends nothing more, and focus is on the "STOPP" heading.
- Given the Warning and Hard Stop content, then no text contains "kanskje" and none words a limit as law.
- Given `npm run lint`, `format:check`, `npm test` and the Playwright risk-check spec, then all pass.

## Spec Change Log

## Review Triage Log

### 2026-12-15 — Review pass
- verdicts: 15 findings (Blind Hunter 8, Edge Case Hunter 7) — high 0, medium 0, low 8, false 7, maybe-false 0; 4 patched, 11 rejected
- findings:
  - `[low]` `[patch]` `AnswerView` lost its guard against a Hard Stop (Edge Case Hunter, Blind Hunter) — it now returns nothing when `hardStops` is non-empty; unit test added.
  - `[low]` `[patch]` Focus used `preventScroll` on S10, so the heading could be off screen (Edge Case Hunter) — S10 focuses with scroll and the heading has `scroll-mt-16` under the sticky strip.
  - `[low]` `[patch]` Unknown Hard Stop code was untested (both layers) — unit test for the generic referral.
  - `[low]` `[patch]` The viewport meta had no test (Blind Hunter) — source check for `interactiveWidget: "resizes-content"`.
  - `[false]` `[reject]` Warnings are not shown on S10 or are merged from a stop answer (both layers) — the spec says S10 only, and one answer per session means no later answer can show them.
  - `[false]` `[reject]` "Avslutt økta" may not clear `warned` — `Session` is keyed by `sessionId`, so `DemoSession` and the hook remount; the e2e test returns to the gate.
  - `[low]` `[reject]` `mergeCodes` double dedupe, two setStates, O(n²) — React batches both updates in one render; the lists hold at most 2 codes.
  - `[false]` `[reject]` Tokens `bark`, `bark-light`, `text-alarm`, `px-margin-mobile`, `!` suffix may not exist — all are defined in `globals.css`.
  - `[low]` `[reject]` Assertive region nesting, `StopMark` label noise, no focus outline on the heading, contrast — the spec requires the cross to carry text; headings take programmatic focus like the other screens; on-stop on stop red is above 7:1.
  - `[low]` `[reject]` Duplicate Hard Stop codes — the api builds the list from fixed rules, so it never repeats a code; the fix adds a branch.
  - `[false]` `[reject]` Law-wording regex `\b` and non-ASCII — the words start and end with ASCII letters, so `\b` works.
  - `[low]` `[reject]` Scenario 9 e2e text changed — the test now checks the referral, which the AC requires; the title is also on screen.
  - `[false]` `[reject]` Nothing tests the `DemoSession` routing to S10 — the e2e test covers it (Hard Stop screen, one request, focus).

## Auto Run Result

Status: done

**Summary:** Warnings are now stacked cards above the answer under "N advarsler · står her hele økta", kept as a union for the session in `useCheckRun`, with "!" and an assertive region. A Hard Stop is the S10 screen: stop red, "STOPP", a cross over a stump, every situation and referral in the order received, "Ingen flere råd om denne fellingen.", only "Avslutt økta" and one help link (`/kurs/step-nar-noe-gar-galt`), saw-off strip kept, focus on the heading, nothing sent again. The layout viewport uses `interactive-widget=resizes-content` so the phone keyboard does not cover the strip.

**Files changed:** `web/features/field-helper/{SafetyScreens.tsx,AnswerView.tsx,DemoSession.tsx,checkRun.ts,useCheckRun.ts}`, `web/app/layout.tsx`, `web/tests/{safety-screens.test.tsx,risk-check.test.tsx}`, `web/e2e/risk-check.spec.ts`.

**Review:** Blind Hunter and Edge Case Hunter ran (the other two layers are off for time). Patches: 4 (all low). Deferred: 0 findings; 2 owner-only checks (#78, #79). Rejected: 11, see the log. Errors found in the AI-generated code: `AnswerView` lost its guard against showing an answer next to a Hard Stop; focus on S10 could leave the heading off screen; unknown Hard Stop codes and the viewport meta were untested.

**Follow-up review recommended:** false.

**Verification:** `web/`: `npm run lint`, `format:check`, `tsc --noEmit`, `npm test` (339 passed), `npx playwright test e2e/risk-check.spec.ts e2e/field-helper.spec.ts` (23 passed before the patches; risk-check 8 passed after). `api/`: `ruff check`, `ruff format --check`, `pytest` (507 passed).

**Residual risks:** the cards use the `warnings.json` titles ("Diameter 20 cm eller mer"), not the mockup example "Diameter 35 cm (≥ 20 cm)". The union across several answers cannot be seen in the app, since a demo session has one answer; unit tests cover it. Phone keyboard and screen reader are owner-only.

## Verification


**Commands:**
- `npm run lint && npm run format:check && npm test` (in `web/`) -- expected: all green
- `npx playwright test e2e/risk-check.spec.ts` (in `web/`) -- expected: all green
