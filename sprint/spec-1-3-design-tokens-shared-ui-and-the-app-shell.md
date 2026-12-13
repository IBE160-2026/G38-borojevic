---
title: 'Story 1.3: Design tokens, shared UI and the app shell'
type: 'feature'
created: '2026-12-13'
status: 'done'
baseline_revision: 'ae00dda2f5c1083c671df30a5c0470279e37cf9b' # before the unreviewed WIP commit f2c53b0, so review covers it
review_loop_iteration: 0
followup_review_recommended: true
context:
  - '{project-root}/sprint/epic-1-context.md'
  - '{project-root}/docs/ux/DESIGN.md'
warnings: [oversized]
deferred: []
---

<intent-contract>

## Intent

**Problem:** Every later UI story needs the DESIGN.md look as Tailwind tokens, the shared UI primitives and one app shell (header with wordmark, DEMO badge and desktop nav, plus a footer). Today the start page is a bare scaffold. An interrupted run left untested WIP for this story in `f2c53b0` (UX-DR1–4, 20, 26, 33, 36, AR24, AR27, NFR12, DR3; no FR).

**Approach:** Finish and harden the WIP: name the tokens exactly as in DESIGN.md, set type sizes in rem so 200 % text works, wire `AppShell` into the start page and a new not-found page, tighten the feature-boundary lint rule, and prove each acceptance criterion with Vitest (tokens, contrast, components, lint rule) and Playwright (badge, landmarks, nav, focus, targets, reflow).

## Boundaries & Constraints

**Always:**
- Token names follow DESIGN.md keys: `--color-<key>` (all 19), `--text-<key>` for display, heading-1, heading-2, number, title, body, label, meta, alarm, hand, `--radius-sm|md|lg|full`, `--spacing-1…7`, `margin-mobile`, `reading-width`, `page-max`, `tap-min`. Font sizes are rem equal to the DESIGN px at a 16 px root. Only the three system stacks. `color-scheme: light`, no `dark:` styles.
- Shell copy is Norwegian bokmål and follows the voice rules (no "sertifikat", "godkjent", "klar", "klarert", "trygt"). The DEMO badge text is exactly "DEMO · uten KI-nøkkel".
- `web/lib/api` (`getStatus`) stays the only code that calls `api`. The badge renders only when the mode is `demo`; a failed call gives no badge and no error.
- Focus: 2 px solid ink outline, 2 px offset. Every link or button in the shell is at least 48 px high. Circles are only for the stump, the DEMO pill and the hold-ring, so tick and cross badges are rounded squares (`rounded.sm`) and the Notice "i" has no circle.

**Never:**
- No ConfirmDialog, stump, content components, `features/` folders or landing content (later stories, AR27). No `/kilder` page (Story 1.4). No component library, web fonts, new runtime dependencies or hamburger menu.
- No change to `api/`. The ErrorCode/PROMPT_VERSION question from #25 is a docs decision and is not handled here.
- No committed bad import. The lint rule is proven with an in-memory file through the ESLint Node API.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Demo mode | `/api/status` → `{mode:"demo",…}` | header shows "DEMO · uten KI-nøkkel" | none |
| Live mode | `/api/status` → `{mode:"live",…}` | no badge | none |
| api down | `/api/status` aborted or 500 | page renders, h1 present, no badge, no page error | `getStatus` returns null |
| Desktop | viewport 1280 | TopNav "Hovedmeny" with Kilder, Om innholdet | none |
| Phone | viewport 390 | TopNav hidden, no menu button; footer link reachable | none |
| Text 200 % | 360 px, root font-size 200 % | `scrollWidth ≤ clientWidth` | badge and header wrap |
| Cross-feature import | `features/course/x.ts` imports `@/features/quiz/y`, `../quiz/y` or `../../features/quiz/y` | ESLint error from `no-restricted-imports` | `@/lib/quiz` and `@/components/ui` still allowed |

</intent-contract>

## Code Map

- `web/app/globals.css` -- WIP tokens. Rename `--text-h1/h2` → `--text-heading-1/2`, px → rem for font sizes, keep `--color-*: initial` (removes default palette) and `--breakpoint-lg: 1024px`. `--container-reading/page` alias the spacing tokens. `--spacing: 4px` plus explicit `--spacing-5/6/7` = 24/32/48 so `p-5` means DESIGN `spacing.5`.
- `web/app/layout.tsx` -- root layout, `<body class="min-h-full flex flex-col">`. Stays shell-free; pages compose `AppShell` so they can pass `backLink`/`navItems`.
- `web/app/page.tsx` -- placeholder start page using `text-3xl` (gone after `--text-*: initial`). Wrap in `AppShell`, keep the one h1 "Felleklar" (asserted by `web/e2e/start.spec.ts`).
- `web/components/layout/*` -- WIP AppShell (skip link "Hopp til innholdet" → `#innhold`), Header, TopNav (`hidden lg:block`, `aria-label="Hovedmeny"`), Footer, BackLink, DemoBadge (client, `getStatus`), `nav.ts` (`baseNavItems`: Kilder `/kilder`, Om innholdet `/kilder#om-innholdet`).
- `web/components/ui/*` -- WIP Button/ButtonLink/buttonClass, Notice, IconBadge (tick, cross, warn, lock), LiveRegion, barrel `index.ts`.
- `web/lib/api/index.ts:38` -- `getStatus()` returns `null` on any failure. Reuse as is.
- `web/eslint.config.mjs` -- WIP feature boundaries for course/quiz/field-helper, using `group` globs that miss deeper relative paths. ESLint 10.17 supports `regex` patterns.
- `web/vitest.config.ts` -- node env, `@` alias, excludes `e2e/**`. No jsdom or testing-library is installed: render with `react-dom/server`.
- `web/playwright.config.ts` -- starts api (8000) and web (3000). Chrome channel on macOS 12.

## Tasks & Acceptance

**Execution:**
- `web/app/globals.css` -- apply the token naming and rem sizes above; base styles for html/body, `:focus-visible`, links and reduced motion -- UX-DR1, AR24.
- `web/components/ui/IconBadge.tsx`, `Notice.tsx`, `Button.tsx`, `LiveRegion.tsx` -- square tick/cross (rx 4), Notice "i" without a circle and in `text-meta`, keep Button min-h-tap-min. LiveRegion: polite → `role="status"`, assertive → `role="alert"` -- UX-DR2, 3, 20, 33.
- `web/components/layout/*` -- Header uses `text-heading-2`. The DemoBadge is the `meta` type, not nowrap, so it can wrap. The TopNav lock is `IconBadge` with label "låst". The Footer has only the link "Kilder og om innholdet" (min 48 px). The skip link is 48 px when focused -- UX-DR4, 26, 33.
- `web/app/page.tsx`, `web/app/not-found.tsx` -- both inside `AppShell`. The not-found page has the h1 "Fant ikke siden" and a link "Til forsiden" -- every screen has the shell.
- `web/eslint.config.mjs` -- per feature, regex patterns matching `@/features/<other>`, `(../)+<other>` and `(../)+features/<other>` (with optional subpath) -- AR24/AR27, #25 lint fixture.
- `web/tests/tokens.test.ts` -- parse the DESIGN.md frontmatter blocks (colors, typography sizes, rounded, spacing) and assert each has a matching `@theme` value in globals.css. Compute WCAG contrast: ink/ground ≥ 4.5, on-moss/moss ≥ 4.5, moss-deep/ground ≥ 4.5, path-sand/ink ≥ 4.5. Assert no `@font-face`, no `url(` font import, no `dark` media query.
- `web/tests/ui.test.tsx` -- `renderToStaticMarkup` for Button (both variants, `min-h-tap-min`, `type="button"`), IconBadge (4 kinds, role img + default name; `label=""` → aria-hidden), Notice, LiveRegion (both).
- `web/tests/feature-boundaries.test.ts` -- ESLint Node API `lintText` with `filePath` `features/course/Bad.ts`, covering the matrix row (3 forbidden, 2 allowed). Done once by hand as well, with a temporary file that is deleted afterwards.
- `web/e2e/shell.spec.ts` -- route-mock `/api/status` for demo, live and abort; landmarks and one h1; TopNav at 1280 and hidden at 390; Tab order and focus outline; ≥ 48 px boxes for visible links and buttons; reflow at 360 px with root font-size 200 %.

**Acceptance Criteria:**
- Given `globals.css` and DESIGN.md, when `npm test` runs, then every color, type-ramp size, radius and spacing token matches, the contrast pairs pass, and no web font or dark mode exists.
- Given `components/ui`, when the tests render each component, then Button (both variants, ≥ 48 px class), Notice, IconBadge (4 kinds, accessible names) and LiveRegion (polite and assertive) produce the required markup.
- Given the start page at 1280 px and 390 px, when Playwright loads it, then banner, main and contentinfo exist with one h1, TopNav shows Kilder and Om innholdet only on desktop, there is no menu button, and the footer links to `/kilder`.
- Given any shell link, when it is reached by Tab, then focus order is skip link → wordmark → nav (desktop) → main → footer, the outline is 2 px solid `rgb(43, 33, 24)` with 2 px offset, and every visible link or button box is ≥ 48 px high.
- Given 360 px width and 200 % root font size, when the page renders with the demo badge, then nothing scrolls sideways.
- Given a file under `features/course/`, when it imports `features/quiz`, then `npm run lint` (and the boundary test) fails with the AR24 message.

## Spec Change Log

## Review Triage Log

### 2026-12-13 — Review pass
- verdicts: 57 findings — high 0, medium 3, low 43, false 10, maybe-false 1
- findings:
  - `[false]` `[reject]` BH: sprint-status says in-progress while spec says in-review — the two track different things; sprint status goes to done in On Complete, spec status is the workflow's own state.
  - `[medium]` `[patch]` BH: DemoBadge refetches `/api/status` and flickers on every client navigation, because each page mounts its own AppShell — fixed: module-level cache of the status promise, state initialised from the cached mode.
  - `[low]` `[reject]` BH: `disabled:opacity-60` on Button lowers contrast — WCAG 1.4.3 exempts inactive controls, nothing uses disabled yet, and removing it leaves no disabled cue.
  - `[low]` `[patch]` BH: contrast suite checks only 4 pairs — fixed: added ink/surface, moss-deep/surface, ink-secondary/ground, ink on meadow/meadow-deep/path-sand, signal-text/signal-tint, on-moss/signal, on-stop/stop.
  - `[false]` `[reject]` BH: ink focus outline is invisible on stop/signal full-screen backgrounds — no such surface exists in this story; every current background is ground or surface.
  - `[low]` `[reject]` BH: shadow, container, leading, tracking defaults are not reset — nothing uses them; the one DESIGN shadow arrives with the order card (Epic 3).
  - `[low]` `[reject]` BH: spacing scale is confusing (p-6 = p-8 = 32 px) — deliberate, documented in globals.css: steps 1–7 are DESIGN steps so `{spacing.5}` = `p-5`.
  - `[low]` `[reject]` BH: TopNav has no aria-current — not required by UX-DR4/33; fix needs a client component with usePathname.
  - `[low]` `[patch]` BH: BackLink and the locked nav item are never rendered in a test — fixed: ui.test renders BackLink and TopNav with a locked item.
  - `[low]` `[patch]` BH: main's place in the Tab order is never tested with a focusable element — fixed: Tab-order test on the not-found page through "Til forsiden".
  - `[low]` `[patch]` BH: the 404 "Til forsiden" link is never measured for 48 px — fixed: target-size test also runs on the not-found page.
  - `[low]` `[reject]` BH: feature list is hard-coded — the architecture fixes exactly three features (course, quiz, field-helper).
  - `[low]` `[reject]` BH: nothing stops components/ or lib/ importing features/ — not part of the AR24/AR27 rule the story states; would add new rules.
  - `[low]` `[reject]` BH: regex misses `./../quiz` — contrived spelling nobody writes; Prettier/IDE imports never produce it.
  - `[false]` `[reject]` BH: `../../quiz` from `features/course/x.ts` is a false positive — that path resolves to `web/quiz`, which does not exist and never will, so no legal import is blocked.
  - `[low]` `[reject]` BH: shell links point to `/kilder`, which 404s — Story 1.4 builds `/kilder` (epic order 1.3 → 1.4); the not-found page keeps the shell meanwhile.
  - `[low]` `[reject]` BH: not-found has no own page title — the h1 "Fant ikke siden" names it; fix adds metadata plumbing.
  - `[low]` `[reject]` BH: reading-column container is copied in two pages — two placeholder pages; Story 1.5 replaces the start page.
  - `[maybe-false]` `[reject]` BH: `networkidle` may flake against next dev — 20+ runs passed; would need repeated CI runs to settle, and if true it is only low (test-only flake).
  - `[low]` `[patch]` BH: `passWithNoTests` still on — fixed: removed from vitest.config.ts.
  - `[false]` `[reject]` BH: BackLink does not underline on focus — the DESIGN rule "underlined on focus and hover" is for the Source link; BackLink gets the focus outline.
  - `[low]` `[reject]` BH: IconBadge has a px size that does not scale with 200 % text — icons carry accessible names; text resize applies to text.
  - `[low]` `[reject]` BH: Notice has no role=note — the text is read as plain text, which is enough for a short notice.
  - `[low]` `[reject]` EC: spacing steps above 7 go backwards — same deliberate choice as the BH spacing row.
  - `[medium]` `[patch]` EC: dropped default utilities (text-sm, md:, bg-white…) silently produce no CSS in later stories — fixed: conventions test scans app/, components/, lib/, features/ for them.
  - `[low]` `[patch]` EC: TopNav `key={item.href}` collides when two locked items share a lock page — fixed: key on href + label.
  - `[low]` `[reject]` EC: empty navItems gives an empty nav landmark — no caller passes an empty list.
  - `[low]` `[reject]` EC: baseNavItems could be mutated by a later epic — later epics pass new arrays as data; nothing mutates module arrays.
  - `[medium]` `[patch]` EC: DemoBadge refetch on navigation — same root and fix as the BH DemoBadge row.
  - `[low]` `[reject]` EC: whitespace-only IconBadge label gives a blank name — no caller does that.
  - `[low]` `[reject]` EC: hard-coded feature list — same as the BH row.
  - `[low]` `[patch]` EC: dynamic `import()` bypasses the boundary — fixed: no-restricted-syntax on ImportExpression with the same regex, plus tests (`require` and `./../` rejected: not used in ESM TS code).
  - `[low]` `[reject]` EC: `features/course/sub/x.ts` importing its own `../quiz` subfolder is flagged — needs a subfolder named after another feature; unlikely.
  - `[low]` `[patch]` EC: allowed-import tests would pass vacuously on a fatal ESLint message — fixed: assert no fatal messages first.
  - `[low]` `[patch]` EC: no-dark/no-next/font scan skips lib/ and features/ — fixed: scans them when present.
  - `[low]` `[reject]` EC: no error.tsx, so runtime error screens have no shell — the placeholder pages cannot throw; error UI comes with the first page that calls api in render.
  - `[false]` `[reject]` EC: a back link breaks the stated focus order — the back link is visually first, so Tab still follows reading order.
  - `[low]` `[patch]` VG: dynamic `import()` from another feature lints clean (verified with the repo config) — same root and fix as the EC dynamic-import row.
  - `[low]` `[patch]` IA: AppShell is opt-in per page and nothing enforces it — fixed: conventions test asserts every page.tsx/not-found.tsx renders AppShell.
  - `[low]` `[reject]` IA: nav and footer links lead to a 404 today — same as the BH `/kilder` row.
  - `[false]` `[reject]` IA: rem sizes are not "copied" values, and the components block is not tokenised — rem values equal the DESIGN px at the default root (tested); the AC lists exactly colors, type ramp, radii and spacing.
  - `[low]` `[reject]` IA: spacing scale is open — same as the BH spacing row.
  - `[low]` `[reject]` IA: lint lists three names and is tested one folder deep — same as the hard-coded list row; the deeper relative forms are covered by the regex tests.
  - `[low]` `[reject]` IA: the manual "deliberate bad import fails `npm run lint`" check is not in the diff — it is not committed on purpose (AC); the run is recorded under Auto Run Result and in the PR comment.
  - `[false]` `[reject]` IA: locked nav item lacks dashed outline + sentence — DESIGN.md "Top nav": locked parts show a small padlock; the outline + sentence rule is for lock states on the stump and pages.
  - `[false]` `[reject]` IA: footer on every screen instead of only S0/S1 — the AC says AppShell holds Footer.
  - `[false]` `[reject]` IA: badge is missing from the first server render — by design (AD-12: pages render without api; badge appears after the client status call).
  - `[low]` `[patch]` IA: badge colors are never checked on screen — fixed: e2e asserts ink background and path-sand text.
  - `[low]` `[patch]` IA: Tab order never covers main content or the 404 page — same root and fix as the BH main-focus row.
  - `[low]` `[patch]` IA: 48 px check measures height only — fixed: also asserts width ≥ 48.
  - `[low]` `[reject]` IA: reflow test checks overflow, not clipping — placeholder content; Story 6.1 does the full accessibility pass.
  - `[low]` `[patch]` IA: contrast pairs are a short hard-coded list — same root and fix as the BH contrast row (the bark-light/40 border is a decorative line, no contrast requirement).
  - `[low]` `[reject]` IA: "no color alone" only checked for IconBadge — the shell has no other state yet.
  - `[low]` `[reject]` IA: max-w-reading untested, Chrome only — Playwright has no browsers for macOS 12 except installed Chrome; cross-browser is Story 6.1.
  - `[low]` `[patch]` IA: ButtonLink and exported buttonClass are built ahead of need (AR27) — fixed: ButtonLink deleted, buttonClass internal.
  - `[low]` `[reject]` IA: web fonts checked in source, not at runtime — no font loader or `@font-face` exists anywhere; the source scan is enough.
  - `[false]` `[reject]` IA: sprint-status vs spec status — same as the first BH row.

## Design Notes

- Pages compose `AppShell` rather than the root layout, because later screens pass their own `backLink` ("‹ Innhold") and nav items with lock state.
- Text at 200 % is simulated with `html { font-size: 200% }`, which is what a browser's text-size setting does to a `100%` root. It only works because the type ramp is in rem.
- Owner-only: the real-phone sunlight readability and screen-reader passes belong to Story 6.1. Nothing here needs Docker.

## Verification

**Commands:**
- `cd web && npm run lint && npm run format:check && npm test && npx playwright test` -- expected: all pass
- `cd api && uv run ruff check && uv run ruff format --check && uv run pytest` -- expected: all pass (unchanged)

## Auto Run Result

Status: done

**Summary:** Finished and hardened the interrupted WIP (`f2c53b0`). All 19 DESIGN.md colors, the type ramp (in rem), radii and spacing are Tailwind v4 `@theme` tokens named as in DESIGN.md, with the default palette, fonts, sizes, radii and breakpoints reset. `components/ui` holds Button, Notice, IconBadge and LiveRegion. `components/layout` holds AppShell (skip link, Header with wordmark, back-link slot, DemoBadge and desktop TopNav, Footer) and BackLink. The start page and a new not-found page use the shell. ESLint forbids cross-feature imports, static and dynamic.

**Files changed:**
- `web/app/globals.css` -- DESIGN.md tokens, base styles in `@layer base`, focus outline, reduced motion.
- `web/app/page.tsx`, `web/app/not-found.tsx` -- placeholder start page and 404 inside AppShell.
- `web/components/layout/*` -- AppShell, Header, TopNav, Footer, BackLink, DemoBadge (status cached per page load), `nav.ts`.
- `web/components/ui/*` -- Button, Notice, IconBadge (square tick/cross), LiveRegion.
- `web/eslint.config.mjs` -- feature boundaries via `no-restricted-imports` regex plus `no-restricted-syntax` for `import()`.
- `web/vitest.config.ts` -- `@` alias, `passWithNoTests` removed.
- `web/tests/tokens.test.ts`, `ui.test.tsx`, `feature-boundaries.test.ts`, `conventions.test.ts`, `source-files.ts` -- token/contrast, component markup, lint rule, dropped-utility and AppShell-on-every-page checks.
- `web/e2e/shell.spec.ts` -- badge (demo, live, down, 500, colors), landmarks, TopNav, targets, Tab order (start and 404), skip link, 200 % reflow, 404 in shell.

**Review findings:** 57 findings across four layers (high 0, medium 3, low 43, false 10, maybe-false 1). 12 patch entries were applied, 2 of them medium:
- DemoBadge refetch and flicker on navigation (medium).
- Dropped Tailwind defaults silently producing no CSS (medium).
- Dynamic `import()` boundary.
- More contrast pairs.
- BackLink and locked-nav render tests.
- Tab order through main on the 404 page.
- 48 px width and the 404 page.
- `passWithNoTests` removed.
- TopNav key.
- Fatal-message assertion.
- lib/features scan.
- Badge colors.
- ButtonLink removed.
- AppShell enforced on pages.

Nothing was deferred. Every rejected finding and its reason is in the Review Triage Log.

**Errors found in the AI-generated WIP and fixed:**
- Base styles sat outside `@layer`, so the `a { color }` rule beat utility classes such as `text-ink`.
- `page.tsx` used `text-3xl`, which no longer exists after the `--text-*` reset.
- The heading tokens were named `h1`/`h2`, not as in DESIGN.md.
- Type sizes were in px, so 200 % text did not scale.
- Tick, cross and the Notice "i" sat in circles, which DESIGN.md reserves for the stump.
- The boundary rule missed deeper relative paths and dynamic `import()`.

**Follow-up review recommended: true** (2 medium entries patched). The specific unverified risk is the DemoBadge module-level status cache. There is no automated test for it, because no route pair does client-side navigation until `/kilder` exists (Story 1.4). Story 1.4 should add an e2e test that navigates `/` → `/kilder` and expects one `/api/status` call and no badge flicker.

**Verification:**
- `web`: `npm run lint` clean, `npm run format:check` clean, `npx tsc --noEmit` clean, `npm test` 79 passed (5 files), `npx playwright test` 22 passed.
- `api` (unchanged): `uv run ruff check`, `uv run ruff format --check` and `uv run pytest` (13 passed) all pass.
- Manual AC check: a temporary `web/features/course/Bad.ts` importing `@/features/quiz/y` and `import("../quiz/y")` made `npm run lint` fail with 2 errors (`no-restricted-imports`, `no-restricted-syntax`). The file was deleted and never committed.

**Residual risks:**
- Spacing steps 5–7 differ from Tailwind's defaults on purpose (`p-6` = 32 px). Steps above 7 still compile as 4 px × n.
- `/kilder` 404s until Story 1.4.
- Phone sunlight readability, screen readers and browsers other than Chrome belong to Story 6.1.
- #25's "ErrorCode/PROMPT_VERSION vs AR27" item is a docs decision and was not handled here.
