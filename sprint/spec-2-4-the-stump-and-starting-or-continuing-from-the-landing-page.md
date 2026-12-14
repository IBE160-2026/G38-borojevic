---
title: 'Story 2.4: The Stump, and starting or continuing from the landing page'
type: 'feature'
created: '2026-12-14'
status: 'done'
baseline_revision: '446823d23e3ae0e9fa23b1aaf27beb9cb86625bb'
review_loop_iteration: 1
followup_review_recommended: false
context:
  - '{project-root}/sprint/epic-2-context.md'
  - '{project-root}/docs/ux/DESIGN.md'
  - '{project-root}/docs/ux/EXPERIENCE.md'
warnings: [oversized]
deferred:
  - '#50 Story 2.4: Test stubben og startsiden med skjermleser (needs-owner)'
  - summary: >-
      Only a human reading the `npm run build` route table confirms that `/`, `/kurs` and the step pages stay prerendered static.
    evidence: |-
      Playwright runs against `npm run dev` and Vitest renders views on their own, so a client component that picked up a request-time API would turn a route dynamic with every automated check still green. Earlier stories also check this by hand; an automated build-output check (for example over the prerender manifest) is tooling work beyond this story.
    location: >-
      web/next.config.ts, web/app/page.tsx, web/app/kurs/page.tsx, web/app/kurs/[stepId]/page.tsx
    severity: low
---

<intent-contract>

## Intent

**Problem:** Progress is stored (Story 2.3), but nothing shows how full the stump is, and the landing page has no way into the course: no "Start kurset" for a first visit and no greeting or "Fortsett" for a returning user (FR-3, UX-DR5, UX-DR28, UX-DR29, DR3).

**Approach:** Add a pure SVG `Stump` (full and mini) in `web/components/stump/` plus a client `ProgressStump` that feeds it from `lib/progress` selectors. Put it on `/` (with the first-visit / returning start block), on `/kurs` (beside the Contents list, with row → ring highlight) and as a mini in the step page header.

## Boundaries & Constraints

**Always:**
- Ring count = number of course steps from `loadCourse()`, never hard-coded. Ring 1 is innermost, next to the core; rings grow outward; the bark is outermost.
- Ring colours (DESIGN.md `stump`): done rings alternate meadow / meadow-deep / path-sand by ring index (ring 1 meadow, 2 meadow-deep, 3 path-sand, 4 meadow …); current ring ochre with a 2 px ink outline; open rings surface with a 1.5 px dashed bark-light outline. Bark: a dashed bark-light locked outline. Core: bark fill with a padlock.
- Ring states come only from selectors in `web/lib/progress/` (`ringStates`, `filledRingCount`, new). A ring is "done" exactly when `stepStatus` is "done", "current" when it is "current", else "open". So "N av M" counts only done rings in order, and unknown or out-of-order stored ids fill nothing.
- `Stump` is status only: no tabindex, no role button/link, no click/key handlers, no `<a>`; the SVG is `aria-hidden="true"`. Its text equivalent is one element, `"{filled} av {total} ringer er fylt."` followed by `"Quiz låst. Felthjelper låst."` (from the quiz / Field Helper props). Exactly one text equivalent per page.
- `Stump` props: `rings`, `quiz` (default `{ status: "locked" }`), `fieldHelper` (default `{ status: "locked" }`), `size` (`"full" | "mini"`), `caption` (`"visible" | "hidden"`), `highlightedRing` (0-based index or null), `pending`. `quiz` and `fieldHelper` are discriminated unions with only `"locked"` today, so Epic 3/4 widen the union and the drawing inside `Stump`/`ProgressStump` without changing pages.
- Landing returning copy is exact: h1 "Hei igjen." + "Ring N venter.", caption "N av M ringer er fylt", primary "Fortsett der du slapp: ring N", secondary "Se hele innholdet". No name anywhere. First visit: h1 "Lær å felle et tre, ring for ring.", primary "Start kurset" → the first step. One primary per screen.
- Storage notice: one shared text used on `/` and `/kurs`: "Fremgangen lagres bare i denne nettleseren. Åpner du Felleklar i en annen nettleser eller på en annen enhet, begynner du på nytt. Det samme skjer hvis du sletter nettleserdata, eller hvis en oppdatering av Felleklar må nullstille fremgangen." It is shown on every visit, so lost progress looks exactly like a first visit and still explains why.
- Pages stay static and work with `api` stopped. Tailwind theme tokens only (`fill-*`, `stroke-*` classes; no hex in TSX). Bokmål, no "!", no banned words (landing.spec `FORBIDDEN`).
- Layout: `/` phone = h1, stump, intro, actions (DOM order); desktop (`lg:`) = text column left, stump right. `/kurs` phone = stump above the list; desktop = stump left, list right. No sideways scroll at 360 px and 200 % text.

**Never:**
- No motion or transitions on the stump (Story 2.7). No bark segments, knots, open core or quiz/Field Helper rows (Epics 3/4). No README change (Story 2.7).
- No control that skips a step. The stump links nowhere.
- Do not change `content/`, `docs/kursplan.md`, `docs/kilder.md`, the api, or the stored value's shape/version. No new dependencies.
- Features import no other feature; `components/stump` imports no feature.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| First visit | no `felleklar:v1` | `/`: first-visit h1, all rings open, ring 1 current (ochre), caption "0 av M ringer er fylt", "Start kurset" → `/kurs/<first id>` | none |
| Returning, mid-course | rings 1..k done, k < M | `/`: "Hei igjen." / "Ring k+1 venter.", "k av M ringer er fylt", "Fortsett der du slapp: ring k+1" → `/kurs/<id k+1>`, secondary "Se hele innholdet" → `/kurs` | none |
| Returning, course complete | every step done | `/`: h1 "Hei igjen." / "Alle ringene er fylt.", caption "M av M ringer er fylt", primary "Se hele innholdet" → `/kurs`, no "Fortsett" and no "Start kurset" | none |
| Version reset / corrupt | `{version:0,…}`, `"{bad"`, wrong shape | exactly the first-visit view; the notice is on the page | read as empty (existing `parseProgress`) |
| Only unknown ids | ids of removed steps only | first-visit view (0 filled) | none |
| Out of order | step 3 stored, step 2 not | ring 2 current, ring 3 open; filled counts ring 1 only | none |
| Before storage is read | server HTML, first client render | `/`: first-visit h1 and intro, no action buttons, stump `pending` (all rings open, no current, no text equivalent, aria-hidden); `/kurs` and mini: stump `pending` | none |
| Hover / focus a row | `/kurs`, pointer over or focus on row n (done, current or locked) | ring n gets `data-highlighted` and a 3 px moss-deep outline drawn on top; leaving / blur clears it | none |
| Other tab writes | `storage` event | stump and landing block update (existing store subscription) | none |

</intent-contract>

## Code Map

- `web/lib/progress/progress.ts` -- `stepStatus`, `currentStepId`; add `RingState`, `ringStates(p, ids)`, `filledRingCount(p, ids)` here. `index.ts` re-exports.
- `web/lib/progress/store.ts:127` -- `useProgress()` returns `null` until storage is read; drive `pending` from it.
- `web/components/ui/IconBadge.tsx:93-110` -- the padlock path (shackle + ochre body); redraw it scaled inside the core with the same shapes and classes.
- `web/components/ui/Button.tsx:39` -- `ButtonLink` (primary/secondary) for the landing actions.
- `web/components/ui/Notice.tsx` -- wraps the storage text; existing copies at `web/app/page.tsx:116-121` and `web/app/kurs/page.tsx:23-28`.
- `web/app/page.tsx` -- static landing (Story 1.5): replace the top `max-w-reading` block (h1 + two `<p>`) with `<LandingStart steps>` passing the two paragraphs as `children`; keep "Slik virker det" and "Ærlig om grensene" unchanged; swap the notice for `StorageNotice`. Remove the "come in Epic 2" comment. `loadCourse()` is server-only (`node:fs`): pass plain `{ id }[]` to client components.
- `web/app/kurs/page.tsx` -- becomes `max-w-page` with h1 "Innhold" on top, then `CourseOverview` (stump + list), then `StorageNotice`.
- `web/features/course/ContentsList.tsx` -- `ContentsList` / `ContentsListView`; add an optional `onHighlight(index | null)` called from `onMouseEnter`/`onFocus` and `onMouseLeave`/`onBlur` on the row link or button. Null-state rows get none.
- `web/app/kurs/[stepId]/page.tsx:60-72` -- `backLink` slot holds BackLink + "n/N"; add the mini `ProgressStump` after "n/N".
- `web/components/layout/Header.tsx` -- `backLink` renders first in a wrapping flex row; the mini must not push the wordmark off a 360 px row.
- `web/tests/ui.test.tsx` -- `renderToStaticMarkup` pattern with fake courses (no jsdom); hooks give their server value (`null`).
- `web/e2e/landing.spec.ts:100-104,~289-330`, `web/e2e/shell.spec.ts:~205-215` -- notice regex, "no primary action in main until Start kurset" and Tab-order tests that must follow the new links and the new notice sentence.
- `web/e2e/progress.spec.ts:208`, `web/e2e/course.spec.ts` -- notice and `/kurs` tests; seed progress with `page.addInitScript` writing `felleklar:v1` (as `progress.spec.ts` does) or by finishing step 1.
- `web/tests/conventions.test.ts` -- token scans (no `text-sm`, no palette colours, only `lg:`); `web/tests/feature-boundaries.test.ts` -- no feature-to-feature imports.

## Tasks & Acceptance

**Execution:**
- `web/lib/progress/progress.ts`, `index.ts` -- add `RingState = "done" | "current" | "open"`, `ringStates`, `filledRingCount` -- AR7: every step state is a selector.
- `web/components/stump/Stump.tsx`, `index.ts` -- pure SVG component per Design Notes; `data-ring`, `data-state`, `data-highlighted` on each ring; `data-testid="stump"` on the wrapper.
- `web/components/stump/ProgressStump.tsx` -- client: `{ stepIds, size, caption, highlightedRing }` → `useProgress()` → `pending` while null, else `ringStates` + locked quiz / Field Helper → `Stump`.
- `web/components/content/StorageNotice.tsx`, `index.ts` -- `Notice` with the shared text.
- `web/features/course/LandingStart.tsx` -- client wrapper (`useProgress`) + exported `LandingStartView({ steps, progress, children })` for the four states (null / first / returning / complete) and the grid layout.
- `web/features/course/CourseOverview.tsx` -- client: holds `highlighted` state, renders `ProgressStump` (caption hidden) and `ContentsList` with `onHighlight`.
- `web/features/course/ContentsList.tsx` -- `onHighlight` prop.
- `web/app/page.tsx`, `web/app/kurs/page.tsx`, `web/app/kurs/[stepId]/page.tsx` -- wire the above.
- `web/tests/progress.test.ts` -- `ringStates` / `filledRingCount`: empty, partial, all done, out of order, unknown ids.
- `web/tests/ui.test.tsx` -- Stump with a fake 4-ring course: done colours alternate, current ochre + ink 2 px, open dashed, bark dashed, core padlock, text equivalent once, no tabindex/role/`<a>`/handlers, mini, highlight, pending (aria-hidden, no text). `LandingStartView`: each matrix row that is a view state (null, first, returning mid-course, complete), exact copy and hrefs. `ContentsListView` calls `onHighlight` (render with handlers present on rows).
- `web/e2e/stump.spec.ts` (new) + updates to `landing.spec.ts`, `shell.spec.ts`, `progress.spec.ts`, `course.spec.ts` -- Playwright for the ACs. Tests that need ring 2 use `test.skip(N < 2, "needs ring 2 (Story 2.5)")`. Also:
  - `/kurs` highlight after leaving: at DESKTOP hover row 1, click it, wait for the step h1, go back to `/kurs` with the header "‹ Innhold" link, then expect no `[data-highlighted="true"]` and no `[data-part="highlight"]` in the main stump (guards `CourseOverview`'s clear-on-hide effect).
  - Mini position: on the step page the mini stump comes after the "n/N" text in the header (DOM order and x position).
  - Landing reflow (`landing.spec.ts` "reflows at 360 px with 200 % text"): wait until the main stump is no longer `data-pending` and "Start kurset" is visible before measuring. Add the same check for the returning state seeded with step 1 done, skipped while `N < 2` ("Fortsett der du slapp: ring 2" must wrap, not scroll).
  - Before storage is read: fetch the raw server HTML of `/` with `page.request.get("/")` and assert it contains `data-pending="true"` and no "Start kurset", "Fortsett" or "ringer er fylt" text inside `<main>`.
- GitHub -- create `needs-owner` issue "Story 2.4: Test stubben og startsiden med skjermleser" (text equivalent read once, landing states, mini stump) and add it to `deferred`.

**Acceptance Criteria:**
- Given a fresh context, when I open `/`, then the h1 is "Lær å felle et tre, ring for ring.", the stump shows M rings with ring 1 current and the rest open, the caption reads "0 av M ringer er fylt", and the only primary action "Start kurset" opens step 1 with focus on its h1.
- Given progress with step 1 done, when I open `/`, then (N = 1) the h1 reads "Hei igjen. Alle ringene er fylt.", the caption "1 av 1 ringer er fylt", "Se hele innholdet" goes to `/kurs` and no "Start kurset" shows; (N ≥ 2, skipped today) the h1 reads "Hei igjen. Ring 2 venter.", the caption "1 av M ringer er fylt", "Fortsett der du slapp: ring 2" opens step 2 and "Se hele innholdet" opens `/kurs`. No text on the page is a name.
- Given stored `{"version":0,…}` or `"{bad"`, when I open `/`, then the page shows the first-visit state, and the notice contains "sletter nettleserdata" and "nullstille fremgangen".
- Given `/`, `/kurs` and a step page, when I press Tab through the page, then focus never lands inside the stump; the stump has no link, button or tabindex; its SVG is aria-hidden and the text "… ringer er fylt. Quiz låst. Felthjelper låst." occurs exactly once on the page.
- Given `/kurs`, when I open it at 390 px, then the stump's box is above the list's box; at 1280 px it is left of the list; hovering row 1 and focusing row 1 each set `data-highlighted` on ring 1 only, and leaving clears it.
- Given a fresh context, when I open a step page, then the header shows the mini stump with ring 1 current (fresh context) and no sideways scroll at 360 px.
- Given the finished change, when the full checks and `npm run build` run, then all pass and `/`, `/kurs` and `/kurs/step-verneutstyr` stay prerendered static.

## Spec Change Log

### 2026-12-14 — Review loop 1 (bad_spec)

- **Triggering findings:** (1) with the planned 13 rings the mini's centred 1 px ink outline covers the current ring's ochre fill completely (ring ≈ 0.84 px at 32 px); (2) the pending caption placeholder looked like one collapsible space, which would give its line zero height (later found false: it was already U+00A0; the amendment only makes it explicit and tested); (3) the landing grid used a literal `640px` that duplicates the `--container-reading` token; (4) test gaps: the `/kurs` highlight clear-on-hide effect, the mini's position after "n/N", the landing reflow test measuring before the actions render, and the pre-read server HTML of `/` were not verified.
- **Amended:** Design Notes (Geometry: grid width from `var(--container-reading)`; Mini: `paintOrder="stroke"` on the current ring plus a unit test; Text equivalent: non-breaking space in the pending placeholder) and Tasks & Acceptance (four extra Playwright checks under the e2e task).
- **Known-bad states avoided:** an ink-only current ring in the header mini once Story 2.6 lands; an invisible placeholder character nobody can see in review; a landing grid that drifts from the reading width; regressions in the clear-on-hide effect and the pending server HTML that no test would catch.
- **KEEP:** the previous derivation passed every check (lint, format, 227 Vitest, build with `/`, `/kurs`, `/kurs/step-verneutstyr` static, Playwright 94 passed / 9 skipped, api 228) and reviewers found the selectors, `Stump`, `ProgressStump(View)`, `StorageNotice`, `LandingStart(View)`, `CourseOverview`, `onHighlight`, page wiring and all existing tests sound. Start by re-applying it with `git apply /private/tmp/claude-501/s/956080575831/scratchpad/story-2-4-attempt-1.patch` from the repository root (it touches only `web/`), keep all of it, and change only what the amended Design Notes and Tasks require. Keep in particular: `ringStates`/`filledRingCount` built on `stepStatus`; ring draw order open → done → current → highlight; `vectorEffect="non-scaling-stroke"`; the mini's `viewBox="12 12 176 176"`; `ProgressStumpView` and `LandingStartView` as pure views; the four landing states and exact copy; `useLayoutEffect(() => () => setHighlighted(null), [])` in `CourseOverview`; the `getAnimations().finish()` reads in the Tab-order tests; the 20 s navigation timeout in `stump.spec.ts`. The needs-owner issue #50 ("Story 2.4: Test stubben og startsiden med skjermleser") already exists and is already in `deferred`: do not create it again.

## Review Triage Log

### 2026-12-14 — Review pass
- verdicts: 29 findings — high 0, medium 1, low 16, false 12, maybe-false 0
- findings:
  - `[low]` `[reject]` Blind: no way into the course in the server HTML or before storage is read — the intent's matrix row "Before storage is read" requires no action buttons in that state.
  - `[low]` `[reject]` Blind: returning users see the first-visit h1 first and the action row appears later (layout shift) — the same matrix row requires the first-visit h1 and no actions before storage is read.
  - `[low]` `[reject]` Blind: stored progress that fills no ring (new step 1 before finished steps) shows an unexplained first visit — the matrix rows "Only unknown ids" and "Out of order" define exactly this, and the notice names "en oppdatering av Felleklar må nullstille fremgangen".
  - `[low]` `[reject]` Blind: hover and focus share one highlight value, so leaving a hovered row clears a focused row's outline — real but only with mixed keyboard and mouse use; the fix needs separate hovered/focused state.
  - `[false]` `[reject]` Blind: highlight stuck after a tap on touch — the outline follows the tapped row, which keeps focus (Android) or the emulated hover (iOS) and shows its "Ta stegene i rekkefølge." note; the next tap clears it, matching the matrix's focus rule.
  - `[false]` `[reject]` Blind: no 360 px / 200 % check for `/` and `/kurs` — `web/e2e/landing.spec.ts:385` and `web/e2e/progress.spec.ts:396` check both pages.
  - `[low]` `[bad_spec]` Blind: literal `640px` in the landing grid duplicates `--container-reading` (`web/app/globals.css:82-87`) — amended Design Notes Geometry: take the width from `var(--container-reading)`.
  - `[low]` `[reject]` Blind: a course with zero steps renders an empty stump and no action — unreachable: `content/course/` has a step and the plan has 13.
  - `[low]` `[bad_spec]` Blind: the `CourseOverview` clear-on-hide effect is untested (grouped with the verification-gap finding below) — amended Tasks: an e2e check that the highlight is gone after hover → click → back to `/kurs`.
  - `[false]` `[reject]` Blind: the "no name" check is weak — every landing state's h1 is asserted by exact text in Playwright and Vitest, so a name in the greeting fails those tests.
  - `[low]` `[reject]` Blind: tests find the primary action by the `bg-moss` class — a colour change makes the count checks fail loudly; a stable hook would add public surface to `ButtonLink`.
  - `[low]` `[reject]` Blind: the course-file loader is copied into a third e2e spec — test-only duplication; the fix is a refactor across three specs.
  - `[false]` `[reject]` Blind: sprint status, session log and PR notes are missing — the workflow writes them after review (On Complete).
  - `[false]` `[reject]` Blind: the mini sets its size twice (`size-8` and `width`/`height`) — both say 32 px, and the attributes are a deliberate fallback for SVG sizing; no bad outcome.
  - `[false]` `[reject]` Edge: the pending caption placeholder `<p>` holds one collapsible space, so its line has zero height and the landing jumps once storage is read (`web/components/stump/Stump.tsx` pending branch) — corrected after the loop: the saved attempt-1 patch shows the character is U+00A0 (bytes `302 240`), not a collapsible space, so the line already had its height. I first graded this `medium` from the rendered diff, where a non-breaking space looks like a plain one. The Design Notes amendment stays only to make the character explicit (`" "`) and tested.
  - `[low]` `[reject]` Edge: focus on row A plus hover in and out of row B clears A's outline — same root cause as the Blind hover/focus finding, same reason.
  - `[false]` `[reject]` Edge: a touch tap leaves the ring outlined — same refutation as the Blind touch finding.
  - `[medium]` `[bad_spec]` Edge: with 13 rings the mini's current ring is ≈ 0.84 px wide, and the centred 1 px ink stroke on both edges covers the ochre fill (`docs/kursplan.md` plans 13 rings) — amended Design Notes Mini: `paintOrder="stroke"` on the current ring plus a unit test.
  - `[low]` `[bad_spec]` Verification gap: no test leaves `/kurs` with a highlight set, so deleting the clear-on-hide effect passes every test — amended Tasks (grouped with the Blind finding above).
  - `[low]` `[defer]` Verification gap: only a human reading the build output confirms that `/`, `/kurs` and the step page stay prerendered static — pre-existing manual practice since earlier stories; added to `deferred`.
  - `[low]` `[bad_spec]` Verification gap (other): the mini test's title says "after n/N" but nothing asserts the position — amended Tasks: assert DOM order and x position.
  - `[false]` `[reject]` Intent: the mini breaks the contract's literal 2 px / dashed / padlock rules — the contract names a `mini` size and the spec's Design Notes define its reduced drawing with the same fills; nothing a user reads is wrong.
  - `[low]` `[bad_spec]` Intent: the returning state is only checked on component views, and the landing reflow test can measure before the actions render — the ring-2 e2e tests are correctly skipped with one step, but the reflow test waits only for the h1; amended Tasks: wait for the stump and "Start kurset", and add a skipped N ≥ 2 returning reflow check.
  - `[low]` `[bad_spec]` Intent: the "Before storage is read" row is checked only on views, never on the server HTML — amended Tasks: fetch the raw HTML of `/` and assert the pending stump and no actions.
  - `[false]` `[reject]` Intent: `Stump` counts any "done" entry, not only in-order ones — `Stump` only receives `ringStates` output through `ProgressStumpView`, which guarantees in-order done rings (`web/tests/progress.test.ts`).
  - `[false]` `[reject]` Intent: one text equivalent and status-only are checked only in the first-visit state — confirms alignment on the page surface; the markup does not depend on the progress state.
  - `[low]` `[reject]` Intent: the locked-row highlight is checked only in Vitest, and hovering the note under a locked row does not highlight — the e2e test is correctly skipped with one step; the note is a short-lived message, and moving the handlers to `<li>` is not worth it.
  - `[false]` `[reject]` Intent: storage-event updates are not exercised on `/kurs` and the mini — the landing e2e asserts the caption, which is the stump's own text equivalent, and every stump uses the same `useProgress` subscription.
  - `[false]` `[reject]` Intent: static rendering and the untouched files are not observable in the diff — a confirmation, not a divergence; prerendering is covered by the deferred item above.

### 2026-12-14 — Review pass
- verdicts: 26 findings — high 0, medium 0, low 15, false 10, maybe-false 1
- findings:
  - `[low]` `[reject]` Blind: the 320 px stump width is a literal in `Stump.tsx`, `CourseOverview.tsx` and the landing grid column — it is the Design Notes' fixed stump size, not an existing theme token; adding one is more than a direct correction and nobody meets the drift in use.
  - `[low]` `[reject]` Blind: the Spec Change Log's KEEP points to a scratchpad patch path — the fix edits this build's spec.
  - `[low]` `[reject]` Blind: the triage log and change log disagree on the placeholder finding — the fix edits this build's spec (the change log already notes it was found false).
  - `[low]` `[reject]` Blind: nothing renders the stump at the planned 13 rings, and the mini's 0.84 px bands may blur — the one demonstrated defect (ink covering the current ring) is fixed and tested with `paint-order`; how 13 thin rings read is a visual judgement for when Story 2.6 adds them.
  - `[false]` `[reject]` Blind: the `/kurs` 360 px / 200 % test can measure before storage is read — `web/e2e/progress.spec.ts:402` waits for "du er her", which only renders from the same store snapshot that ends the stump's pending state.
  - `[low]` `[reject]` Blind: the status-only unit test does not walk into `CorePadlock` — `CorePadlock` has no handlers, role or tabindex; the e2e check covers the DOM; a developer-only gap with a non-trivial test change.
  - `[low]` `[reject]` Blind: counting "ringer er fylt" over `document.body.textContent` would also count inline scripts — speculative (the text is client-rendered) and the test would fail loudly, not pass wrongly.
  - `[low]` `[reject]` Blind: the stored-progress format is written by hand in several e2e specs — pre-existing pattern from Story 2.3; a format change makes those tests fail loudly.
  - `[low]` `[reject]` Blind: hover and focus share one highlight value — carried: same claim as the pass-1 row, code unchanged.
  - `[false]` `[reject]` Blind: the `/kurs` storage notice sits under both columns on desktop — no spec or UX rule places it in the list column; a notice under both columns is a valid layout.
  - `[low]` `[reject]` Blind: three components take step ids in three shapes, and pending is normalised twice — no caller diverges today; a refactor with no named breakage.
  - `[low]` `[reject]` Blind: a pending stump could still draw a highlight — unreachable: pending rows have no handlers and progress never returns to null; the guard would protect a state never shown.
  - `[false]` `[reject]` Blind: the padlock's strokes scale with the stump — the Design Notes ask for the padlock "scaled inside the core with the same shapes"; non-scaling stroke is specified for the rings and bark only.
  - `[low]` `[reject]` Blind: e2e assertions hard-code token colours as `rgb(...)` — a token change fails them loudly; the same pattern is already in earlier specs.
  - `[maybe-false]` `[reject]` Edge: if another tab's storage event swaps a focused locked row's `<button>` for a `<Link>`, no blur fires and the outline stays — whether Chromium and React deliver a blur for a removed focused element is unverified; if true it is low (rare cross-tab timing, cleared by the next hover or focus), so rejected.
  - `[low]` `[patch]` Verification gap: the "outline is gone after coming back" test passed without `CourseOverview`'s clear-on-hide effect (focus/blur and Chrome's mouseleave on hide cleared it) — patched: the test parks the mouse, highlights with a dispatched `mouseover`, and navigates with `el.click()` both ways; the implementer confirmed it fails with the effect deleted (expected 0, got 1) and passes with it restored.
  - `[false]` `[reject]` Intent: returning mid-course and out-of-order are only verified on views — carried: the page tests exist and are skipped while the course has one step.
  - `[low]` `[reject]` Intent: the locked-row highlight is only verified in Vitest — carried from pass 1.
  - `[low]` `[patch]` Intent: the "Before storage is read" raw-HTML check covered `/` only — patched: the same test now fetches `/kurs` (main stump `data-pending="true"`, no "ringer er fylt") and the first step page (header stump, same checks).
  - `[false]` `[reject]` Intent: storage-event updates are not exercised on `/kurs` and the mini — carried from pass 1.
  - `[false]` `[reject]` Intent: the mini's reduced drawing against the literal rules — carried from pass 1.
  - `[low]` `[defer]` Intent: static rendering is not automated — carried: already in `deferred`, not added again.
  - `[false]` `[reject]` Intent: one text equivalent and status-only are checked in the first-visit state only — carried from pass 1.
  - `[false]` `[reject]` Intent: the "no name" check is a heuristic — carried from pass 1 (exact h1 assertions are the guard).
  - `[false]` `[reject]` Intent: no `/kurs` reflow wait — same refutation as the Blind `/kurs` reflow row above.
  - `[false]` `[reject]` Intent: the notice wrapper and the grid token are additions — a confirmation, within the intent.

## Auto Run Result

**Summary.** Story 2.4 adds the Stump: a pure SVG in `web/components/stump/` in full and mini sizes, fed from new `lib/progress` selectors. It sits on `/` with the first-visit / returning / complete start block, on `/kurs` next to the Contents list with row-to-ring highlight, and as a mini in the step page header. The `/` and `/kurs` storage notice is now one shared text that names every reason progress can be gone. This was a resumed run. The first derivation went through one bad_spec loop, which re-applied it as KEEP and changed only: mini current-ring `paint-order`, grid width from `var(--container-reading)`, an explicit U+00A0 placeholder, and four extra e2e checks. Review pass 2 then patched two test gaps.

**Files changed:**
- `web/lib/progress/progress.ts`, `index.ts` — `RingState`, `ringStates`, `filledRingCount`.
- `web/components/stump/Stump.tsx`, `ProgressStump.tsx`, `index.ts` — the drawing, the progress-fed wrapper and its pure view.
- `web/components/content/StorageNotice.tsx`, `index.ts` — the shared storage notice.
- `web/features/course/LandingStart.tsx` — the landing's four states and grid.
- `web/features/course/CourseOverview.tsx` — `/kurs` stump plus list, highlight state.
- `web/features/course/ContentsList.tsx` — `onHighlight` on rows with a state.
- `web/app/page.tsx`, `web/app/kurs/page.tsx`, `web/app/kurs/[stepId]/page.tsx` — wiring.
- `web/tests/progress.test.ts`, `web/tests/ui.test.tsx` — selector, Stump, ProgressStumpView, StorageNotice, LandingStartView and onHighlight tests.
- `web/e2e/stump.spec.ts` (new), `landing.spec.ts`, `shell.spec.ts`, `progress.spec.ts`, `course.spec.ts` — page-level checks and updates for the new notice and the "Start kurset" Tab stop.

**Review findings:**
- Pass 1: 29 findings. The bad_spec loop amended 7 groups. One finding (the zero-height placeholder) was later found false and recorded as such. One item was deferred (prerender check not automated), and the rest were rejected with the reasons in the triage log.
- Pass 2: 26 findings. 2 patches were applied, both low (the clear-on-hide test and raw-HTML coverage of `/kurs` and the step page). Nothing new was deferred, and the rest were rejected or carried with reasons logged above.
- Patched counts by verdict this pass: high 0, medium 0, low 2.

**Errors found in the AI-generated code:**
- The first derivation drew the mini's current ring with a centred 1 px ink stroke. With 13 planned rings, that hides the ochre.
- It hard-coded `640px` instead of the reading-width token.
- Its "back to /kurs" test could not fail, because blur and Chrome's mouseleave-on-hide cleared the highlight anyway.
- During re-derivation, the implementer's first grid edit glued two class names together. Playwright caught it, and the unit test now compares whole class names.
- The implementer noted that the comment above `CourseOverview`'s effect ("a click away fires no mouseleave") is slightly inaccurate for Chrome. The effect is still needed for the focus-less cases (Safari, touch).

**Follow-up review recommendation:** `false`. Two low patches this pass, none medium or high.

**Verification:**
- `web`: `npm run lint` passes, `npm run format:check` passes, and `npm test` passes 227 of 227.
- `npm run build`: `/`, `/kurs` and `/kurs/step-verneutstyr` are static (○).
- `npx playwright test`: 96 passed, 10 skipped. The skipped tests need ring 2 or 3 until Story 2.5.
- `api`: `ruff check` passes, `ruff format --check` passes, and pytest passes 228.

**Residual risks:**
- The returning mid-course and out-of-order states are verified only on views until Story 2.5 adds ring 2.
- Static prerendering is still checked by hand (deferred).
- How 13 thin rings read in the 32 px mini is a visual check for Story 2.6.
- The screen-reader check is owner-only (#50).
- Hover and focus share one highlight value (rejected as low).

## Design Notes

**Geometry (full, `viewBox="0 0 200 200"`, centre 100):** core radius 22; rings fill radii 24…84 evenly (`w = 60 / M`), ring i (0-based) between `24 + i·w` and `24 + (i+1)·w`; the bark is one dashed bark-light circle at r 92, stroke 1.5, no fill. Draw each ring as an annulus path (`fill-rule="evenodd"`, two arcs) so its outline sits on both edges; draw open rings first, then done, then current, then the highlight, so the ink outline is on top. Use `vectorEffect="non-scaling-stroke"` for the full size so 2 px / 1.5 px stay true at any width. Full size: `w-full max-w-[320px] aspect-square` (landing), same on `/kurs`. The landing's desktop grid takes its text-column width from the theme (`var(--container-reading)`, the token behind `max-w-reading`), never a literal `640px`, so a change to the reading width reaches the landing too.

**Mini:** 32 px square, same rings and colours, fills only, a 1 px ink outline on the current ring and around the outer edge, no dashes, no padlock (core bark). Caption always hidden (sr-only text equivalent). The mini's current ring draws its ink outline under its fill (`paintOrder="stroke"`), so the ink shows only outside the ring's edges and the ochre fill stays visible: with the planned 13 rings a ring is about 0.84 px wide at 32 px, and a centred 1 px stroke on both edges would cover the ochre completely. A unit test asserts `paint-order="stroke"` on the mini's current ring.

**Text equivalent:** `caption="visible"` renders `<p>` with a visible `<span>{filled} av {total} ringer er fylt</span>` and `<span className="sr-only">. Quiz låst. Felthjelper låst.</span>`; `caption="hidden"` renders the whole sentence `sr-only`. Pending renders nothing but keeps the caption line's height: the placeholder `<p aria-hidden="true">` holds a non-breaking space (`" "`), because a line holding only a collapsible space has zero height and the page would jump once storage is read.

**Landing complete state** is not in the story text: with every ring done there is no "Ring N" to wait for. This spec chooses the minimal honest view (h1 "Hei igjen." / "Alle ringene er fylt.", "Se hele innholdet" as the one primary) and leaves the Quiz entry to Story 3.2. With today's one course file this is the returning state Playwright can reach.

**Notice:** the story says lost progress "looks like a first visit, and the storage notice explains why". A first visit and cleared data cannot be told apart, so the notice is static and names every cause (other browser/device, cleared data, a reset by an update; the mock's returning screen already says "Slettet du nettleserdata, starter du på nytt.").

## Verification

**Commands:**
- `cd web && npm run lint && npm run format:check && npm test` -- expected: all pass
- `cd web && npm run build && npx playwright test` -- expected: all pass; `/`, `/kurs`, `/kurs/step-verneutstyr` prerendered; the N ≥ 2 tests reported as skipped
- `cd api && uv run ruff check && uv run ruff format --check && uv run pytest` -- expected: all pass (unchanged)
