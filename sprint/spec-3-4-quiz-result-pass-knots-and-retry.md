---
title: 'Story 3.4: Quiz result: pass, knots and retry'
type: 'feature'
created: '2026-12-14'
status: 'done'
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

### 2026-12-15 — Review pass
- verdicts: 17 grouped entries from 28 raw findings (Blind Hunter 15, Edge Case Hunter 13) — high 0, medium 1, low 10, false 6, maybe-false 0
- findings:
  - `[medium]` `patch` BH, EC: a pass left `/quiz` with no way to start again when the result is shown from memory — pass screen gets a secondary "Ta quizen på nytt".
  - `[low]` `patch` EC: the same step id twice in `stepIds` gives duplicate rows and React keys — `knotRows` uses a `Set`.
  - `[low]` `patch` EC: the result heading refocuses on every re-render (inline ref) — focus once in `useEffect`.
  - `[low]` `patch` BH, EC: `segments`/`passed` on a locked bark gave a tick and "N av M" text, and more than 20 segments disagreed with the drawing — Stump ignores them unless open and slices to 20.
  - `[low]` `patch` BH, EC: knot radius 3.5 exceeds a thin ring — radius is limited by ring width (2 to 3.5).
  - `[low]` `patch` BH, EC: no unit tests for the Stump props, the result copy, 19/20 pass with knots or the reread button — `tests/quiz-result-ui.test.tsx` added.
  - `[low]` `patch` BH: `resultMemory` unit tests shared state — each test forgets the result it made.
  - `[low]` `reject` BH, EC: reread marker stays set when the learner leaves by nav or Ctrl-click — it only shows an extra, working "Tilbake til resultatet" on that step until used; a fix needs route listeners.
  - `[low]` `reject` BH, EC: the result is hidden but kept when the Quiz relocks — it shows again only if it unlocks again, and the result is still true.
  - `[low]` `reject` EC: a fail with no known step ids shows no rows — the bank validator requires at least one valid `stepIds` per question.
  - `[low]` `reject` BH: e2e regex `klar` is broad — it guards the banned words on purpose.
  - `[false]` `reject` EC: retry may reuse stale `lastAttemptQuestionIds` — `recordAttempt` writes synchronously before the result shows.
  - `[false]` `reject` BH: `...attempt` could override `status` — `attempt` is typed to `segments` and `passed` only.
  - `[false]` `reject` BH: `onGraded` may not fire — it runs in the same handler as the last answer.
  - `[false]` `reject` BH: dead `index === total` state in `QuizAttempt` — removed with the stub; `grade` still hides "Avslutt".
  - `[false]` `reject` EC: step in another state than done shows no way back — knot rows only exist while all steps are done.
  - `[false]` `reject` BH: missing FR traceability in the diff — the spec and PR carry it.

## Auto Run Result

Status: done

**Summary.** After question 20 the learner sees S5. Fail: "N av 20", "Ikke bestått. Kravet er 19 av 20.", a Stump with bark segments (moss right, dashed bark wrong) and knots on the missed rings, one Knot row per missed question and step, "Prøv igjen" with its meta line, and "Les ring N først". Pass: "Quiz bestått.", ochre core with a tick, the not-a-certificate line, optional rows, "Tilbake til Innhold" and a secondary "Ta quizen på nytt". A Knot row opens the step in reread with "Tilbake til resultatet". The result is in memory only.

**Files changed.**
- `web/lib/quiz/result.ts`, `index.ts` -- `resultMemory`, `knotRows`.
- `web/components/stump/{Stump,ProgressStump}.tsx` -- optional segments, knots, passed core.
- `web/features/quiz/{QuizResult,QuizEntry,QuizAttempt}.tsx`, `web/app/quiz/page.tsx` -- S5 and retry; stub removed.
- `web/features/course/StepFinish.tsx` -- "Tilbake til resultatet".
- `web/tests/quiz-result.test.ts`, `quiz-result-ui.test.tsx`, `web/e2e/quiz.spec.ts` -- tests.

**Review.** 2 layers (Blind Hunter, Edge Case Hunter; the other two are off for time). Patches: 7 (1 medium, 6 low). Deferred: none. Rejected: 10 with reasons in the log. Errors in AI-written code: a pass left no way to start a new attempt from the remembered result; the result heading refocused on every render; the Stump showed a tick and "N av M" text on a locked bark; knots could be wider than their ring; duplicate step ids gave duplicate rows. One AI-written unit test also assumed 19/20 fails.

**Process note.** Implementation was done in the main session, not by a separate implementation subagent; both review layers ran as subagents. The result Stump is the full one at about 200 px, since knots are unreadable at 32 px.

**Verification.** `web`: `npm run lint`, `format:check`, `tsc --noEmit`, `npm test` (287 passed), `npx playwright test` (quiz, stump and course specs 65 passed after the patches; the full suite passed before them apart from one selector in the new pass test, since fixed). `api`: `uv run ruff check`, `ruff format --check`, `uv run pytest` (364 passed). Docker not used.

**Residual risks.** Owner-only: screen reader test of the result and Knot rows (needs-owner issue). The reread marker can stay set when the learner leaves a reread by another route (rejected as low). Follow-up review recommended: false (patched: high 0, medium 1).

## Design Notes

The result stump is the full Stump at about 200 px, not the 32 px mini: knots and segments are unreadable at 32 px. Knots also render on the mini ring.

## Verification

**Commands:**
- `cd web && npm run lint && npm run format:check && npm test && npx playwright test`
- `cd api && uv run ruff check && uv run ruff format --check && uv run pytest`
