---
title: 'Story 3.2: Course complete opens the bark'
type: 'feature'
created: '2026-12-14'
status: 'done'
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

### 2026-12-14 — Review pass
- verdicts: 24 findings (Blind Hunter 15, Edge Case Hunter 9) — high 0, medium 1, low 12, false 11, maybe-false 0 (verdicts grouped below)
- findings:
  - `[low]` `patch` BH: the test title still says "/kurs after the last one" — title changed to /quiz.
  - `[low]` `patch` BH: `navLinkClass` is exported from a client module and imported by the server TopNav — moved to `nav.ts`.
  - `[medium]` `defer` BH, EC: "Start quizen" is a focusable button with no handler until Story 3.3 — the story's own scope (no attempt yet); recorded in `deferred`.
  - `[low]` `reject` BH, EC: empty course makes the bark open and builds `/kurs/undefined` — the content validator requires steps; no caller can reach it.
  - `[low]` `reject` BH, EC: `AppShell` calls `loadCourse()` on every render and a custom `navItems` skips Quiz — runs at build time (static pages); only the default is used today.
  - `[low]` `reject` BH, EC: `withQuizItem` could add a second Quiz item, mini stump could say "Quiz åpen." — no caller does either.
  - `[low]` `reject` BH, EC: `BARK_SEGMENTS = 20` is not tied to the question count — `lib/quiz` does not exist until Story 3.3, which owns the constant.
  - `[low]` `reject` BH, EC: the nav padlock has no visible words — it is named "låst" for screen readers like the other lock icons, and the spec asks for exactly a padlock there; the lock page and bark row say it in words.
  - `[low]` `reject` BH: `progress.test.ts` not changed, relock selector test missing — it exists at `progress.test.ts:151`; `ui.test.tsx` adds the view-level relock test. Fix would edit the spec.
  - `[low]` `reject` BH: `not.toContain("!")` is fragile, no forbidden-word test, e2e not named in Verification, no `<noscript>` text, reread of the last step not covered, "låst" read twice in the bark row, PR/issue number missing in the spec — no named harm, matches existing patterns (Story 2.x rows), or would only edit the spec.

## Auto Run Result

Status: done

**Summary.** `/quiz` is S3 when every step is done (full stump, bark drawn as 20 segments, sentence "Kurset er ferdig, og alle ringene er fylt. Quizen er åpen.", button "Start quizen") and the lock state otherwise ("Låst til ring N er fylt.", "Fortsett: ring M", no start button). The last "Ferdig" goes to `/quiz`. The contents list ends with the bark row "Barken: quizen" (locked or open), and the top nav has "Quiz" with a padlock while locked. A step added later relocks it (`quizUnlocked`).

**Files changed.**
- `web/features/course/StepFinish.tsx` -- last "Ferdig" target `/quiz`.
- `web/components/stump/{Stump,ProgressStump}.tsx` -- open bark (20 segments, "Quiz åpen."), driven by `quizUnlocked`.
- `web/features/course/ContentsList.tsx` -- bark row.
- `web/components/layout/{nav.ts,TopNav.tsx,AppShell.tsx,QuizNavLink.tsx}` -- Quiz nav item with padlock.
- `web/features/quiz/QuizEntry.tsx`, `web/app/quiz/page.tsx` -- the route.
- `web/tests/ui.test.tsx`, `web/e2e/*` (new `quiz.spec.ts`) -- tests.

**Review.** 2 layers (Blind Hunter, Edge Case Hunter). Patches: 2 (low). Deferred: 1 ("Start quizen" does nothing before Story 3.3). Rejected: 21 findings, with reasons in the log. Errors found in AI-written code: a test title that no longer matched its assertion; a styling constant shared through a client module.

**Process note.** Implementation was done directly in the main session, not by a separate implementation subagent (step 3); the two review layers ran as subagents.

**Verification.** `web`: `npm run lint`, `format:check`, `npm test` (259 passed), `tsc --noEmit`, `npx playwright test` (97 passed after the e2e expectations were updated for the Quiz nav item, bark row and `/quiz` target). `api`: `uv run ruff check`, `ruff format --check`, `uv run pytest` (364 passed). Docker not used.

**Residual risks.** Owner-only: none. Follow-up review recommended: false (patched: high 0, medium 0).

## Verification

**Commands:**
- `cd web && npm run lint && npm run format:check && npm test`
- `cd api && uv run ruff check && uv run ruff format --check && uv run pytest`
