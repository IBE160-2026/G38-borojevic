---
title: 'Story 4.4: Field Helper lock and the Safety Gate'
type: 'feature'
created: '2026-12-15'
status: 'done'
baseline_revision: '6df8fd4225691d865207d7523eeca1b844d18fd1'
review_loop_iteration: 0
followup_review_recommended: false
context: ['{project-root}/docs/ux/EXPERIENCE.md', '{project-root}/docs/prd.md', '{project-root}/sprint/epic-4-context.md']
warnings: ['oversized']
deferred: []
---

<intent-contract>

## Intent

**Problem:** The Field Helper has no page. Nothing locks it before the Quiz is passed, and nothing makes a user confirm that the saw is off before a session.

**Approach:** Add `/felthjelper` with the lock state (S6), the Safety Gate (S7) with a 2 s Hold-ring, and the pinned saw-off strip. A session component keyed by `sessionId` owns the confirmed flag. The Stump core, the top nav, the Contents list and the Quiz pass result lead to the page. FR-9, FR-10, AR7, AR15, UX-DR5, UX-DR15 to 18, DR3. No form, scenario chooser or answer (4.5, 4.6).

## Boundaries & Constraints

**Always:** Lock comes from `fieldHelperUnlocked(progress)` only. No state is shown until progress is read. The gate has no checkbox. Escape, back, scrolling and closing do not confirm: only a completed hold (pointer, or Space/Enter held) does. Release early empties the ring; a tap shows "Hold i 2 sekunder.". Leaving and reopening always starts at S7 with a new `sessionId`. The strip is first in reading order, pinned, not closable. Gate text comes from `content/safety/safety-gate.json` and is checked at build. Mode comes from `/api/status` only. Copy in bokmål, no "godkjent", "sertifikat" or approval wording. Instant swaps, no motion on screen change (cut 2026-12-14).

**Never:** No risk form, scenario chooser, answer or API call to the check route. No new storage key and nothing about the gate is stored. No hand edits of `schema.d.ts`. Feature folders do not import each other.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Locked, ring N next | quiz not passed | S6: padlock core, what opens it, "Fortsett: ring N" | Every ring done: "Ta quizen" to `/quiz` |
| Locked, demo | status `demo` | meta line: runs in Demo Mode once opened | Status fails: no meta line |
| Passed | `quizPassedAt` set | S7 shown; core ochre with tick; nav, contents row and S5 lead here | none |
| Early release | hold 1 s | ring empties, nothing starts | none |
| Tap | press under 400 ms | "Hold i 2 sekunder." | none |
| Hold 2 s | pointer or Space/Enter | session starts, strip pinned | none |
| Escape, scroll | any | gate stays | none |
| Reopen | leave and return | S7, new `sessionId` | none |

</intent-contract>

## Code Map

- `web/lib/progress/progress.ts` -- `fieldHelperUnlocked` already exists; reuse. `store.ts` `useProgress` null until read.
- `web/components/stump/{Stump,ProgressStump}.tsx` -- core already draws ochre and tick when `quiz.passed`; add `fieldHelper` status `open` ("Felthjelper åpen.") driven by `fieldHelperUnlocked`. Locked text strings in `tests/ui.test.tsx` must stay.
- `web/components/layout/{nav.ts,TopNav.tsx,QuizNavLink.tsx,AppShell.tsx}` -- add the Felthjelper item (padlock while locked, still a link), after Quiz.
- `web/features/course/ContentsList.tsx` -- `BarkRow` pattern for a last row "Kjernen: felthjelperen".
- `web/features/quiz/QuizResult.tsx` -- pass: add `ButtonLink` "Gå til Felthjelperen".
- `web/components/content/LockState.tsx`, `web/components/ui/{Button,LiveRegion}.tsx` -- reuse.
- `web/components/layout/DemoBadge.tsx`, `web/lib/api/index.ts` -- mode fetch cached per page load; move the cache to `lib/api/mode.ts` as `useRunMode()` and use it in both.
- `web/lib/content/{schemas,index}.ts`, `scripts/copy-content.mjs` -- add `loadSafetyGate()` (zod, strict) over `.content/safety/safety-gate.json`.
- `content/safety/safety-gate.json` -- new. `docs/prd.md` FR-10 wording is the source of the lines.
- `web/features/field-helper/` -- new: `FieldHelper` (lock vs session), `SafetyGate`, `HoldRing` (+ pure `holdProgress`), `SawOffStrip`, `FieldHelperLock`.
- `web/app/felthjelper/page.tsx` -- new static page. Existing tests: `tests/feature-boundaries.test.ts`, `conventions.test.ts`.

## Tasks & Acceptance

**Execution:**
- `content/safety/safety-gate.json`, `web/lib/content/*` -- gate content and loader -- FR-10.
- `web/lib/api/mode.ts`, `DemoBadge.tsx` -- shared `useRunMode` -- S6 meta line.
- `web/components/stump/*` -- core open state from progress -- UX-DR5.
- `web/components/layout/*`, `ContentsList.tsx`, `QuizResult.tsx` -- links to the Field Helper -- UX-DR5.
- `web/features/field-helper/*`, `web/app/felthjelper/page.tsx` -- lock, gate, hold-ring, strip, session reset -- FR-9, FR-10, AR15.
- `web/tests/*`, `web/e2e/field-helper.spec.ts` -- hold maths, lock states, no confirm on Escape, strip, reopen -- AC.
- `api/tests` -- content validator checks `safety-gate.json` has the FR-10 lines.

**Acceptance Criteria:**
- Given the Quiz is not passed, when I open `/felthjelper`, then S6 shows the padlock, what opens it and "Fortsett: ring N" (or the Quiz), and in demo a meta line about Demo Mode.
- Given the Quiz is passed, then the core is ochre with a tick, the nav, the last Contents row and S5 lead to the Field Helper, and S7 shows the headline, the lines, the Hold-ring and "Ikke nå · tilbake til kurset".
- Given S7, when I hold 2 s, then the session starts with the strip pinned; Escape, a short hold, a tap or scrolling never start it; reopening starts at S7.
- Given a keyboard or screen reader, then the gate reads in order, the ring is a button announcing "Hold inne", 50 % and completion.
- Given `npm run lint`, `format:check`, `npm test` in `web/` and ruff and pytest in `api/`, then all pass.

## Spec Change Log

## Review Triage Log

### 2026-12-15 — Review pass
- verdicts: 22 findings (Blind Hunter 12, Edge Case Hunter 10; one overlap counted per layer) — high 0, medium 2, low 3, false 2, maybe-false 0; the rest rejected as unlikely or out of intent
- findings:
  - `[medium]` `[patch]` `HoldRing.end()` threw away a full hold released at 2 s or later before the next frame ran (both layers) — `end()` now confirms when `releaseOutcome` is `confirm`.
  - `[medium]` `[patch]` "Halvveis." was announced only once, because the same text was set twice (both layers) — `begin()` clears the live region first.
  - `[low]` `[patch]` The ring used signal red on bark-light, but the AC says a sand track that fills ochre (found while reading the diff, not by a reviewer) — now `stroke-path-sand` and `stroke-ochre`.
  - `[false]` `[reject]` Quiz result lost an `onDone` side effect, and `ButtonLink` was not imported — `onDone` only clears memory and routes to /kurs; the file compiles (lint and build pass).
  - `[false]` `[reject]` Strip before the skip link breaks reading order — the spec asks for the strip first in reading order; the e2e test asserts it.
  - `[low]` `[reject]` Pointer/key mixing, hidden-tab elapsed time, missing pointer capture, synthetic click from assistive tech, no `aria-describedby` for the hint — rare, and each fix adds branches; the spec's keyboard path is Space/Enter held.
  - `[low]` `[reject]` Nav item only on desktop — by design (UX: no hamburger); phones use the Contents row and the Quiz result button.
  - `[low]` `[reject]` Duplicate FR-10 strings in JSON, zod, pytest and e2e; `HOLD_MS` and the hint text can drift; `SessionStarted` has inline copy — the zod schema stops the build on a reword, and 4.5 replaces the session body.
  - `[low]` `[reject]` Duplicate line keys, `useRunMode` never retries after a failed first call, core/caption derived from two props, StrictMode extra UUIDs, flaky timing margins in e2e — moved or unreachable today, no harm shown.

## Auto Run Result

Status: done

**Summary:** `/felthjelper` shows the lock state (S6) until the Quiz is passed, then the Safety Gate (S7) with a 2 s Hold-ring (pointer, or Space/Enter held), then the session with the saw-off strip pinned. A session keyed by `sessionId` owns the confirmed flag, so reopening starts at S7. The Stump core, top nav, last Contents row and the Quiz pass result lead to the page.

**Files changed:**
- `content/safety/safety-gate.json`, `web/lib/content/*` — gate content and strict loader.
- `web/lib/api/mode.ts`, `web/components/layout/DemoBadge.tsx` — shared `useRunMode`.
- `web/components/stump/*` — core open state from progress.
- `web/components/layout/*`, `web/features/course/ContentsList.tsx`, `web/features/quiz/QuizResult.tsx` — links to the Field Helper.
- `web/features/field-helper/*`, `web/app/felthjelper/page.tsx` — lock, gate, hold-ring, strip, session.
- `web/tests/*`, `web/e2e/*`, `api/tests/test_safety_text.py` — tests.

**Review:** Blind Hunter and Edge Case Hunter ran. Patches applied: 3 (2 medium, 1 low). Deferred: 0. Rejected: see the triage log. Errors found in the AI-generated code: a full 2 s hold released before the next frame was discarded; the "Halvveis." announcement fired once only; the ring colours did not match the acceptance criteria.

**Follow-up review recommended:** false.

**Verification:** `web/`: `npm run lint`, `format:check`, `npm test` (309 passed), `npx playwright test e2e/field-helper.spec.ts` (15 passed). `api/`: `uv run ruff check`, `ruff format --check`, `uv run pytest` (495 passed).

**Residual risks:** the strip is portaled into `<body>` as its first child (the Next/React tree owns `<body>`; works in the e2e run). Not checked on a real phone. After the gate the session body is a placeholder until 4.5.

## Design Notes

The page keeps the app header (skip link, nav, DEMO badge) around the gate: the gate fills the main area as a signal band, so it is blocking in function and keeps landmarks. A hidden route (Activity) keeps client state, so the session resets in a layout-effect cleanup. `holdProgress(elapsedMs)` is pure: `min(1, elapsed/2000)`. Tap under 400 ms shows the hint.

## Verification

**Commands:**
- `uv run ruff check && uv run ruff format --check && uv run pytest` (in `api/`) -- expected: all green
- `npm run lint && npm run format:check && npm test` (in `web/`) -- expected: all green
