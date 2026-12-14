---
title: 'Story 2.3: Finish steps in order and reread them'
type: 'feature'
created: '2026-12-14'
status: 'done'
baseline_revision: '6ca881916184b23e75babd08b12c34e1643ebbc3'
review_loop_iteration: 0
followup_review_recommended: false
context:
  - '{project-root}/sprint/epic-2-context.md'
  - '{project-root}/docs/ux/EXPERIENCE.md'
warnings: [oversized]
deferred:
  - '#48 Story 2.3: Test innholdslisten og låst steg med skjermleser (needs-owner)'
  - summary: >-
      TopNav links never mark the current page with aria-current="page", so on /kurs or /kilder the menu does not say where you are.
    evidence: |-
      Pre-existing in TopNav since Story 1.3 (Kilder and Om innholdet lack it too); this story only adds the Kurs item. Found by the Blind Hunter layer in the Story 2.3 review.
    location: >-
      web/components/layout/TopNav.tsx:14
    severity: low
---

<intent-contract>

## Intent

**Problem:** A Course Step can be read, but nothing records that it is done. There is no progress store, no "Ferdig, neste ring", no reread mode, no lock on later steps, and `/kurs` is a plain list of links (FR-3, AR7, UX-DR6, UX-DR7, UX-DR15).

**Approach:** Add `web/lib/progress/` as the only owner of browser storage (key `felleklar:v1`) with pure selectors for step state and unlocks. The static step page wraps the step in a client gate that shows the step, a reread view or a LockState, and ends with a client "Ferdig" action. `/kurs` becomes the Contents list with done / current / locked rows, and the TopNav gains "Kurs".

## Boundaries & Constraints

**Always:**
- Only files under `web/lib/progress/` touch `localStorage`, `sessionStorage` or `indexedDB`. A Vitest source scan enforces it.
- Stored value: `{ version: 1, completedStepIds: string[], quizPassedAt: string | null, lastAttemptQuestionIds: string[] }`, keyed by step id, never ring number. Missing key, corrupt JSON, a wrong shape or `version !== 1` read as the empty value. This story writes only `completedStepIds`; the other fields are kept as read.
- Every unlock or step state is a selector in `web/lib/progress/` (Design Notes). Pages and features never compute it themselves.
- A step is open only when every earlier step (by `order`) is done. Exactly one step is "current" (the first not done) until the course is complete.
- Rereading never writes storage. Completing an already done step changes nothing.
- Ring count and step ids come from `loadCourse()` at build time, never hard-coded. Pages stay static and work with `api` stopped.
- Copy is exact: "Ferdig, neste ring", "Ferdig" (last step), "Ferdig, tilbake til Innhold", "Du leser igjen. Fremgangen din endres ikke.", "Ta stegene i rekkefølge.", "Fortsett: ring N", "Les igjen", "du er her", state words "ferdig" / "du er her" / "låst". Bokmål, no "!".
- State is never color alone: tick and padlock are `IconBadge` with a text name; "du er her" and "Les igjen" are visible words. Locked is a dashed outline plus padlock, never greyed. Targets ≥ 48 px, visible focus, one h1 per page.
- Tailwind classes from theme tokens only. The handwriting font (`font-hand text-hand`) is used only for "du er her".
- Feature folders import no other feature. `LockState` lives in `web/components/content/`.

**Never:**
- No control anywhere that skips a step, opens a later step, or marks a step done without opening it (UX-DR35). No auto-advance, streaks, points or confetti.
- No Stump or mini stump, no landing "Start kurset"/returning state, no storage-reset notice logic (Story 2.4). No quiz or Field Helper rows, no "Quiz" nav item (Epic 3). No motion (Story 2.7). No new course content.
- Do not change `content/`, `docs/kursplan.md`, `docs/kilder.md` or the api.
- No new dependencies.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Fresh browser | no `felleklar:v1` | step 1 current, later steps locked, nothing stored until "Ferdig" | none |
| Complete current step | current step, tap "Ferdig, neste ring" | id appended to `completedStepIds`; next step opens with focus on its h1 | none |
| Complete last step | last step current | button reads "Ferdig"; stored; navigates to `/kurs` | none |
| Reread | open a done step | "Ferdig, tilbake til Innhold" + meta line; tap → `/kurs`; storage byte-identical | none |
| Locked URL | open step k while an earlier step is not done | no body, illustration, key values or sources; h1 = step title; LockState "Ta stegene i rekkefølge." + link "Fortsett: ring M" to the current step | none |
| Locked row | tap a locked row on `/kurs` | URL unchanged; "Ta stegene i rekkefølge." appears under that row and is announced | none |
| New step added | stored ids cover old steps only | the new step is current; `quizUnlocked` is false again | none |
| Done step after an undone one | `completedStepIds` has step 3 but not step 2 | step 2 current, step 3 locked (order wins) | none |
| Unknown stored ids | ids of removed steps | ignored by selectors, kept in storage | none |
| Corrupt or old data | `"{bad"`, `{version: 0,…}`, wrong field types | read as empty: fresh-browser view | reset to empty |
| Storage unavailable | `getItem`/`setItem` throw | progress kept in memory for the session; "Ferdig" still opens the next step | caught, no crash |
| Before storage is read | server render and the first client render | step page: nothing in place of the step; `/kurs`: rows without state, not interactive | none |
| Other tab writes | `storage` event for the key | views update | none |

</intent-contract>

## Code Map

- `web/lib/content/index.ts` -- `loadCourse()` (sorted by `order`), `CourseStep` type (`id`, `order`, `title`, …). Server-only (`node:fs`): never import it from a client component; pass plain props.
- `web/app/kurs/[stepId]/page.tsx` -- static step page: `generateStaticParams`, `notFound()`, header "n/N". Wrap the step in the gate and pass `stepIds` (in order) + `index`.
- `web/app/kurs/page.tsx` -- today a plain `<ol>` of links; becomes the Contents list (h1 "Innhold" stays).
- `web/features/course/CourseStep.tsx` -- server component (react-markdown). Add a `children` slot rendered last inside the `<article>`, after the sources, for the finish action. Remove the "come in Story 2.3" comment.
- `web/features/course/StepHeading.tsx` -- client h1 that focuses on mount; reuse it as the h1 of the locked view too.
- `web/components/ui/Button.tsx` -- `buttonClass` is private; add an exported `ButtonLink` (next/link, same variants) for "Fortsett: ring N". Export it from `components/ui/index.ts`.
- `web/components/ui/IconBadge.tsx` -- `kind="tick"`/`"lock"` with `label`; use labels "ferdig" and "låst" in rows, "Låst" in LockState.
- `web/components/ui/Notice.tsx` -- storage notice; copy the text from `web/app/page.tsx:118`.
- `web/components/layout/nav.ts` -- `baseNavItems`; prepend `{ href: "/kurs", label: "Kurs" }`.
- `web/components/ui/LiveRegion.tsx` -- mounted-then-filled pattern for announcements.
- `web/tests/ui.test.tsx` -- `renderToStaticMarkup` pattern (no jsdom; hooks use their initial/server values).
- `web/tests/conventions.test.ts`, `web/tests/source-files.ts` -- source-scan pattern for the storage rule.
- `web/e2e/course.spec.ts` -- `openPage`, N from `content/course/` via `fs`; tests at l.173 (plain `/kurs` list) and l.223 (Tab order, `hrefs.slice(-n)`) must follow the new rows and the new button.
- `web/e2e/shell.spec.ts:134,185-190`, `web/e2e/landing.spec.ts:~322` -- TopNav link list and header Tab order gain "Kurs" first.
- `node_modules/next/dist/docs/` -- Next 16.5 with `cacheComponents`: read the client-component and `useRouter` (`next/navigation`) guides before writing client code.

## Tasks & Acceptance

**Execution:**
- `web/lib/progress/progress.ts` -- types, `STORAGE_KEY`, `PROGRESS_VERSION`, `emptyProgress`, `parseProgress` (zod, never throws), `withStepCompleted`, selectors `stepStatus`, `currentStepId`, `quizUnlocked`, `fieldHelperUnlocked` -- AR7.
- `web/lib/progress/store.ts` -- `createProgressStore(storage)` (snapshot cached by raw string, `subscribe` incl. `storage` events, `completeStep`, memory fallback), the default browser instance, and `useProgress()` via `useSyncExternalStore` (server snapshot `null`). `index.ts` re-exports.
- `web/components/content/LockState.tsx` (+ `index.ts`) -- dashed bark-light outline, padlock, message, `ButtonLink` action -- UX-DR15.
- `web/components/ui/Button.tsx`, `index.ts` -- `ButtonLink`.
- `web/features/course/StepGate.tsx` -- client: null → nothing; locked → `StepHeading` + LockState; open → children.
- `web/features/course/StepFinish.tsx` -- client: current → "Ferdig, neste ring" / "Ferdig" (`completeStep`, then `router.push`); done → meta line + "Ferdig, tilbake til Innhold" (`router.push("/kurs")`, no write).
- `web/features/course/ContentsList.tsx` -- client Contents rows (Design Notes), locked rows are buttons with a per-row live note.
- `web/features/course/CourseStep.tsx`, `web/app/kurs/[stepId]/page.tsx`, `web/app/kurs/page.tsx` -- wire the above; `/kurs` adds the storage Notice under the list.
- `web/components/layout/nav.ts` -- "Kurs" first -- UX-DR6 AC.
- `web/tests/progress.test.ts` -- Vitest for every matrix row that is store logic: complete; reread unchanged (no `setItem`); new step relocks `quizUnlocked`; version mismatch and corrupt JSON reset; order wins; unknown ids; throwing storage; `fieldHelperUnlocked`.
- `web/tests/ui.test.tsx` -- render each view state with a fake 3-step course: rows done/current/locked/null, LockState, StepFinish current/last/reread, StepGate locked/open/null.
- `web/tests/conventions.test.ts` -- storage APIs only under `lib/progress/`.
- `web/e2e/progress.spec.ts` (new) + updates to `course.spec.ts`, `shell.spec.ts`, `landing.spec.ts` -- Playwright for the ACs below. Tests that need a second step use `test.skip(N < 2, "needs ring 2 (Story 2.5)")`.
- GitHub -- create `needs-owner` issue "Story 2.3: Test innholdslisten og låst steg med skjermleser" and add it to `deferred`.

**Acceptance Criteria:**
- Given a fresh context with api down, when I open `/kurs` and work through every step with its primary button, then each step opens the next with focus on its h1, the last reads "Ferdig" and returns to `/kurs`, and storage holds every step id in order with `version` 1.
- Given a done step, when I open it and tap its button, then it shows the reread button and meta line, and returning to `/kurs` leaves the stored string unchanged.
- Given progress, when I reload and when I open a new page in the same context, then the done rows are kept; a new context shows step 1 as "du er her" and no ticks.
- Given progress with step 1 done (or, for N = 1, a fresh context), when I open `/kurs`, then rows are in `order` inside an `<ol>`; done rows are links with a tick named "ferdig" and "Les igjen"; the current row is a link with the bookmark and handwritten "du er her"; later rows are buttons with a padlock named "låst"; each row's accessible name contains "Ring N", the title and its state word; no `a[href]` on the page points to a locked step.
- Given N ≥ 2 and a fresh context, when I open step 2's URL, then the LockState and "Fortsett: ring 1" (to step 1) show and no illustration or source link renders; tapping row 2 on `/kurs` keeps the URL and shows "Ta stegene i rekkefølge.".
- Given desktop, when I open `/kurs` or a step and press Tab, then the TopNav reads Kurs, Kilder, Om innholdet; Tab reaches every row and the finish button with a visible focus outline; `/kurs` has no sideways scroll at 360 px and 200 % text.
- Given the finished change, when the full checks and `npm run build` run, then all pass and `/kurs` and `/kurs/step-verneutstyr` are prerendered.

## Spec Change Log

## Review Triage Log

### 2026-12-14 — Review pass
- verdicts: 25 findings — high 0, medium 4, low 16, false 5, maybe-false 0
- review diff: all changes since baseline except the spec itself (the spec goes to the edge-case layer alone as claims file).
- findings:
  - **Blind Hunter**
  - `[medium]` `[patch]` Double-clicking "Ferdig, neste ring" can land on /kurs: `completeStep` notifies synchronously, so StepFinish re-renders as "done" (reread line + "Ferdig, tilbake til Innhold") before `router.push` lands; focus drops to body — fixed: a `leaving` flag (state + ref) keeps the current-step button and ignores further clicks until the route changes; Playwright double-click test (runs at N ≥ 2) (group "finish race").
  - `[low]` `[reject]` Step page and /kurs show nothing usable before JS runs — the "before storage is read" state is a matrix row of the spec: showing the step or links before progress is known would show a locked step or a skip link for a moment. The fix edits the spec. The app needs JS for progress anyway.
  - `[low]` `[patch]` Tapping the same locked row twice is not announced again (same `noteFor`, no DOM change) — fixed: a tap counter keys the note's text node inside the mounted live `<p>` (group "repeat tap").
  - `[low]` `[reject]` No "course complete" message or focus target after the last "Ferdig" — the intent gives the course-complete screen (S3) to Story 3.2, which changes this target to `/quiz`; Next's route announcer reads the new page title.
  - `[low]` `[defer]` TopNav has no `aria-current="page"` — pre-existing in TopNav (Kilder lacks it too), not caused by this story. Deferred.
  - `[low]` `[patch]` One failed `getItem` sets `memory = null` for good and hides progress already read this session — fixed: fall back to the last raw value read (`cachedRaw ?? null`); Vitest case (group "read fallback"). The write-failure half is the Edge Case Hunter row below (rejected).
  - `[false]` `[reject]` `z.object` strips unknown keys on rewrite — AR7 says a schema change bumps `version`, so a new field always comes with a new version; no field exists today that could be lost.
  - `[low]` `[reject]` Another tab clearing or finishing progress swaps the step being read — needs both tabs open on the course and the other one clearing storage; freezing a snapshot per page is a new design rule, more than a direct fix.
  - `[low]` `[patch]` Wrapper wiring (tap → note, note reset) untested where tests run — same root cause as the Verification Gap row; fixed there (group "note wiring").
  - `[false]` `[reject]` Spec, sprint status and session log missing from the diff — the spec is excluded by design (claims file); sprint status and the log are committed at On Complete.
  - `[low]` `[reject]` "låst" vs "Låst", "Ring N" vs "ring N", case-sensitive `/ferdig/` in an e2e locator — the copy follows the story text exactly ("Ring N" in rows, "Fortsett: ring N"); "Låst" is a standalone label, "låst" sits inside a row name; no title contains "ferdig". No user harm.
  - `[false]` `[reject]` `quizUnlocked` / `fieldHelperUnlocked` unused — the story's AC asks the store to expose both selectors now.
  - **Edge Case Hunter**
  - `[medium]` `[patch]` Double-click hits the reread button — fixed (group "finish race").
  - `[medium]` `[patch]` Reread line flashes in and focus drops — fixed (group "finish race").
  - `[low]` `[patch]` Repeat tap on a locked row is silent — fixed (group "repeat tap").
  - `[low]` `[patch]` `getItem` throwing mid-session resets the course to ring 1 — fixed (group "read fallback").
  - `[low]` `[reject]` After one `setItem` failure the tab stays in memory mode — storage is full or blocked at that point, and progress stays correct in memory for the session; retrying writes adds a branch for a rare case.
  - `[low]` `[reject]` Removed server-rendered links on /kurs — rows as links before progress is known would show links to locked steps (a skip path); the null state is a spec matrix row.
  - **Verification Gap**
  - `[low]` `[patch]` Locked-row tap and the note reset after leaving /kurs are never exercised by a running test; removing `onLockedTap` or the `useLayoutEffect` cleanup would pass every test — fixed: the "tapping a locked row" e2e test now opens ring 1, goes back and checks the note is empty (runs at N ≥ 2; at N = 1 no locked row exists) (group "note wiring").
  - `[medium]` `[patch]` Other: double-click race in StepFinish — fixed (group "finish race").
  - **Intent Alignment**
  - `[low]` `[reject]` "Next step opens" is never navigated in a browser at N = 1 — `finishHref` is unit-tested and the e2e loop runs every step once ring 2 exists; the implementer also ran the full e2e suite with two throwaway course files (25 progress/course tests passed). Residual risk until Story 2.5.
  - `[low]` `[reject]` A locked step's content is still in the RSC payload (R1(a) vs R1(b)) — the course text is public by design (static pages, `/kilder`); FR-3 asks for mandatory order in the interface, and no control opens a locked step.
  - `[low]` `[reject]` Story 2.2's step HTML is no longer readable without JS — same as the Blind Hunter "before JS" row.
  - `[false]` `[reject]` The step page header is not checked for skip controls — the header holds only "‹ Innhold" (to /kurs) and "n/N" (`app/kurs/[stepId]/page.tsx`); nothing in it points to another step.
  - `[false]` `[reject]` The Vitest reread check uses a path the reread button never takes — the real path is covered by the running e2e test "rereading a done step changes nothing in storage" (byte-identical string).

## Design Notes

**Selectors** (`ids` = course step ids in `order`):
```ts
stepStatus(p, ids, id): "done" | "current" | "locked"
  // locked if any earlier id is not completed; else done if completed; else current
currentStepId(p, ids): string | null   // first id not completed
quizUnlocked(p, ids) = ids.every((id) => p.completedStepIds.includes(id))
fieldHelperUnlocked(p) = p.quizPassedAt !== null
```

**Hydration:** `useProgress()` returns `null` until storage is read, so the static HTML never shows a wrong state. Split each client component into a thin wrapper (hook, router) and a view that takes `progress` (or the derived status) as a prop, so Vitest renders every state. Today N = 1, so the Playwright tests that need ring 2 are skipped: every matrix row must also be covered by a Vitest test that runs now. For the locked row, give the view the tapped row as a prop (`noteFor: string | null`) and test that the row is a `<button type="button">` with no `href`, that `aria-describedby` points to its mounted live `<p>`, and that the note text is there when `noteFor` is its id.

**Contents row:** `[gutter: tick | bookmark ribbon (aria-hidden) | padlock] [serif number, aria-hidden] [title] [1 px dotted bark-light leader, aria-hidden, may shrink to 0] [Ring N] [state: "Les igjen" meta moss-deep | "du er her" font-hand]`. The row wraps at 200 % text. Locked row: `<button type="button">` with `aria-describedby` to its own always-mounted `<p aria-live="polite">`, filled with "Ta stegene i rekkefølge." on tap.

**Locked step page:** same `<article>` frame, `StepHeading` with the title, then `<LockState message="Ta stegene i rekkefølge." action={{ href: "/kurs/<current id>", label: "Fortsett: ring M" }} />`.

## Verification

**Commands:**
- `cd web && npm run lint && npm run format:check && npm test` -- expected: all pass
- `cd web && npm run build && npx playwright test` -- expected: all pass; `/kurs` and `/kurs/step-verneutstyr` listed as prerendered; the N ≥ 2 tests are reported as skipped
- `cd api && uv run ruff check && uv run ruff format --check && uv run pytest` -- expected: all pass (unchanged)

## Auto Run Result

Status: done

**Summary:** Course progress is kept in this browser. `web/lib/progress/` is the only code that touches browser storage (key `felleklar:v1`, zod-parsed, never throws, with an in-memory fallback) and holds every step-state and unlock selector (`stepStatus`, `currentStepId`, `quizUnlocked`, `fieldHelperUnlocked`). The step page shows the step only when every earlier step is done; otherwise it shows the title and a `LockState` with "Ta stegene i rekkefølge." and "Fortsett: ring M". The step ends with "Ferdig, neste ring" ("Ferdig" on the last step, back to `/kurs`), or in reread mode with "Du leser igjen. Fremgangen din endres ikke." and "Ferdig, tilbake til Innhold", which writes nothing. `/kurs` is the Contents list with done (tick, "Les igjen"), current (bookmark, handwritten "du er her") and locked rows (padlock button with a live note), plus the storage notice. The TopNav starts with "Kurs".

**Files changed:**
- `web/lib/progress/{progress,store,index}.ts` — the stored value, parser, selectors, `createProgressStore`, `progressStore`, `useProgress`.
- `web/components/content/LockState.tsx`, `index.ts` — shared lock state (dashed bark-light outline, padlock, sentence, button link).
- `web/components/ui/Button.tsx`, `index.ts` — `ButtonLink`.
- `web/features/course/StepGate.tsx` — open step, locked view, or nothing before storage is read.
- `web/features/course/StepFinish.tsx` — the finish action, reread mode, `finishHref`, and the double-click guard.
- `web/features/course/ContentsList.tsx` — the Contents rows.
- `web/features/course/frame.ts`, `CourseStep.tsx` — shared article frame; `children` slot after the sources.
- `web/app/kurs/page.tsx`, `web/app/kurs/[stepId]/page.tsx` — wiring and the storage notice.
- `web/components/layout/nav.ts` — "Kurs" first.
- `web/tests/progress.test.ts`, `ui.test.tsx`, `conventions.test.ts` — store and selector tests, every view state with a fake 3-step course, the storage-owner scan.
- `web/e2e/progress.spec.ts` (new), `course.spec.ts`, `shell.spec.ts`, `landing.spec.ts` — Playwright for the ACs; "Kurs" in the nav and Tab order.

**Review findings:** 25 findings from 4 layers (blind hunter 12, edge case hunter 6, verification gap 2, intent alignment 5): high 0, medium 4, low 16, false 5.
- Patched (4 entries, sent to the implementation subagent): the finish race (medium: double-click lands on /kurs, reread line flashes, focus drops; `leaving` flag + Playwright double-click test); repeat tap on a locked row not announced (low; tap counter keys the note text); `getItem` failing mid-session hid progress (low; falls back to the last raw value, Vitest case); locked-row tap and note reset not verified (low; e2e test extended).
- Deferred: TopNav has no `aria-current="page"` (pre-existing, low). Owner-only: screen reader test (#48).
- Rejected: no content before JS (the spec's "before storage is read" row; showing it would flash a locked step or a skip link); no course-complete message (Story 3.2 owns S3); `z.object` strips unknown keys (AR7 bumps the version on any schema change); another tab changing the step mid-read (rare, needs a new design rule); missing spec/log in the diff (by design / On Complete); copy casing and an e2e regex (copy follows the story text); unused selectors (the AC asks for them); staying in memory mode after a failed write (rare, retry adds a branch); links in the null state (would be a skip path); next-step navigation not run in a browser at N = 1 (unit-tested; e2e runs from ring 2; the implementer ran it with throwaway steps); locked content in the RSC payload (course text is public; FR-3 is about the interface); the step header and the Vitest reread path (both disproved).

**Follow-up review recommended:** false — patched entries: high 0, medium 1, low 3.

**Verification:**
- `cd web && npm run lint && npm run format:check && npm test` — all pass, 190 tests.
- `npm run build` — passes; `/kurs` and `/kurs/step-verneutstyr` are ○ (prerendered static).
- `npx playwright test` — 77 passed, 6 skipped: 4 need ring 2 or 3 (locked step URL, locked-row tap, double click, order wins) and 2 are the opt-in screenshot tests.
- `cd api && uv run ruff check && uv run ruff format --check && uv run pytest` — all pass, 228 passed (api unchanged).
- The implementer also ran `e2e/progress.spec.ts` twice with two throwaway course files (deleted afterwards): all multi-step tests passed; one run of the first test timed out once on a 5 s URL check while the dev server recompiled, then passed 3/3 with `--repeat-each=3`.

**Residual risks:**
- With one course file, the next-step navigation, the locked step URL, the locked-row tap and "order wins" run in a browser only once Story 2.5 adds ring 2; until then they are covered by Vitest on a fake course.
- The step page and the Contents states need JavaScript: the static HTML shows no step content until progress is read.
- Owner-only: screen reader test of the Contents list and the locked step (#48).
