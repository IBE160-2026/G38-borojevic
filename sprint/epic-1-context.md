# Epic 1 Context: Felleklar opens: landing, sources and one-command start

<!-- Generated from planning artifacts. Regenerate with compile-epic-context if planning docs change. -->

## Goal

Build a walking skeleton through every layer of Felleklar (Next.js `web`, FastAPI `api`, canonical `content/`). By the end, a user can open the app and see what Felleklar is, how it works and what it will never do, and can read the source list and the "Om innholdet" statement. The assessor can start the whole app with one command, or with two dev commands without Docker, and sees a DEMO badge when there is no AI key. The epic also builds the shared foundation that every later epic reuses: design tokens, `components/ui`, `components/layout`, `lib/content`, `lib/api` and `api/app/core`.

## Stories

- Story 1.1: Start Felleklar with one command
- Story 1.2: Run mode and the wire contract
- Story 1.3: Design tokens, shared UI and the app shell
- Story 1.4: Content pipeline and the Kilder / Om innholdet page
- Story 1.5: Landing page: what Felleklar is and what it is not

## Requirements & Constraints

- **Sources and self-review:** an in-app source list shows each source's title, publisher and year. "Om innholdet" says the content is reviewed by the project owner against sources, not by a certified instructor, that a passed quiz is not a course certificate, and points to formal chainsaw training.
- **Demo Mode:** with no AI key the app starts without error, reports `demo` mode, and shows the DEMO badge on every screen. A missing key never crashes anything.
- **Storage notice:** the landing page says progress is stored only in this browser. There are no accounts.
- **Honest limits on the landing page:** Felleklar certifies no one, never says a tree is safe to fell, never guides a cut in progress, and does not replace a formal course.
- **Voice:** Norwegian bokmål, plain "du", short sentences, no exclamation marks, no "Dessverre"/"Oops". Never use "sertifikat", "godkjent", "klar", "klarert", "trygt" or "OK å felle".
- **Platform:** responsive web, phone 360–1023 px and desktop at 1024 px and up (max 1200). The reading column is at most 640 px. Light mode only. No offline mode.
- **Accessibility floor (every UI story):** everything reachable by Tab in reading order; visible focus (2 px ink outline, 2 px offset); targets at least 48 px; reflow at 200 % text with no sideways scroll; state never shown by color alone; one h1 plus header/main/footer landmarks; link text is meaningful, never "her".
- **Process:** one branch (`story/<N.M>-<name>`) and one PR per story. The FRs are named in commits and PRs. Lint, format and all test suites pass before push. Review findings go into PR comments. The README is updated by the end of the epic: run paths, test commands, folder structure, links to planning docs, and a landing-page screenshot.
- **Docker is not available on the dev machine** (macOS 12). Write `docker-compose.yml` and the Dockerfiles, but build and verify through the no-Docker path. Criteria that need `docker compose up` are tracked in issue #29 and verified later on a machine with Docker.

## Technical Decisions

- **Stack (pinned):** Node 24, Next.js 16.5.1 App Router (from `create-next-app`), React 19.3.1, TypeScript `^5`, Tailwind 4.3.x, zod 4.6.7, openapi-typescript 7.13.0, Vitest 5.1.2, Playwright 1.66.0, Prettier 3.10.2, ESLint with `eslint-config-next` 16.5.1. Python 3.12 via `uv init --package`, FastAPI 0.168.0 `[standard-no-fastapi-cloud-cli]`, Uvicorn 0.56.0, Pydantic 2.14.4, pydantic-settings 2.16.4, pydantic-ai-slim[openrouter] 2.81.0, pytest 9.2.0, ruff 0.17.7. Remove the scaffold's Geist font and raise `@types/node` to `^24`.
- **Run paths:** Compose builds both images with `context: .` so `content/` is in both. `web` is a Next standalone build that rewrites `/api/*` to `API_INTERNAL_URL`, a build-time arg: default `http://localhost:8000`, `http://api:8000` in Compose. `experimental.proxyTimeout` is 50 000 ms. Without Docker, run `npm run dev` in `web/` and `uv run fastapi dev` in `api/`.
- **Config:** only `api` reads `.env`, through pydantic-settings in `api/app/core/settings.py`. `web` has only `API_INTERNAL_URL` and `NEXT_PUBLIC_APP_ENV`. `.env.example` lists `OPENROUTER_API_KEY`, `OPENROUTER_MODEL`, `API_INTERNAL_URL` and `NEXT_PUBLIC_APP_ENV`, each with a comment.
- **api is stateless:** no database, cache or runtime file writes. Logs hold only the request id, mode, route, returned codes, status and latency, never request text.
- **Routes:** `api` has `/api/health` and `/api/status`; `/api/status` returns `{ mode, promptVersion, model | null }`. The mode is chosen once at startup (key set means live, otherwise demo). `PROMPT_VERSION` = 1 is a constant in `api/app/advisor/prompts/__init__.py` with no env override. `web` routes are `/` and `/kilder` in this epic.
- **Wire contract:** Pydantic models are the source, with camelCase on the wire (`alias_generator=to_camel`). `web/lib/api/schema.d.ts` is generated by `npm run gen:api` (openapi-typescript), never hand-edited, and excluded from ESLint and Prettier. `web/lib/api/` is the only place in `web` that calls `api`. Errors use `{ error: { code, message } }` with a closed `ErrorCode` enum in `api/app/core/errors.py`: VALIDATION_FAILED, TOO_MANY_IMAGES, PAYLOAD_TOO_LARGE, UNSUPPORTED_MEDIA_TYPE, IMAGE_HAS_METADATA, UNSAFE_REPLY, UPSTREAM_TIMEOUT, UPSTREAM_ERROR, TURN_LIMIT, INTERNAL.
- **Content is canonical:** code references content by id and never inlines it. `content/sources.json` is `[{ id, title, publisher, date, url }]`, where `id` is the `docs/kilder.md` code. `content/about.md` holds the "Om innholdet" text. A shared `copy-content` script runs as `predev` and `prebuild` and copies `content/` to `web/.content/` and its images to `web/public/content/` (both gitignored). `web/lib/content/` parses with zod, and the build fails with a message naming the file and field. `api` pytest is the single content validator, built so later stories can add rules, and it uses the shared loader in `api/app/core/`.
- **Shared-code rules:** UI primitives go in `web/components/ui/` (Button, Notice, IconBadge, LiveRegion) and the shell in `web/components/layout/` (AppShell, Header, TopNav, Footer, DemoBadge). A feature folder never imports another feature, and ESLint `no-restricted-imports` enforces this. Shared code is built only when first needed, and only the folders a story needs are created.
- **Styling:** every DESIGN.md token is a Tailwind v4 `@theme` token: 19 colors, the type ramp, radii, and spacing including `reading-width`, `page-max` and `tap-min`. System font stacks only (Georgia serif, system sans, handwriting). No component library. Motion is CSS-only and honors `prefers-reduced-motion`.
- **Resilience:** pages render fully with `api` stopped. If the status call fails, render without a badge and without an error.
- **Tests:** pytest covers health, status, each error handler, and a log-privacy check. Vitest uses `passWithNoTests` until its first test (a broken content fixture). Playwright checks that the start page renders through the rewrite and with `api` stopped.

## UX & Interaction Patterns

- **Header:** a wordmark linking to `/`, a slot for a context back link, and the DEMO badge ("DEMO · uten KI-nøkkel", ink pill with sand text). No hamburger menu. The desktop TopNav takes its items as data: this epic shows Kilder and Om innholdet, and later epics add Kurs, Quiz and Felthjelper with lock states. The footer links to Kilder / Om innholdet.
- **Color rules:** moss is the only action color, with moss-deep for small link text. Ochre always carries ink text or an ink outline. Signal and stop colors appear only on safety surfaces. Every state color is paired with an icon or a word.
- **Buttons:** primary is moss and secondary is a 2 px ink border, both at least 48 px high. One primary action per screen, placed at the end of the content.
- **Notice:** a surface block with a 4 px moss left border, an "i" and meta text. The landing page uses it for "Fremgangen lagres bare i denne nettleseren."
- **Landing (`/`):** "Lær å felle et tre, ring for ring.", how it works (Kurs, Quiz, Felthjelper) as a list on phone and three numbered columns on desktop, then the honest limits and the storage notice. The Stump and "Start kurset" come in Epic 2.
- **Kilder (`/kilder`):** sources grouped as in `kilder.md`. Each title is a link that says it opens the source's site, with publisher and year. Each entry has a stable anchor `#kilde-<id>`, which later Source links point to. "Om innholdet" is the section `#om-innholdet`. Headings: one h1, then one h2 per group.

## Cross-Story Dependencies

- 1.1 sets up the scaffold, lint, tests, `.env.example` and the README that every later story extends.
- 1.2 depends on 1.1. Its `/api/status`, the error envelope and the generated `lib/api` client are used by the DEMO badge (1.3) and by all later api work.
- 1.3 depends on 1.2 for the DEMO badge. Its tokens, `components/ui` and `components/layout` are used by 1.4, 1.5 and every later UI story.
- 1.4 depends on 1.3. It builds the content pipeline, which Epic 2 extends to course, quiz and safety content, and the `#kilde-<id>` anchors that Source links in Epic 2 and Epic 3 point to.
- 1.5 depends on 1.3 and 1.4 and closes the epic with the README update. Epic 2 adds the Stump, "Start kurset" and returning-visit content to the landing page.
- Docker Compose verification is deferred to issue #29 and Story 6.3.
