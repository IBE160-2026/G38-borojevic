---
title: 'Story 2.7: Moving through the course, and the Epic 2 README'
type: 'feature'
created: '2026-12-14'
status: 'in-progress'
baseline_revision: '25ed75d3dbb07302d6c071c63a0d1ddd167d5fe1'
review_loop_iteration: 0
followup_review_recommended: false
context:
  - '{project-root}/sprint/epic-2-context.md'
warnings: []
deferred: []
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

## Verification

**Commands:**
- `npm run lint`, `npm run format:check`, `npm test`, `npx playwright test` in `web/`; `uv run ruff check`, `uv run ruff format --check`, `uv run pytest` in `api/` -- expected: all pass
