---
title: 'Story 3.3: Take a quiz attempt'
type: 'feature'
created: '2026-12-15'
status: 'in-review'
review_loop_iteration: 0
followup_review_recommended: false
context:
  - '{project-root}/sprint/epic-3-context.md'
warnings: []
deferred:
  - 'The full result screen (knots, "Prøv igjen", pass text) is Story 3.4; the attempt ends on a plain "N av 20" with a link back to Innhold.'
---

<intent-contract>

## Intent

**Problem:** "Start quizen" does nothing: no selection, no questions, no grading, no stored attempt (FR-5, FR-6, FR-7).

**Approach:** A pure engine in `web/lib/quiz` (seeded selection, grading), a store write for a graded attempt, a one-question-at-a-time UI with feedback, and a `ConfirmDialog` for "‹ Avslutt".

## Boundaries & Constraints

**Always:**
- Question text, options, answer and explanation come only from the bank. No AI, no network.
- Exactly 20 questions, at least two types, about half (10 ± 2) from `lastAttemptQuestionIds`.
- Pass at 19 of 20. `quizPassedAt` is set on the first pass and never cleared. `lastAttemptQuestionIds` is written only when question 20 is answered; an unfinished attempt is never stored.
- Right and wrong are shown with tick or cross and a word, never colour alone. No timers, points, streaks or auto-advance. Wrong is bark, never red or orange.
- Bokmål copy, English code.

**Never:**
- No result screen with knots or retry (Story 3.4). No drag and drop. No image questions.

## I/O & Edge-Case Matrix

| Scenario | State | Behavior |
|---|---|---|
| Start | course complete | 20 questions from the bank, heading "Spørsmål 1 av 20" has focus |
| Answer | option picked | changeable until "Svar"; then locked, tick/cross, explanation, source, "Neste spørsmål" |
| Order | items shuffled | ▲/▼ move a card; "Svar" shows the correct order |
| Question 20 answered | any | graded, ids stored, pass stored if first; "Se resultatet" |
| "‹ Avslutt" | during attempt | dialog; confirm drops the attempt, goes to `/kurs`; `/quiz` starts a new one |

</intent-contract>

## Code Map

- `web/lib/quiz/{select,grade,index}.ts` -- seeded selection, `gradeAttempt`, `PASS_MARK`.
- `web/lib/progress/{progress,store,index}.ts` -- `withAttemptRecorded`, `store.recordAttempt`.
- `web/components/ui/ConfirmDialog.tsx` -- modal question, focus on the safe choice, Escape cancels.
- `web/features/quiz/{QuizEntry,QuizAttempt,QuestionView}.tsx` -- start, attempt flow, one question.
- `web/app/quiz/page.tsx` -- loads the bank and sources at build time.
- `web/tests/quiz.test.ts`, `web/e2e/quiz.spec.ts` -- unit and e2e.

## Tasks & Acceptance

**Execution:**
- Engine, store, ConfirmDialog, UI and page as in the Code Map.
- `web/tests/quiz.test.ts` -- exactly 20, 2+ types, overlap tolerance, 18 fails / 19 passes, same seed same attempt, pass never cleared.
- `web/e2e/quiz.spec.ts` -- attempt flow, change until Svar, order, pass, fail, Avslutt, no error.

**Acceptance Criteria:**
- Given the engine, then Vitest covers exactly 20, 2+ types, overlap, 18/19 and seeding.
- Given a multiple-choice question, then I can change until "Svar", and after it the right option has tick and word, my wrong pick cross and word, with explanation, source and "Neste spørsmål".
- Given an order question, then ▲/▼ name their card and "Svar" shows the right order.
- Given question 20, then the attempt is graded in `web`, ids stored, pass stored if first, a later fail keeps it.
- Given "‹ Avslutt", then a ConfirmDialog asks, confirm returns to `/kurs`, `/quiz` starts anew.
- Given `api` is stopped, then the attempt shows no error.

## Spec Change Log

## Review Triage Log

## Verification

**Commands:**
- `cd web && npm run lint && npm run format:check && npm test && npx playwright test`
- `cd api && uv run ruff check && uv run ruff format --check && uv run pytest`
