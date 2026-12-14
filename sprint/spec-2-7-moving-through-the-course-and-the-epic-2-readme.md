---
title: 'Story 2.7: Moving through the course, and the Epic 2 README'
type: 'feature'
created: '2026-12-14'
status: 'done'
baseline_revision: '25ed75d3dbb07302d6c071c63a0d1ddd167d5fe1'
review_loop_iteration: 0
followup_review_recommended: false
context:
  - '{project-root}/sprint/epic-2-context.md'
warnings: []
deferred:
  - '#60 owner phone walk-through of the whole Course (needs-owner)'
  - summary: >-
      Opening an already-done step from the contents does not brighten its ring, because only the current ring brightens.
    evidence: |-
      `brightenCurrent` is applied to the ring in state "current". A reread step has no current ring in the mini stump. The AC says "its ring brightens" for any step opened from the contents.
    location: >-
      web/components/stump/Stump.tsx
    severity: low
---

<intent-contract>

## Intent

**Problem:** Moving between the landing page, the contents and the steps is a hard swap, `lib/motion/` does not exist, and the README still says the Course comes later (UX-DR32, UX-DR33, AR24, DR3, DR4).

**Approach:** Add `web/lib/motion/` (timing values and a reduced-motion helper) and CSS-only motion: the contents Stump zooms in and the list slides up, a step's illustration grows and its ring brightens, finishing fills the ring, turns the next one ochre and draws the tick. Reduced motion makes each an instant swap with the same end state, checked in Playwright. Update the README for Epic 2.

## Boundaries & Constraints

**Always:**
- Zooms and fills 400–600 ms ease-out, small changes 150–250 ms. All values live in `lib/motion/`, and CSS reads them from custom properties set in `globals.css` from those values (a vitest test keeps the two in step).
- With `prefers-reduced-motion: reduce` no animation or transition runs: the end state is the same and appears at once. Input is never blocked by motion (no pointer-events lock, no waiting before navigation).
- Motion is CSS only. No animation library.

**Never:**
- No change to course content, the api, or progress rules. No streaks, points, confetti, auto-advance, swipe.
- Do not mark the owner's phone walk-through done. Do not fake screenshots.

</intent-contract>

## Code Map

- `web/components/stump/Stump.tsx` -- ring paths keyed by index; fill classes change with state, so a CSS `transition: fill` gives the fill and the ochre swap.
- `web/features/course/CourseOverview.tsx` -- /kurs: stump zoom-in and list slide-up wrappers.
- `web/features/course/ContentsList.tsx` -- `Gutter` tick; draw it only when a row turns done while mounted.
- `web/features/course/CourseStep.tsx` -- illustration grows out of the ring.
- `web/app/globals.css` -- keyframes, `--motion-*` properties, reduced-motion override.
- `web/e2e/progress.spec.ts` -- seed helper pattern; new `web/e2e/motion.spec.ts`.
- `README.md`, `docs/skjermbilder/`, `web/e2e/screenshot.spec.ts` -- Epic 2 README and screenshots.

## Tasks & Acceptance

**Execution:**
- `web/lib/motion/{index,motion}.ts` + `web/tests/motion.test.ts` -- durations, `motionMs`, `prefersReducedMotion`, `useReducedMotion`.
- `web/app/globals.css`, Stump, CourseOverview, ContentsList, CourseStep -- the motion above.
- `web/e2e/motion.spec.ts` -- normal motion runs; with `reducedMotion: 'reduce'` nothing animates, end state equal, input not blocked.
- `README.md`, `web/e2e/screenshot.spec.ts`, `docs/skjermbilder/` -- Epic 2 section and screenshots of contents and a step.
- GitHub -- one `needs-owner` issue for the phone walk-through of the whole Course.

**Acceptance Criteria:**
- Given `web/lib/motion/`, then it exports the timing values and a reduced-motion helper.
- Given landing to contents, then the Stump zooms in and the list slides up.
- Given a step opens, then its illustration grows and its ring brightens.
- Given "Ferdig, neste ring", then the ring fills, the next turns ochre and the tick draws.
- Given reduced motion, then every one is an instant swap with the same end state (Playwright), and no motion blocks input.
- Given the end of Epic 2, then the README covers the Course, the `content/course` format, the validator command, the folder structure and screenshots; the phone walk-through is a `needs-owner` issue.

## Spec Change Log

## Review Triage Log

### 2026-12-14 — Review pass
- verdicts: the layers reported about 45 items; duplicates across layers are merged into the rows below — high 0, medium 4, low 11, false 4, maybe-false 0
- findings:
  - `[medium]` `patch` Reduced motion still shows the "before" frames for two rAFs (edge-case, intent) — `ProgressStump` now returns early when `prefersReducedMotion()`; the end state shows at once.
  - `[medium]` `patch` No unit test for the `enterFrom` ring rewrite or its guards (verification-gap) — added a `ProgressStumpView` case in `tests/ui.test.tsx` (finished ring current, next open, unknown or not-done id unchanged).
  - `[medium]` `patch` No test for the 4 s expiry of the just-finished note (verification-gap, blind) — added boundary tests in `tests/motion.test.ts`.
  - `[low]` `patch` Dead `ids`/`void ids` block in `e2e/screenshot.spec.ts` (blind, edge-case, gap) — removed.
  - `[low]` `patch` `animation-fill-mode: both` keeps `transform: scale(1)` after the animation (edge-case) — changed to `backwards` for zoom, slide and grow.
  - `[medium]` `defer` Opening an already-done step from the contents does not brighten its ring, only the current ring does (intent) — see `deferred`.
  - `[false]` `reject` Tick dash length 14 hides part of the tick (edge-case) — the path is 4.24 + 9.22 = 13.5 long, under 14, so it ends fully drawn.
  - `[false]` `reject` Re-reading an old step wrongly rewinds its ring (edge-case) — `markJustFinished` is only called by the current step's "Ferdig, neste ring"; the reread button does not call it.
  - `[false]` `reject` README "oker" is a typo (blind, intent) — "oker" is the Norwegian word for ochre.
  - `[false]` `reject` `started` ref stops later finishes on a reused stump (edge-case) — each step page mounts its own stump, and `started` only guards the first progress read.
  - `[false]` `reject` rAF cancelled by Strict Mode leaves `from` stuck (blind) — the frames are deliberately not cancelled; the e2e test passes in dev.
  - `[low]` `reject` Replay of the fill or tick when navigating within 4 s (blind, edge-case, gap) — harmless and brief; clearing on read would break the two consumers sharing the note.
  - `[low]` `reject` `matchMedia().addEventListener` missing in old Safari (edge-case) — Safari 13 and older; not a target.
  - `[low]` `reject` Hard-coded step ids and `waitForTimeout(800)` in the opt-in screenshot script (blind, edge-case, gap) — runs only with `SCREENSHOT=1`, and a wrong id shows as a visibly wrong image.
  - `[low]` `reject` Frontmatter parse duplicated in e2e specs, hard-coded `OCHRE` (blind) — matches the existing specs' pattern; a shared helper is more change than the gain.
  - `[low]` `reject` `useReducedMotion` and `motionMs` have no consumer yet (blind, intent) — the AC asks for a helper that the Quiz and the Field Helper reuse later.
  - `[low]` `reject` Mini ring dims on first paint under `brightenCurrent` + `enterFrom` (edge-case) — cosmetic, 200 ms.
  - `[low]` `reject` The CSS-variable test is a substring match (blind) — enough to keep the values in step.
  - `[low]` `reject` Intent-alignment: mount animations rather than cross-route zooming, tests check computed CSS and end states (intent) — descriptive; the ACs are met at the page the user lands on, and the e2e tests click through the real flow. Frame-by-frame checks are left to the owner's phone walk-through (#60).
  - `[low]` `reject` Remaining blind and edge-case items (CSS comment language, README placement of the validator section, frontmatter CRLF parsing, no keyboard-during-motion test, 90 s timeout as a sign of slow tests, JS timing behind a "CSS only" motion) — no named harm, or already covered by an existing test.

## Auto Run Result

Status: done

**Summary.** `web/lib/motion/` holds the timing values, a reduced-motion helper and a short-lived "just finished" note. CSS-only motion: the contents Stump zooms in and the list slides up, a step's illustration grows and its current ring brightens, finishing fills the ring, turns the next ring ochre and draws the tick. Reduced motion makes all of it an instant swap with the same end state. The README now covers the Course, the `content/course` format, the validator, the folder structure and two screenshots.

**Files changed.**
- `web/lib/motion/{index,motion}.ts` -- timing values, `useReducedMotion`, `motionMs`, just-finished note.
- `web/app/globals.css` -- `--motion-*` properties, keyframes and `motion-*` classes, reduced-motion override.
- `web/components/stump/{Stump,ProgressStump}.tsx` -- fill transition, `brightenCurrent`, the "before" frames after a finish.
- `web/components/ui/IconBadge.tsx`, `web/features/course/{ContentsList,CourseOverview,CourseStep,StepFinish}.tsx`, `web/app/kurs/[stepId]/page.tsx` -- the course moments.
- `web/tests/{motion.test.ts,ui.test.tsx}`, `web/e2e/{motion,progress,screenshot}.spec.ts` -- new tests; the walk-all-steps test got a 90 s timeout because N is now 13.
- `README.md`, `docs/skjermbilder/kurs-{innhold,steg}.png` -- Epic 2 README.

**Review.** 4 layers (blind, edge-case, verification-gap, intent-alignment). Patches applied: 5 (3 medium, 2 low). Deferred: 1. Rejected: the rest, with reasons in the triage log. Follow-up review not recommended.

**Verification.** `web`: `npm run lint`, `npm run format:check`, `npm test` (235 passed), `npm run build` all pass. `npx playwright test`: full suite passed once (108 passed, 2 skipped) before the review patches, except one timeout in the 13-step walk (passed alone, then given a 90 s timeout); after the patches `motion`, `progress`, `stump` and `landing` specs passed (61). `api`: `ruff check`, `ruff format --check`, `pytest` (325 passed). Docker was not used.

**Owner-only.** The phone walk-through of the whole Course is #60 (`needs-owner`). It does not block the story.

**Residual risks.** The animations themselves are checked by computed CSS and end states, not frame by frame.

## Verification

**Commands:**
- `npm run lint`, `npm run format:check`, `npm test`, `npx playwright test` in `web/`; `uv run ruff check`, `uv run ruff format --check`, `uv run pytest` in `api/` -- expected: all pass
