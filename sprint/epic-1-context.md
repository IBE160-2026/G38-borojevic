# Epic 1 Context: Felleklar opens: landing, sources and one-command start

<!-- Generated from planning artifacts. Regenerate with compile-epic-context if planning docs change. -->

## Goal

Build a walking skeleton through every layer of Felleklar: the Next.js `web` app, the FastAPI `api` and the canonical `content/` folder. By the end, a first-time user can open the app and see what Felleklar is, how it works and what it will never do, and can read the source list and the "Om innholdet" statement. The assessor can start the whole app with one command, or with two dev commands without Docker, and sees a DEMO badge when there is no AI key. The epic also builds the shared foundation that every later epic reuses: design tokens, `components/ui`, `components/layout`, `lib/content`, `lib/api` and `api/app/core`.

## Stories

- Story 1.1: Start Felleklar with one command
- Story 1.2: Run mode and the wire contract
- Story 1.3: Design tokens, shared UI and the app shell
- Story 1.4: Content pipeline and the Kilder / Om innholdet page
- Story 1.5: Landing page: what Felleklar is and what it is not

## Requirements & Constraints

- **Sources and self-review:** an in-app source list shows each source's title, publisher and year. "Om innholdet" says the project owner reviewed the content against sources, not a certified instructor, that a passed quiz is not a course certificate, and points to formal chainsaw training.
- **Demo Mode:** with no AI key the app starts without error, reports `demo` mode, and shows the DEMO badge on every screen, the landing page included. A missing key never crashes anything.
- **Landing page (first visit):** the headline "Lær å felle et tre, ring for ring.", how it works in three parts (Kurs, Quiz, Felthjelper), and the honest limits: Felleklar certifies no one, never says a tree is safe to fell, never guides a cut in progress, and does not replace a formal course.
- **Storage notice:** there are no accounts. Progress lives only in this browser, and a different browser or device starts empty. The start page must say so with the Notice "Fremgangen lagres bare i denne nettleseren."
- **Voice:** Norwegian bokmål, plain "du", short full sentences, no exclamation marks, no "Dessverre" or "Oops". Never use "sertifikat", "godkjent", "klar", "klarert", "trygt" or "OK å felle". "Kursbevis" may appear only to say what a pass is not. Honest about limits, never promising.
- **Platform:** responsive web. Phone is 360–1023 px (designed at 390, 20 px side margins). Desktop is 1024 px and up (designed at 1440, max 1200 px). Reading text is never wider than 640 px on any screen size. Light mode only. No offline mode.
- **Accessibility floor (every UI story):** everything is reachable by Tab in reading order. Focus is always visible (2 px ink outline, 2 px offset). Targets are at least 48 px. At 360 px width and 200 % text the page reflows with no sideways scroll. State is never shown by color alone. Each page has one h1 plus header, main and footer landmarks. Link text is meaningful, never "her". Contrast follows the DESIGN.md pairs.
- **README (by the end of the epic):** run paths (Docker Compose and without Docker) and test commands as they actually are, the folder structure as built so far, links to the planning documents, and a screenshot of the landing page. Every later epic updates it again.
- **Process:** one branch (`story/<N.M>-<name>`) and one PR per story. Commits and PRs name the story id, FRs and issues. Lint, format and all test suites pass before push. Review findings and errors found in AI-generated code go into PR comments.
- **Docker is not available on the dev machine** (macOS 12). Write `docker-compose.yml` and the Dockerfiles, but build and verify through the no-Docker path. Criteria that need `docker compose up` are tracked in issue #29 and verified later on a machine with Docker.

## Technical Decisions

- **Stack (pinned):** Node 24, Next.js 16.5.1 App Router (from `create-next-app`), React 19.3.1, TypeScript `^5`, Tailwind 4.3.x, zod 4.6.7, openapi-typescript 7.13.0, Vitest 5.1.2, Playwright 1.66.0, Prettier 3.10.2, ESLint with `eslint-config-next` 16.5.1. Python 3.12 via `uv init --package`, FastAPI 0.168.0 `[standard-no-fastapi-cloud-cli]`, Uvicorn 0.56.0, Pydantic 2.14.4, pydantic-settings 2.16.4, pydantic-ai-slim[openrouter] 2.81.0, pytest 9.2.0, ruff 0.17.7. No Geist font; `@types/node` is `^24`.
- **Run paths:** Compose builds both images with `context: .` so `content/` is in both. `web` is a Next standalone build that rewrites `/api/*` to `API_INTERNAL_URL`, a build-time arg (default `http://localhost:8000`, `http://api:8000` in Compose). `experimental.proxyTimeout` is 50 000 ms. Without Docker: `npm run dev` in `web/` and `uv run fastapi dev` in `api/`.
- **Config:** only `api` reads `.env`, through pydantic-settings in `api/app/core/settings.py`. `web` has only `API_INTERNAL_URL` and `NEXT_PUBLIC_APP_ENV`. `.env.example` lists every variable with a comment.
- **api is stateless:** no database, cache or runtime file writes. Logs hold only request id, mode, route, returned codes, status and latency, never request text.
- **Routes:** `api` has `/api/health` and `/api/status`, which returns `{ mode, promptVersion, model | null }`. The mode is chosen once at startup (key set means live, otherwise demo), and `web` reads the mode only from there. `PROMPT_VERSION` = 1 is a constant in `api/app/advisor/prompts/__init__.py` with no env override. `web` routes in this epic are `/` and `/kilder`.
- **Wire contract:** Pydantic models are the source, camelCase on the wire. `web/lib/api/schema.d.ts` is generated by `npm run gen:api`, never hand-edited, and excluded from lint and format. `web/lib/api/` is the only place in `web` that calls `api`. Errors are `{ error: { code, message } }` with a closed `ErrorCode` enum. The architecture has since dropped `TURN_LIMIT` from that enum; Story 4.3 removes it from the code, so Epic 1 leaves it as it is.
- **Content is canonical:** code references content by id and never inlines text that belongs in content. `content/sources.json` is `[{ id, title, publisher, date, url, group }]`. `id` is the `docs/kilder.md` code, and `group` is the `kilder.md` section heading, so `/kilder` groups from content, not from a list in code. `content/about.md` holds the "Om innholdet" text. A shared `copy-content` script runs as `predev` and `prebuild` and copies `content/` to `web/.content/` and its images to `web/public/content/` (both gitignored). `web/lib/content/` zod-parses, and the build fails with a message naming the file and field. `api` pytest is the single content validator, built so later stories can add rules.
- **Shared-code rules:** UI primitives live in `web/components/ui/` (Button, Notice, IconBadge, LiveRegion) and the shell in `web/components/layout/` (AppShell, Header, TopNav, Footer, DemoBadge). A feature folder never imports another feature (ESLint `no-restricted-imports`). Shared code is built only when a story first needs it, then reused and never copied.
- **Styling:** every DESIGN.md token is a Tailwind v4 `@theme` token: 19 colors, the type ramp, radii, and spacing including `margin-mobile` (20), `reading-width` (640), `page-max` (1200) and `tap-min` (48). Only system font stacks (Georgia serif, system sans, a handwriting stack used only for "du er her"). No component library. Motion is CSS-only and honors `prefers-reduced-motion`.
- **Resilience:** landing and Kilder render fully with `api` stopped. If the status call fails, the page renders without a badge and without an error.
- **Tests:** pytest covers health, status, each error handler, log privacy and content validation. Vitest covers the content loader with a broken fixture. Playwright checks that the start page renders through the rewrite and with `api` stopped.

## UX & Interaction Patterns

- **App shell:** the header has a wordmark linking to `/`, a slot for a context back link, and the DEMO badge. There is no hamburger menu. The desktop TopNav (from 1024 px) takes its items as data. This epic shows Kilder and Om innholdet (`/kilder#om-innholdet`). Later epics add Kurs, Quiz and Felthjelper with lock states. The footer links to Kilder / Om innholdet.
- **DEMO badge:** an ink pill with path-sand text in meta type and full radius, reading "DEMO · uten KI-nøkkel". It appears in the header on every screen in Demo Mode.
- **Notice:** a surface block with a 4 px moss left border, an "i" and meta text. It is static. The landing page uses it for the storage notice.
- **Color rules:** moss is the only action color, with moss-deep for small link text. Ochre always carries ink text or a 2 px ink outline. Signal and stop colors appear only on safety surfaces, never on the landing page or in decoration. Every state color is paired with an icon or a word.
- **Buttons:** primary is moss with on-moss text, and secondary has a 2 px ink border. Both are at least 48 px high with a 12 px radius. One primary action per screen, at the end of the content and never fixed over text.
- **Landing (`/`, S0):** the headline in serif, then how it works (Kurs, Quiz, Felthjelper): a one-column list on phone, three numbered columns on desktop. Then the honest limits and the storage Notice, with the footer link to Kilder / Om innholdet. The reading text stays within 640 px. The final layout puts the stump above the text on phone and the text left with the stump right on desktop, so leave room for it. The Stump, "Start kurset" and the returning-visit state ("Hei igjen.", "Fortsett der du slapp: ring N") come in Epic 2. A lost-progress or version-reset visit looks like a first visit, and the storage Notice explains why.
- **Kilder (`/kilder`, S11):** sources are grouped as in `kilder.md`, with one h1 and one h2 per group. Each title links out and says it opens the source's site, and shows publisher and year. Each entry has a stable anchor `#kilde-<id>` for later Source links. "Om innholdet" is the section `#om-innholdet`.
- **Banned everywhere:** streaks, points, confetti, carousels, swipe gestures, auto-advancing screens and stacked modals.

## Cross-Story Dependencies

- 1.1 sets up the scaffold, lint, tests, `.env.example` and the first README, which every later story extends.
- 1.2 depends on 1.1. Its `/api/status`, the error envelope and the generated `lib/api` client are used by the DEMO badge and by all later api work.
- 1.3 depends on 1.2 for the DEMO badge. Its tokens, `components/ui` and `components/layout` are used by 1.4, 1.5 and every later UI story.
- 1.4 depends on 1.3. It builds the content pipeline, which Epic 2 extends to course, quiz and safety content, and the `#kilde-<id>` anchors that Source links in Epics 2 and 3 point to.
- 1.5 depends on 1.3 (shell, Notice, DEMO badge, tokens) and 1.4 (footer target, content pipeline), and closes the epic with the README update. Epic 2 adds the Stump, "Start kurset", the progress store and returning-visit content to the landing page.
- Docker Compose verification is deferred to issue #29 and Story 6.3.
