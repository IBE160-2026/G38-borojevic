---
title: 'Story 3.3: Take a quiz attempt'
type: 'feature'
created: '2026-12-15'
status: 'done'
review_loop_iteration: 0
followup_review_recommended: false
context:
  - '{project-root}/sprint/epic-3-context.md'
warnings: []
baseline_revision: '49de6f9'
deferred:
  - 'The full result screen (knots, "Prøv igjen", pass text) is Story 3.4; the attempt ends on a plain "N av 20" with a link back to Innhold.'
  - 'Owner-only: screen reader test of the attempt, tracked in issue #65 (needs-owner).'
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

### 2026-12-15 — Review pass
- verdicts: 23 findings (Blind Hunter 8 groups, Edge Case Hunter 12) — high 0, medium 1, low 8, false 6, maybe-false 0 (grouped below)
- findings:
  - `[medium]` `patch` BH, EC: "‹ Avslutt" stays visible after question 20, but the attempt is already stored — hidden once graded.
  - `[low]` `patch` EC: fast double tap on "Svar" could append a second answer — `onAnswer` ignores an answer when one exists for the question.
  - `[low]` `patch` BH, EC: build does not check the bank has 20 questions — `page.tsx` throws a ContentError.
  - `[low]` `patch` EC: `ensureEveryType` indexes an empty `victims` list — guarded with `continue`.
  - `[low]` `patch` EC, BH: the order live message repeats for equal moves — now names the moved item.
  - `[low]` `patch` BH: `legend` repeats the stem and the dead branch "Feil plass" : "" — legend is "Svaralternativer", branch removed.
  - `[low]` `reject` EC: attempt state is kept when the Quiz relocks mid-attempt in another tab — rare, fix adds a guard and state reset.
  - `[low]` `reject` BH, EC: more than 6 options or a `correct` not among options — the bank validator (zod, pytest) rejects it and the bank has 4 options.
  - `[low]` `reject` BH, EC: ConfirmDialog has no `aria-describedby`, fixed id, no `inert` background, Escape only inside — a fixed overlay covers the page, focus starts inside, one dialog exists.
  - `[low]` `reject` EC: ensureEveryType may drift the overlap — one swap with two types, tolerance ±2, 40 seeded runs pass.
  - `[low]` `reject` BH: e2e selectors are brittle, `skipTo` returns silently, no 19/20 e2e — unit tests cover 19/20; selectors match existing e2e style.
  - `[low]` `reject` BH, EC: storage failure in `recordAttempt`, other-tab overwrite, extra answers in `gradeAttempt`, `⠿` glyph, tap size of segments — store falls back to memory like `completeStep`; the rest has no named harm.
  - `[false]` `reject` EC: order question with 0 or 1 options crashes — the schema requires at least two options.
  - `[false]` `reject` EC: result screen is lost on reload — Story 3.4 owns the result; progress is stored.
  - `[false]` `reject` BH: Svar is clickable without an answer in order questions — the order always has an answer.

## Auto Run Result

Status: done

**Summary.** "Start quizen" starts an attempt: 20 questions chosen by a seeded rule (about half from the previous attempt, at least two types, order items shuffled), one at a time. Multiple choice can change until "Svar", then locks with tick/cross and word, explanation, source link and "Neste spørsmål". Order questions use ▲/▼ buttons that name their card. Question 20 grades the attempt in `web`, stores `lastAttemptQuestionIds` and `quizPassedAt` on a first pass (never cleared). "‹ Avslutt" opens a ConfirmDialog. No api or network is used.

**Files changed.**
- `web/lib/quiz/{select,grade,index}.ts` -- engine.
- `web/lib/progress/{progress,store,index}.ts` -- `withAttemptRecorded`, `recordAttempt`.
- `web/components/ui/{ConfirmDialog,index}.tsx` -- dialog.
- `web/features/quiz/{QuizEntry,QuizAttempt,QuestionView}.tsx`, `web/app/quiz/page.tsx` -- UI and build-time checks.
- `web/tests/quiz.test.ts`, `web/e2e/quiz.spec.ts` -- tests.

**Review.** 2 layers (Blind Hunter, Edge Case Hunter). Patches: 6 (1 medium, 5 low). Deferred: none. Rejected: 9 with reasons in the log. Errors in AI-written code: "Avslutt" claimed answers are not saved after question 20 was already stored; a double tap could append two answers; an unguarded empty list in type balancing; a build check for the bank size was missing.

**Process note.** Implementation was done in the main session, not by a separate implementation subagent; both review layers ran as subagents. The result screen is a stub (Story 3.4).

**Verification.** `web`: `npm run lint`, `format:check`, `tsc --noEmit`, `npm test` (272 passed), `npx playwright test` (120 passed, 4 skipped). `api`: `uv run ruff check`, `uv run pytest` (364 passed); `ruff format --check` not run (api unchanged). Docker not used.

**Residual risks.** Owner-only: screen reader test (#65). Follow-up review recommended: false (patched: high 0, medium 1).

## Verification

**Commands:**
- `cd web && npm run lint && npm run format:check && npm test && npx playwright test`
- `cd api && uv run ruff check && uv run ruff format --check && uv run pytest`
