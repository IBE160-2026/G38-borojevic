---
title: 'Story 3.4: Quiz result: pass, knots and retry'
type: 'feature'
created: '2026-12-14'
status: 'in-review'
baseline_revision: '8e3a41fd0d797dba2df933b5a9e0aeb2a6bd94d9'
review_loop_iteration: 0
followup_review_recommended: false
context:
  - '{project-root}/sprint/epic-3-context.md'
warnings: []
deferred:
  - 'Owner-only: screen reader test of the result screen and the knot rows (needs-owner issue).'
  - '"Gå til Felthjelperen" on a pass arrives in Epic 4.'
---

<intent-contract>

## Intent

**Problem:** After question 20 the attempt ends on a bare "N av 20". The learner sees no verdict, no missed topics and no way to retry (FR-7, FR-8).

**Approach:** A result screen (S5) in `features/quiz` fed by the `Grade` and a small in-memory holder in `lib/quiz` (never stored). The Stump gets bark segments, knots and a passed core through props. Knot rows open the step in reread mode, with "Tilbake til resultatet".

## Boundaries & Constraints

**Always:**
- Fail (under 19): "N av 20", "Ikke bestått. Kravet er 19 av 20.", Stump with knots, one Knot row per missed question and step ("Ring 4 · Drivstoff · Spørsmål 5 ›"), "Prøv igjen" with "Ca. halvparten av spørsmålene byttes ut.", "Les ring N først" (lowest missed ring).
- Pass: "N av 20", "Quiz bestått.", core ochre with a tick, "Bestått quiz er ikke et kursbevis og ingen godkjenning.", knots as optional reread, primary "Tilbake til Innhold".
- The result lives in memory only (lost on reload). Progress written by Story 3.3 is unchanged.
- Copy: no exclamation marks, no "Dessverre", no "Du feilet", never says the user is ready. Knots and segments are never colour alone (rows and sr text say it in words).
- Stump callers from Epic 2 are unchanged: all new props are optional.

**Never:**
- No "Gå til Felthjelperen". No new storage keys. No AI or network.

## I/O & Edge-Case Matrix

| Scenario | State | Behavior |
|---|---|---|
| Fail 17/20 | attempt done | fail copy, knots, rows, "Prøv igjen", "Les ring N først" |
| Pass 19/20 | attempt done | pass copy, optional rows, "Tilbake til Innhold" |
| Pass 20/20 | no missed | pass copy, no rows |
| Knot row tapped | result in memory | step opens in reread, "Tilbake til resultatet" returns to the same result |
| Reload on result | memory lost | `/quiz` shows S3 |
| "Prøv igjen" | result shown | new attempt, about half new questions |

</intent-contract>

## Code Map

- `web/lib/quiz/grade.ts` -- `Grade.missed[{questionId, number, stepIds}]` already maps misses to steps.
- `web/lib/quiz/result.ts` (new) -- in-memory result and reread marker with `subscribe`/`getSnapshot`; `knotRows(grade, steps)` pure helper.
- `web/components/stump/Stump.tsx` -- add optional `quiz.segments`, `quiz.passed`, `knots`.
- `web/components/stump/ProgressStump.tsx` -- passes the new props through.
- `web/features/quiz/QuizResult.tsx` (new), `QuizEntry.tsx`, `QuizAttempt.tsx` -- result screen, wiring, stub removed.
- `web/features/course/StepFinish.tsx` -- reread from a result shows "Tilbake til resultatet".
- `web/app/quiz/page.tsx` -- passes step titles.
- `web/tests/quiz.test.ts`, `web/tests/ui.test.tsx`, `web/e2e/quiz.spec.ts` -- tests.

## Tasks & Acceptance

**Execution:**
- `lib/quiz/result.ts` -- holder plus `knotRows` -- pure and unit-testable.
- `Stump.tsx`, `ProgressStump.tsx` -- segments (moss right, dashed bark wrong), knots (bark dot, sand edge), ochre core with tick, sr text -- UX-DR5.
- `QuizResult.tsx`, `QuizEntry.tsx`, `QuizAttempt.tsx`, `page.tsx` -- S5 and retry.
- `StepFinish.tsx` -- return button.
- Tests: knotRows ordering, copy rules, Stump props, e2e fail, pass, knot round trip, retry.

**Acceptance Criteria:**
- Given 17/20, then S5 shows "17 av 20", the fail verdict, knots, rows, "Prøv igjen" with its meta line and "Les ring N først".
- Given a Knot row, then the step opens in reread with "Tilbake til resultatet", which shows the same result.
- Given 19/20 or 20/20, then S5 shows "Quiz bestått.", the not-a-certificate line and "Tilbake til Innhold".
- Given "Prøv igjen", then a new attempt starts.
- Given the result copy, then it has no "!", "Dessverre" or "Du feilet".
- Given a screen reader, then the heading takes focus and is described by the verdict, and rows name ring, topic and question.

## Spec Change Log

## Review Triage Log

## Design Notes

The result stump is the full Stump at about 200 px, not the 32 px mini: knots and segments are unreadable at 32 px. Knots also render on the mini ring.

## Verification

**Commands:**
- `cd web && npm run lint && npm run format:check && npm test && npx playwright test`
- `cd api && uv run ruff check && uv run ruff format --check && uv run pytest`
