---
title: 'Story 1.5: Landing page: what Felleklar is and what it is not'
type: 'feature'
created: '2026-12-14'
status: 'done'
baseline_revision: '5edda820a3dcda2f1e435a0b413669d2fb4be2a9'
review_loop_iteration: 0
followup_review_recommended: false
context:
  - '{project-root}/sprint/epic-1-context.md'
  - '{project-root}/docs/ux/EXPERIENCE.md'
warnings: [oversized]
deferred:
  - summary: >-
      The landing page has not been tested with a real screen reader.
    evidence: |-
      Owner-only. Playwright checks the heading order, landmarks, list roles, Tab order and 200 % reflow. Issue #41 (needs-owner) and Story 6.1.
    location: >-
      web/app/page.tsx
    severity: low
---

<intent-contract>

## Intent

**Problem:** `/` is a placeholder ("Appen er under bygging"), so a first-time visitor cannot see what Felleklar does, how it works or what it will never do (FR-3 storage notice, FR-16 DEMO badge on S0, UX-DR28, UX-DR34, DR3). The README does not yet show the folder structure or a screenshot (DR4), which closes Epic 1.

**Approach:** Replace `web/app/page.tsx` with the static first-visit landing (S0 without the Stump and "Start kurset", which are Epic 2): headline, intro, how it works in three numbered parts, honest limits and the storage Notice, inside the existing AppShell. Cover it with a Playwright spec at the outer surface (rendered page, phone and desktop, api down, voice rules, keyboard, reflow), update the shell/start specs that pinned the old h1, take a screenshot with an opt-in Playwright spec, and update the README.

## Boundaries & Constraints

**Always:**
- Copy is Norwegian bokmål, plain "du", short full sentences, no "!", no "Dessverre"/"Oops". The rendered page text matches none of the Story 1.4 forbidden patterns (`api/tests/test_content.py` `FORBIDDEN`: `sertifikat*`, `godkjen*`, `klar/klare/klart`, `klarert`, `trygg/trygge/trygt`) and not "OK å felle". "Kursbevis" appears only to say what Felleklar or a pass is not.
- Exact strings: h1 "Lær å felle et tre, ring for ring."; Notice text starts with "Fremgangen lagres bare i denne nettleseren." followed by one sentence saying another browser or device starts over (FR-3).
- How it works: an `<ol>` of three items in this order with h3 "Kurs", "Quiz", "Felthjelper", each with a visible number (1–3) and one short paragraph whose claims come from the PRD (FR-1–FR-3, FR-5, FR-7, FR-9, FR-11). One column below 1024 px; three columns side by side from 1024 px (`lg:`).
- Honest limits (h2 "Ærlig om grensene"), four items: Felleklar gives no kursbevis / certifies no one; never says it is safe to fell a tree, and the Felthjelper never gives a go-ahead; never guides you while you saw (saw off when using the Felthjelper, FR-10); does not replace a formal chainsaw course, take one even with experience.
- The intro names the three principles *tenk smart*, *ikke jobb alene*, *hode før muskler* (PRD §1, UX-DR34).
- Page is static (no fetch, no client component) so it renders fully with `api` stopped; the only api call is the shell's DemoBadge. Every paragraph or list text box in `main` is ≤ 640 px wide at any viewport. Headings: one h1, then h2/h3 in order. Uses `Notice` from `@/components/ui` and `AppShell` from `@/components/layout`; only theme tokens and the `lg:` breakpoint.
- Desktop layout is left-aligned within `max-w-page` (same padding as Header), leaving the right side free for the Epic 2 Stump.

**Never:**
- No Stump, "Start kurset", progress store or returning-visit state (Epic 2). No hard-coded ring, step or quiz counts or the 19/20 threshold (ring count comes from content; quiz numbers belong to `lib/quiz` in Epic 3).
- No new dependencies, no `features/` folder, no new UI primitive, no circular number badges (DESIGN.md: circles mean growth only), no signal/stop colors on the landing.
- No change to `api`, `content/` or the shell components.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| First visit, demo | `/api/status` → demo | headline, 3 parts, 4 limits, Notice, footer link, DEMO badge | none |
| Live | `/api/status` → live | same page, no badge | none |
| api down | `/api/**` aborted | page renders completely, no badge, no page error | none |
| Phone | 390 px | the 3 items stacked (same left x, increasing y) | none |
| Desktop | 1280 px | the 3 items in one row (same top y, increasing x), each text box ≤ 640 px | none |
| 200 % text | 360 px, root 32 px | no horizontal scroll | none |

</intent-contract>

## Code Map

- `web/app/page.tsx` -- placeholder to replace. Pattern from `web/app/kilder/page.tsx`: `<AppShell>`, `max-w-reading`, `font-serif`, `text-heading-*`, `role="list"` on unstyled lists, `wrap-break-word`.
- `web/components/ui/Notice.tsx` -- storage notice block (meta text, moss border); reuse as is.
- `web/components/layout/Header.tsx:18`, `Footer.tsx:6` -- `max-w-page px-margin-mobile lg:px-6`; match it so the page aligns with the header. Footer link "Kilder og om innholdet" → `/kilder` already exists.
- `web/app/layout.tsx` -- root `metadata.title` "Felleklar" stays the landing title.
- `web/app/globals.css:33-92` -- tokens: `text-display` (28 px serif headline per DESIGN.md), `text-heading-2`, `text-title`, `text-number`, `text-meta`, spacing 1–7, `max-w-reading` (640), `max-w-page` (1200), only `lg:` (1024).
- `web/tests/conventions.test.ts` -- scans source for dropped Tailwind defaults (`text-sm`, `md:` …) and requires `<AppShell` in every page.
- `web/e2e/start.spec.ts:7,15` and `web/e2e/shell.spec.ts:66-68,200` -- assert h1 "Felleklar" and "placeholder start page has nothing focusable in main"; update to the new h1/comment.
- `web/e2e/shell.spec.ts:12-38` -- `mockStatus`/`openPage` helpers, 48 px and Tab patterns to copy.
- `web/playwright.config.ts` -- starts api+web; Chrome channel on macOS 12. Opt-in screenshot spec runs under it.
- `api/tests/test_content.py:205-212` -- the forbidden-word regexes to mirror in the landing voice test.
- `README.md:13-15,54-69,95-107` -- status paragraph, test table, docs table; add folder structure and screenshot.

## Tasks & Acceptance

**Execution:**
- `web/app/page.tsx` -- static landing per the Always rules -- UX-DR28, FR-3, UX-DR34.
- `web/e2e/landing.spec.ts` -- Playwright: content and exact strings, badge demo/live, api down (no page error), phone stacked vs desktop three columns, text boxes ≤ 640 px at 1440, voice rules on `document.body.innerText` (forbidden patterns, no "!", no "OK å felle"), headings order (one h1, h2/h3 levels), landmarks, Tab order reaches footer with nothing skipped, 48 px targets, 200 % reflow at 360 px -- DR3, AD-12.
- `web/e2e/start.spec.ts`, `web/e2e/shell.spec.ts` -- replace the old h1 text with the new headline; fix the placeholder comment.
- `web/e2e/screenshot.spec.ts` -- skipped unless `SCREENSHOT=1`; with status mocked to demo, saves full-page `docs/skjermbilder/startside-pc.png` (1440 × 900) and `startside-mobil.png` (390 × 844) -- DR4.
- `docs/skjermbilder/startside-pc.png`, `startside-mobil.png` -- generated by the spec above and committed.
- `README.md` -- status (Epic 1 done: landing, Kilder, health/status), screenshot, folder structure as built, test table (landing e2e, screenshot command), planning links kept -- DR4.

**Acceptance Criteria:**
- Given `/` with status mocked to demo, when Playwright loads it, then the h1, the three parts, the four limits, the Notice text and the footer link to `/kilder` are visible, and the DEMO badge shows; with live, no badge.
- Given `/api/**` aborted, when `/` loads, then the response is 200 and all landing text is present with no page error.
- Given 390 px and 1280 px viewports, when `/` loads, then the how-it-works items are stacked on phone and in one row of three numbered columns on desktop, and no `main` p/li text box is wider than 640 px at 1440 px.
- Given `/` is loaded, when the test reads `document.body.innerText`, then it has no "!" and no forbidden word from the Always rule.
- Given `/` on desktop, when the user presses Tab repeatedly, then focus goes skip link, wordmark, nav links, footer link, each with a 2 px ink outline and ≥ 48 px high; and given 360 px with 200 % text, when the page loads, then there is no sideways scroll.
- Given the dev servers, when `SCREENSHOT=1 npx playwright test screenshot` runs, then both PNGs are written and the README shows the desktop one.

## Spec Change Log

## Review Triage Log

### 2026-12-14 — Review pass
- verdicts: 27 findings — high 0, medium 0, low 20, false 7, maybe-false 0
- findings:
  - `[false]` `[reject]` BH: README says "Epic 1 er ferdig" while sprint-status has 1.5 and epic-1 in-progress — the same PR sets both to `done` in `sprint/sprint-status.yaml` before push, so the README is true once the PR merges.
  - `[false]` `[reject]` BH: the reviewed diff leaves out the spec, epic context and sprint-status — by design: the spec goes only to the edge-case layer as the claims file; all of them are committed in this PR.
  - `[low]` `[patch]` BH: nothing on the page says the Felthjelper is a machine — fixed: Felthjelper text ends "Felthjelperen er en maskin, ikke en instruktør." (PRD FR-10 "jeg er en maskin").
  - `[low]` `[reject]` BH: the limits leave out FR-4 (no legal advice, ask the kommune) — the story AC lists exactly the four limits; FR-4 is covered by the Course rules step in Epic 2.
  - `[low]` `[patch]` BH: "legger ved ett bilde" makes the photo sound required (FR-11 says the user *can* add one) — fixed: "Du kan legge ved ett bilde."
  - `[low]` `[patch]` BH: "Ta et kurs" can be read as Felleklar's own "kurs" — fixed: "Ta et motorsagkurs, også om du har erfaring."
  - `[low]` `[reject]` BH: "ring for ring" is unexplained until the Stump exists — the headline is mandated verbatim; the Stump arrives in Epic 2 (Story 2.4).
  - `[low]` `[reject]` BH: JS `\b` is ASCII-only, so the landing FORBIDDEN list is not an exact mirror of the Python one — the JS version is only stricter (a Norwegian letter next to a stem counts as a boundary), so a difference fails loudly on a word the page does not have; a Unicode-aware rewrite adds complexity for an undemonstrated case.
  - `[low]` `[patch]` BH: the page itself said "greit å felle", a synonym of the banned "OK å felle", and the list did not catch it — fixed: limit 2 now says "Felleklar sier aldri at det er uten fare å felle et tre."; `greit å felle` added to FORBIDDEN in landing.spec.
  - `[low]` `[patch]` BH: `npm run screenshot` uses a POSIX inline env and fails in Windows cmd/PowerShell — fixed: the README row says "macOS og Linux" (dev-only tool; `cross-env` would be a new dependency).
  - `[low]` `[reject]` BH: screenshots come from `next dev`, not a production build — the page is static and renders the same markup and CSS in both; the dev indicator is hidden.
  - `[low]` `[reject]` BH: landing.spec copies `mockStatus`, the 48 px loop and the Tab walk from shell.spec — same per-spec helper pattern as kilder.spec; a shared helper module is a refactor beyond a direct fix.
  - `[low]` `[reject]` BH: nothing automatically guards that `/` stays static — a later client or server fetch is not shown reachable in this story; Verification checks `npm run build` shows ○, and a source scan adds rules for an undemonstrated state.
  - `[low]` `[patch]` BH: README folder tree leaves out root `scripts/` and `.logs/` — fixed: both added.
  - `[low]` `[patch]` BH: exact float equality on bounding boxes can fail from sub-pixel rounding (the reflow-only-root-scrollWidth part is the shared shell pattern and kept) — fixed: `toBeCloseTo(…, 0)` for the x/y equality checks.
  - `[low]` `[patch]` EC: `npm run screenshot` POSIX-only (same root as the BH Windows row) — same fix: README note.
  - `[low]` `[patch]` EC: `SCREENSHOT=0` or `false` still runs the spec and overwrites the committed PNGs — fixed: skip unless `process.env.SCREENSHOT === "1"`.
  - `[low]` `[reject]` EC: JS `\b` vs Python `\b` (same as the BH regex row) — same reason.
  - `[false]` `[reject]` IA: "api stopped" is simulated by aborting browser `/api/**` — `/` is prerendered static (build shows ○) and makes no server-side api call; the browser status call is the only api use, so the abort is the same failure as a stopped api.
  - `[false]` `[reject]` IA: landing tests mock `/api/status`, so the key → mode → badge chain is not run here — the chain is covered by `api/tests/test_status.py` (no key → demo) and `web/e2e/shell.spec.ts` (demo → badge); this story's claim is the badge on S0, which the mock tests.
  - `[low]` `[patch]` IA: one column is checked only at 390 px though the AC covers 360–1023 px — fixed: the stacked test runs at 390 and 900 px.
  - `[false]` `[reject]` IA: the h1 width is not measured against 640 px — the "left-aligned with the header wordmark" test asserts the headline's right edge ≤ wordmark x + 640.
  - `[false]` `[reject]` IA: DR3 contrast is not tested here — `web/tests/tokens.test.ts:198` checks the DESIGN.md contrast pairs; the page uses only ink, ink-secondary and moss-deep on ground/surface and the existing Notice.
  - `[false]` `[reject]` IA: README "Epic 1 er ferdig" (same as the first BH row) — same refutation.
  - `[low]` `[patch]` IA: "Felleklar gir ingen kursbevis" uses "kursbevis" beyond "what a pass is not" (UX-DR34, stricter reading) — fixed: limit 1 is "En bestått quiz er ikke et kursbevis. Felleklar gir ingen papirer på at du kan felle et tre."; test expectation updated.
  - `[low]` `[reject]` IA: the page describes Kurs, Quiz and Felthjelper though none is built and the old "under bygging" line is gone — the intent defers "Start kurset" and the Stump to Epic 2; the README says the parts come in Epic 2–4.
  - `[low]` `[patch]` Orchestrator self-review: "vurderer ikke hva du kan" contradicts the Quiz, which checks understanding (same root as the IA kursbevis row) — same fix.

## Design Notes

- api-down is checked by aborting browser `/api/**` calls: the page is prerendered static and has no server-side api call, so the browser's status call is the only api use (same reasoning as Story 1.4).
- No primary action on the page in Epic 1: "Start kurset" arrives with the course in Story 2.4. The page has nothing focusable in `main` until then.
- Owner-only: a real screen-reader pass on `/` (needs-owner issue, Story 6.1). The Docker run is still #29; nothing new for it here.

## Verification

**Commands:**
- `cd web && npm run lint && npm run format:check && npm test && npx playwright test` -- expected: all pass (screenshot spec skipped)
- `cd web && SCREENSHOT=1 npx playwright test screenshot` -- expected: two PNGs in `docs/skjermbilder/`
- `cd api && uv run ruff check && uv run ruff format --check && uv run pytest` -- expected: all pass (unchanged)
- `cd web && npm run build` -- expected: `/` prerendered static (○)

## Auto Run Result

**Summary:** `/` is now the static first-visit landing (S0 without the Stump and "Start kurset"): the headline "Lær å felle et tre, ring for ring.", an intro with the three principles, "Slik virker det" as a numbered list (Kurs, Quiz, Felthjelper; stacked below 1024 px, three columns from 1024 px), "Ærlig om grensene" with four limits, and the storage Notice. The text sits left within the page width so the Stump can go on the right in Epic 2. A new Playwright spec covers the page at the rendered surface. The README closes Epic 1 with status, screenshots, folder structure and the new test commands.

**Files changed:**
- `web/app/page.tsx`: the landing page.
- `web/e2e/landing.spec.ts`: content, demo/live badge, api down, phone/tablet/desktop layout, 640 px text width, voice rules, headings, landmarks, Tab order, 48 px targets, 200 % reflow.
- `web/e2e/start.spec.ts`, `web/e2e/shell.spec.ts`: the new h1 text and comment.
- `web/e2e/screenshot.spec.ts`, `web/package.json` (`npm run screenshot`): opt-in README screenshots in demo mode.
- `docs/skjermbilder/startside-pc.png`, `startside-mobil.png`: the screenshots.
- `README.md`: Epic 1 status, screenshot, folder structure, test table.
- `sprint/epic-1-context.md`: recompiled (the cache was older than ARCHITECTURE-SPINE.md).

**Review findings:** 27 findings: 0 high, 0 medium, 20 low, 7 false. Patches: 12 low rows in 9 fixes, all applied (Felthjelper text says it is a machine and the photo is optional, limit 1 says only what a pass is not, limit 2 drops "greit å felle" and the test bans it, limit 4 says "motorsagkurs", screenshot spec runs only with `SCREENSHOT=1`, README notes macOS/Linux and lists `scripts/` and `.logs/`, layout tests use `toBeCloseTo` and check stacking at 390 and 900 px). Defers: none from review; the owner-only screen-reader test is in `deferred` (#41). Rejects: 15 rows (7 `false`, 8 `low`); each reason is in the triage log. No intent_gap and no bad_spec.

**AI-generated code errors found:** the first copy said "greit å felle" (a synonym of the banned "OK å felle"), "Felleklar gir ingen kursbevis og vurderer ikke hva du kan" (wrong use of "kursbevis", and contradicts the Quiz), "Ta et kurs" (ambiguous next to "et gratis kurs") and "legger ved ett bilde" (photo sounded required). The screenshot spec ran on any non-empty `SCREENSHOT`. The implementation subagent could not run the screenshot spec (env prefix blocked), so `npm run screenshot` was added.

**Follow-up review recommendation:** `false`. Patched by verdict: high 0, medium 0, low 12.

**Verification (2026-12-14):**
- `web`: `npm run lint` passed; `npm run format:check` passed; `npm test` 103 passed (6 files); `npx playwright test` 55 passed, 2 skipped (the opt-in screenshot spec).
- `npm run screenshot`: 2 passed; both PNGs written and checked by eye.
- `npm run build`: `/`, `/kilder` and `/_not-found` prerendered static (○).
- `api`: `uv run ruff check` passed; `uv run ruff format --check` passed (15 files); `uv run pytest` 55 passed.

**Owner-only / deferred:** screen-reader test of `/` is #41 (needs-owner). Nothing new for Docker (#29).

**Residual risks:** the landing describes Kurs, Quiz and Felthjelper before they exist and has no action in `main` until Story 2.4. The voice check is a copy of the pytest list in JS and can drift from it.
