---
title: 'Story 1.1: Start Felleklar with one command'
type: 'feature'
created: '2026-12-13'
status: 'done'
baseline_revision: 'f9b511d9b7ac432b9e9dd490b69e05c08b7983f5'
review_loop_iteration: 0
followup_review_recommended: false
context:
  - '{project-root}/sprint/epic-1-context.md'
  - '{project-root}/docs/architecture/ARCHITECTURE-SPINE.md'
warnings: [oversized]
deferred: []
---

<intent-contract>

## Intent

**Problem:** The repo has only planning docs. The assessor cannot run anything, and every later story needs a `web` + `api` scaffold with lint, format, tests, config and a run guide to build on (DR1, AR1–AR5; no FR).

**Approach:** Scaffold `web/` with `create-next-app@16.5.1` and `api/` with `uv init --package` (Python 3.12), wire `/api/*` from Next to FastAPI through a build-time rewrite, add `GET /api/health`, Docker files for the one-command path, lint/format/test tooling on both sides, `.env.example`, `.gitignore` entries and the README section "Kjøre appen".

## Boundaries & Constraints

**Always:**
- Pinned versions from the Stack table: Next 16.5.1, React 19.3.1, TypeScript `^5`, Tailwind 4.3.x, eslint-config-next 16.5.1, `@types/node` `^24`, Vitest 5.1.2, Playwright 1.66.0, Prettier 3.10.2; Python 3.12, FastAPI 0.168.0 `[standard-no-fastapi-cloud-cli]`, Uvicorn 0.56.0, Pydantic 2.14.4, pytest 9.2.0, ruff 0.17.7.
- `web` rewrites `/api/:path*` to `${API_INTERNAL_URL}/api/:path*`, read once in `next.config.ts` at build time, default `http://localhost:8000`. `output: "standalone"`, `experimental.proxyTimeout: 50_000`.
- Compose builds both images with `context: .`; `web` gets `API_INTERNAL_URL=http://api:8000` as a build arg; `api` reads `.env` only if it exists (`required: false`).
- Geist font removed (system fonts only). `<html lang="nb">`. Page and README copy in Norwegian bokmål; code and spec in English.
- Never read, print or edit `.env`. `.dockerignore` keeps `.env`, `node_modules`, `.next`, `.venv` out of images.

**Never:**
- No folders beyond what this story needs: in `api/` only `app/`, `app/core/`, `tests/`; no `content/`, `features/`, `components/`, `lib/` yet (AR27). No `settings.py`, `/api/status`, error envelope, zod, openapi-typescript, pydantic-settings or pydantic-ai yet (Story 1.2 / Epic 5).
- No Docker, Colima, Lima or QEMU installation; no claim that `docker compose up` was verified.
- No landing-page content (Story 1.5), tokens or shell (Story 1.3).

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Health direct | `GET http://localhost:8000/api/health` | 200 `{"status":"ok"}` | none |
| Health via rewrite | `GET http://localhost:3000/api/health`, both dev servers up | 200 `{"status":"ok"}` | none |
| Start page | `GET http://localhost:3000/` | 200, one `h1` "Felleklar" | renders even if `api` is down |
| Build-time target | build with `API_INTERNAL_URL=http://localhost:8001`, run standalone with `API_INTERNAL_URL=http://localhost:8000` | `/api/health` does not reach the api on 8000; routes-manifest shows 8001 | documented in README (AR2) |
| No `.env` | fresh clone | api starts, Compose does not fail on a missing env file | `env_file.required: false` |

</intent-contract>

## Code Map

- `.gitignore` -- exists; already ignores `node_modules/`, `.next/`, `.venv/`, `.env*` (keeps `.env.example`), `test-results/`, `playwright-report/`. Add `web/.content/` and `web/public/content/`.
- `README.md:22-31` -- section "Kjøre appen" is a placeholder ("Kommer med første story"); replace with the real guide.
- `docs/architecture/ARCHITECTURE-SPINE.md:163-255` -- Conventions, Stack and Structural Seed (read-only source of truth).
- `docs/epics.md:232-265` -- Story 1.1 acceptance criteria (read-only).
- No `web/` or `api/` exists yet; root has no `package.json`.
- Toolchain on this machine: Node 24.20.0, npm 11.19.0, uv 0.13.15, Python 3.12 available through uv. Docker absent (macOS 12).

## Tasks & Acceptance

**Execution:**
- `web/` -- run `npx create-next-app@16.5.1 web --ts --tailwind --eslint --app --no-src-dir --import-alias "@/*" --use-npm` (non-interactive), then pin `@types/node` to `^24` -- scaffold per AR1/Stack.
- `web/app/layout.tsx`, `web/app/page.tsx`, `web/app/globals.css` -- drop Geist imports and font variables, `lang="nb"`, title "Felleklar", page is a minimal `<main><h1>Felleklar</h1>…</main>`; delete unused scaffold SVGs in `web/public/` -- system fonts only.
- `web/next.config.ts` -- `output: "standalone"`, rewrite `/api/:path*` → `${API_INTERNAL_URL ?? "http://localhost:8000"}/api/:path*`, `experimental.proxyTimeout: 50_000`, pin tracing/turbopack root to `web/` if Next infers a wrong workspace root -- AR2.
- `web/package.json`, `web/.prettierrc.json`, `web/.prettierignore`, `web/eslint.config.mjs` -- add Prettier 3.10.2 with `format` / `format:check`; ignore `.next`, `lib/api/schema.d.ts`, reports, lockfile in both Prettier and ESLint -- AR3.
- `web/vitest.config.ts` -- Vitest 5.1.2, `passWithNoTests: true`, exclude `e2e/**`; script `test: vitest run` -- AR4.
- `web/playwright.config.ts`, `web/e2e/start.spec.ts` -- Playwright 1.66.0, `webServer` starts `api` (`uv run fastapi run` in `../api`, port 8000) and `web` (`npm run dev`, port 3000); test asserts `/` shows the h1 and `/api/health` on port 3000 returns 200 `{status:"ok"}`; script `test:e2e: playwright test` -- AR4.
- `api/` -- `uv init --package` with Python 3.12, package dir `app/` (uv_build `module-name = "app"`, `module-root = ""`), `.python-version` 3.12, pinned deps; dev group pytest + ruff; `[tool.fastapi] entrypoint = "app.main:app"` -- AR1/Stack.
- `api/app/__init__.py`, `api/app/core/__init__.py`, `api/app/main.py` -- FastAPI app with `GET /api/health` → `{"status": "ok"}` (Pydantic response model).
- `api/tests/test_health.py` -- pytest with `TestClient` asserting 200 and the exact body.
- `api/Dockerfile`, `web/Dockerfile`, `docker-compose.yml`, `.dockerignore` -- both built from `context: .`; web multi-stage standalone build with `ARG API_INTERNAL_URL`; api on python:3.12-slim with uv; Compose passes `http://api:8000`, publishes 3000 -- AR2.
- `.env.example` -- `OPENROUTER_API_KEY=` , `OPENROUTER_MODEL=`, `API_INTERNAL_URL=http://localhost:8000`, `NEXT_PUBLIC_APP_ENV=local`, each with a one-line comment -- AR5.
- `.gitignore` -- add `web/.content/` and `web/public/content/`.
- `README.md` -- "Kjøre appen": prerequisites, Docker path, no-Docker path, every lint/format/test command, and how the build-time rewrite was verified (AR2); update "Status".

**Acceptance Criteria:**
- Given both dev servers run, when I request `http://localhost:3000/api/health`, then it returns 200 `{"status":"ok"}`.
- Given the repo, when I run `npm run lint`, `npm run format:check`, `npm test`, `npm run test:e2e` in `web/` and `uv run ruff check`, `uv run ruff format --check`, `uv run pytest` in `api/`, then all pass.
- Given `web/package.json` and `api/pyproject.toml`, when I read the pinned versions and grep for Geist, then the versions match the Stack table and no Geist import remains.
- Given `docker-compose.yml` and both Dockerfiles, when I read them, then both use `context: .`, ports 3000/8000 match, and `API_INTERNAL_URL` flows from Compose build arg to `next build`. (Running `docker compose up` is owner-only, deferred to #29.)

## Spec Change Log

## Review Triage Log

## Design Notes

- Dependencies are added when first used (AR27): pydantic-settings comes with `settings.py` in 1.2, zod/openapi-typescript with the client in 1.2, pydantic-ai-slim in Epic 5. The Stack table fixes their versions, not their arrival.
- `content/` does not exist yet, so the Dockerfiles copy only `web/` or `api/`; Story 1.4 adds `COPY content/`. Context `.` is already in place for that.
- AR2 verification: `API_INTERNAL_URL=http://localhost:8001 npm run build`, check `.next/routes-manifest.json`, then start `.next/standalone/server.js` with `API_INTERNAL_URL=http://localhost:8000` while the api runs on 8000. A failing proxy shows the target was fixed at build time.

## Verification

**Commands:**
- `cd web && npm run lint && npm run format:check && npm test && npm run test:e2e` -- expected: all pass
- `cd api && uv run ruff check && uv run ruff format --check && uv run pytest` -- expected: all pass
- `curl -s -w '%{http_code}' http://localhost:3000/api/health` with both dev servers up -- expected: `{"status":"ok"}200`
