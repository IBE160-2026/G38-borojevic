---
title: 'Story 3.2: Course complete opens the bark'
type: 'feature'
created: '2026-12-14'
status: 'in-review'
baseline_revision: 'e62394625ec3826e2976af96055c54afd68a033c'
review_loop_iteration: 0
followup_review_recommended: false
context:
  - '{project-root}/sprint/epic-3-context.md'
warnings: []
deferred:
  - '"Start quizen" has no attempt to start yet: Story 3.3 builds the attempt and wires the button.'
---

<intent-contract>

## Intent

**Problem:** After the last Course Step nothing marks the Course as complete, and there is no `/quiz` route, lock state, nav item or bark row (FR-3, UX-DR15, UX-DR30, DR3).

**Approach:** Add `/quiz` (S3 when open, lock state otherwise), point the last "Ferdig" at it, give the Stump open bark segments through its `quiz` prop, and add the bark row and the Quiz nav item, all driven by the `quizUnlocked` selector.

## Boundaries & Constraints

**Always:**
- Unlock state comes only from `quizUnlocked(progress, stepIds)`; a new step relocks it.
- Lock is shown by padlock plus words ("Låst", "Låst til ring N er fylt."), never the padlock alone.
- No exclamation marks, no "klar"/"trygt"/"godkjent". Bokmål copy, English code.
- Until progress is read, show no state (static HTML never shows a wrong one).

**Never:**
- No attempt, questions, grading or ConfirmDialog (Story 3.3). Do not change Epic 2 callers of Stump (new props are optional).

## I/O & Edge-Case Matrix

| Scenario | State | Behavior |
|---|---|---|
| Course complete | all steps done | `/quiz` shows S3: full stump, bark segments, sentence, "Start quizen" |
| Not complete | step M is current | `/quiz` shows LockState "Låst til ring N er fylt." and "Fortsett: ring M" to `/kurs/<step>`; no start button |
| New step added later | one step undone | locked again |
| Progress not read | null | no state, no button |

</intent-contract>

## Code Map

- `web/features/course/StepFinish.tsx` -- `finishHref` returns `/quiz` for the last step (was `/kurs`).
- `web/components/stump/Stump.tsx`, `ProgressStump.tsx` -- `StumpQuiz` gains `open`: 20 bark segments, text "Quiz åpen."; ProgressStumpView passes it from `quizUnlocked`.
- `web/features/course/ContentsList.tsx` -- bark row "Barken: quizen" after the steps.
- `web/components/layout/{nav.ts,TopNav.tsx,AppShell.tsx,QuizNavLink.tsx}` -- Quiz nav item with padlock while locked.
- `web/features/quiz/QuizEntry.tsx`, `web/app/quiz/page.tsx` -- the route.
- `web/tests/ui.test.tsx`, `web/e2e/*` -- unit and e2e coverage.

## Tasks & Acceptance

**Execution:**
- Stump, ProgressStump, ContentsList, nav, QuizEntry, page, StepFinish as in the Code Map.
- `web/tests/ui.test.tsx`, `web/tests/progress.test.ts` -- cover finishHref, stump open text and segments, bark row, nav, QuizEntry views, relock.

**Acceptance Criteria:**
- Given I tap "Ferdig" on the last step, then `/quiz` opens and shows S3 (also after reload).
- Given a step is not done, when I open `/quiz`, the nav Quiz or the bark row, then I see the lock state and no way to start.
- Given the contents list, then it ends with the bark row, locked or open, and the nav has "Quiz" with a padlock while locked.
- Given a step is added after completion, then the Quiz is locked again.
- Given keyboard or screen reader, then the lock state is in words and "Start quizen" is a Tab stop.

## Spec Change Log

## Review Triage Log

## Verification

**Commands:**
- `cd web && npm run lint && npm run format:check && npm test`
- `cd api && uv run ruff check && uv run ruff format --check && uv run pytest`
