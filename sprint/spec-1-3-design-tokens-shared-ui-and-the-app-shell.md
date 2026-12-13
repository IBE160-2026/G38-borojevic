---
title: 'Story 1.3: Design tokens, shared UI and the app shell'
type: 'feature'
created: '2026-12-13'
status: 'in-progress'
baseline_revision: 'ae00dda2f5c1083c671df30a5c0470279e37cf9b' # before the unreviewed WIP commit f2c53b0, so review covers it
review_loop_iteration: 0
followup_review_recommended: false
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

## Design Notes

- Pages compose `AppShell` rather than the root layout, because later screens pass their own `backLink` ("‹ Innhold") and nav items with lock state.
- Text at 200 % is simulated with `html { font-size: 200% }`, which is what a browser's text-size setting does to a `100%` root. It only works because the type ramp is in rem.
- Owner-only: the real-phone sunlight readability and screen-reader passes belong to Story 6.1. Nothing here needs Docker.

## Verification

**Commands:**
- `cd web && npm run lint && npm run format:check && npm test && npx playwright test` -- expected: all pass
- `cd api && uv run ruff check && uv run ruff format --check && uv run pytest` -- expected: all pass (unchanged)
