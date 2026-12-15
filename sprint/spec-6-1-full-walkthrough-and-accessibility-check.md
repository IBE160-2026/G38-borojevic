---
title: 'Story 6.1: Full walkthrough and accessibility check'
type: 'chore'
created: '2026-12-15'
status: 'in-review'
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

## Verification

**Commands:**
- `npm --prefix web run lint && npm --prefix web run format:check && npm --prefix web test` -- expected: clean
- `npm --prefix web run test:e2e -- e2e/walkthrough.spec.ts` -- expected: 3 passed
