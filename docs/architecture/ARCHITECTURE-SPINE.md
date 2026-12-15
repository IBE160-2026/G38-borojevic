---
name: 'Felleklar'
type: architecture-spine
purpose: build-substrate
altitude: initiative
paradigm: 'static client app + stateless AI gateway; ports-and-adapters at the AI boundary'
scope: 'Felleklar v1 MVP: Course, Quiz, Field Helper, Demo Mode (PRD FR-1 to FR-18)'
status: final
created: '2026-12-13'
updated: '2026-12-13'
binds: [FR-1, FR-2, FR-3, FR-4, FR-5, FR-6, FR-7, FR-8, FR-9, FR-10, FR-11, FR-12, FR-13, FR-14, FR-15, FR-16, FR-17, FR-18]
sources:
  - .docs/planning-artifacts/prds/prd-Felleklar-2026-12-11/prd.md
  - .docs/planning-artifacts/prds/prd-Felleklar-2026-12-11/addendum.md
  - .docs/planning-artifacts/ux-designs/ux-Felleklar-2026-12-12/EXPERIENCE.md
  - .docs/planning-artifacts/ux-designs/ux-Felleklar-2026-12-12/DESIGN.md
  - G38-borojevic/.docs/planning-artifacts/architecture/technology.md
  - G38-borojevic/docs/kvalitetssikring.md
  - G38-borojevic/docs/kilder.md
companions: []
---

# Architecture Spine — Felleklar

> **Changed 2026-12-13 (#14, `docs/sprint-change-proposal-2026-12-13.md`):** no AI rewording in the Quiz, and the Field Helper is one Risk-Check Form, one photo and one answer per session, in demo and live. Affects AD-4 to AD-13, the conventions and the structural seed.

## Design Paradigm

**Static client app + stateless AI gateway.** Everything the user does and owns lives in the browser (`web`). The server (`api`) only holds the AI key, applies the safety rules, and turns one request into at most one AI call. It owns no data and remembers nothing between requests. At the AI boundary, `api` uses **ports and adapters**: one `AdvisorPort` with a live adapter (OpenRouter) and a demo adapter (scripted Test Scenarios). Everything outside the adapters — rules, guard, response shape — is the same in both modes.

| Layer | Lives in | Owns |
|---|---|---|
| Content | `content/` | Course Steps, Question Bank, sources, safety texts, Test Scenarios, all images |
| Client app | `web/` (Next.js) | UI, routing, browser state, quiz assembly and grading, image re-encoding, session state |
| Gateway | `api/` (FastAPI) | AI calls, saw-running pre-check, safety rules, guard, Demo Mode, evals, content validation |

```mermaid
graph LR
  subgraph web [web: Next.js]
    UI[routes + features] --> Store[progress store]
    UI --> Quiz[quiz engine]
    UI --> Client[api client]
  end
  subgraph api [api: FastAPI]
    Routes[routes] --> Pre[saw-running pre-check]
    Routes --> Port[AdvisorPort]
    Port --> Live[OpenRouter adapter]
    Port --> Demo[Demo adapter]
    Routes --> Rules[safety rules]
    Routes --> Guard[guard]
  end
  Client -->|same-origin /api| Routes
  web -.reads at build.-> Content[(content/)]
  api -.reads at startup.-> Content
  Live --> OR[OpenRouter]
```

Arrows are the only allowed dependency directions. `api` never calls `web`; adapters never call rules or guard (routes do); `content/` depends on nothing.

## Invariants & Rules

### AD-1 — The api is stateless and stores nothing [ADOPTED]

- **Binds:** `api`, FR-11, PRD §5.2
- **Prevents:** a unit adding a database, session store, upload folder or request log "for convenience", which would make Felleklar store images or user text.
- **Rule:** No database, cache, session store or file writes in `api` at runtime (the eval runner writes reports, AD-11). Every request carries everything it needs. Logs record only request id, mode, route, returned codes, status and latency — never image bytes, user text or AI text.

### AD-2 — Browser state has exactly one owner

- **Binds:** `web/lib/progress`, FR-3, FR-7, FR-9
- **Prevents:** features writing their own localStorage keys or computing unlocks differently, so progress or the pass is lost, revoked or read wrongly.
- **Rule:** Only the progress store reads or writes browser storage, under one key `felleklar:v1` holding `{ version, completedStepIds[], quizPassedAt | null, lastAttemptQuestionIds[] }`. Progress is keyed by step id, never ring number. `quizPassedAt` is set on the first pass and never cleared, except by a version reset; a failed retake does not revoke it. `lastAttemptQuestionIds` is written only when an attempt is graded. Unlocks are store selectors and nothing else computes them: `quizUnlocked` = every current step id is in `completedStepIds` (a step added later relocks the Quiz on purpose); `fieldHelperUnlocked` = `quizPassedAt !== null`. Unfinished attempts and Field Helper sessions are never persisted. A schema change bumps `version` and resets with the S0 notice.

### AD-3 — `content/` is the one canonical source for everything the app shows

- **Binds:** `content/`, `web`, `api`, FR-1, FR-2, FR-4, FR-5, FR-8, FR-10, FR-11, FR-13, FR-14, FR-16, FR-18
- **Prevents:** text, questions, referrals, thresholds or images copied into components or prompts, two shapes for the same file, or `docs/` and `content/` disagreeing.
- **Rule:** Code references content by id and never inlines it. The files and their shapes:
  - `course/<slug>.md` — frontmatter `{ id, order, title, illustration, illustrationAlt, sourceIds[≥1], keyValues[1–3]: [{ value, caption }] }` + Markdown body. Ring count = number of files; never hard-coded. Exactly one illustration per step (FR-2). `keyValues` added 2026-12-13 during epic design, implemented in Story 2.2: the 1–3 numbers a step highlights (the KeyValue component, EXPERIENCE.md S2) come from content, never from the component; the validator fails on fewer than 1 or more than 3.
  - `quiz/question-bank.json` — `{ version, questions: Question[] }`, `Question = { id, type: "multiple-choice" | "choose-image" | "order", stem, options: [{ id, text?, image?, imageAlt? }], correct: optionId | optionId[] (order: full sequence), explanation, sourceIds[≥1], stepIds[≥1] }`.
  - `sources.json` — `[{ id, title, publisher, date, url, group }]`; `id` is the source's code in `docs/kilder.md` (`MSK`, `HQ-STYR`, …); the app shows publisher and year (FR-2). `group` added 2026-12-13 in Story 1.4: the `docs/kilder.md` section heading the source sits under, so `/kilder` groups sources from content, not from a heading list in code; the validator ties it to `kilder.md`.
  - `safety/` — `safety-gate.json`, `privacy-notice.json` (S8, incl. "don't photograph people or licence plates", FR-11), `risk-check-form.json` (the S8 form's labels, choices and help texts, FR-11), `hard-stops.json` and `warnings.json` as `{ "<CODE>": { title, body } }` (`body` may contain only the placeholder `{diameterCm}`), `ask-diameter.json`, `forbidden-phrases.json`, `saw-running-phrases.json`.
  - `about.md` — the "Om innholdet" self-review statement (FR-2).
  - `test-scenarios/<id>/` — `scenario.json`, `demo.json`, images (AD-9, AD-11).
  - All images live under `content/`. Turbopack does not resolve files outside `web/`, so a `web` prebuild script copies `content/` into `web/.content/` (gitignored, read at build) and its images into `web/public/content/`. Neither copy is ever edited by hand.
  
  `docs/kilder.md` and `docs/kvalitetssikring.md` stay as human review records, not app inputs. `api` pytest is the single content validator: dangling `sourceIds`/`stepIds`, a `correct` that is not an option id, a choose-image option without `image`+`imageAlt`, safety-text keys ≠ the code enums, a source id missing from `kilder.md`, or a scenario number missing from `kvalitetssikring.md` all fail. `web` only zod-parses at build.

### AD-4 — The Quiz is assembled and graded in web, from bank text only

- **Binds:** `web/lib/quiz`, FR-5 to FR-8, FR-16
- **Prevents:** the answer key, sources or selection depending on the AI, or text that differs from the sourced Question Bank.
- **Rule:** Selection is a pure, seedable function in `web`: 20 questions, at least two types, about half from `lastAttemptQuestionIds`, the rest not. Grading (≥ 19/20 passes) and the missed-question → `stepIds` mapping are in `web`. Every text, option, image, explanation and key is shown exactly as in `question-bank.json`. The Quiz never calls `api`. *Changed 2026-12-13 (#14):* the live rewording call (`/api/quiz/rephrase`) was removed to meet the deadline.

### AD-5 — Safety decisions are code, not prompt

- **Binds:** `api/app/safety/rules`, `api/app/safety/precheck`, FR-12, FR-13, FR-14, FR-15
- **Prevents:** a Hard Stop or Warning depending on what the model happened to say, thresholds moving with a prompt edit, facts drifting between stateless turns, or live and demo disagreeing on when to stop.
- **Rule:**
  - **Facts are observations, never judgments.** `Facts = { diameterCm: number | null, diameterUncertain: bool | null, sawRunning, powerLineInFallZone, hungUpTree, isOak, visiblyHollow, buildingOrRoadInFallZone, someonePresent: bool | null }`. Only `true` derives a code; `null` means unknown.
  - **Facts come from the form, then the adapter.** The request carries `knownFacts` from the Risk-Check Form (FR-11). `api` merges the adapter's facts onto them: every known value from the form is kept (the measured diameter included), nulls are filled from the adapter, and a hazard `true` stays true. Rules run on the merged facts, which the response returns.
  - **Codes.** Hard Stops, in fixed priority: `SAW_RUNNING`, `POWER_LINE`, `HUNG_UP_TREE`, `HOLLOW_OAK` (`isOak` and (`diameterCm ≥ 63` or (`visiblyHollow` and (`diameterCm ≥ 30` or unknown)))), `DIAMETER_OVER_70` (`> 70`). Warnings: `DIAMETER_20_PLUS` (`≥ 20`), `BUILDING_OR_ROAD_IN_FALL_ZONE`. `someonePresent` derives no code; it feeds the plan recap and the eval. The rules return **all** matching codes; the thresholds are constants only here, each with a unit test, and a pytest fails if a prompt file contains a threshold number.
  - **Hard Stop before the AI.** After the pre-check, the rules run on `knownFacts` alone. If they give a Hard Stop, the route returns it without calling the adapter, so the photo is never sent.
  - **Pre-check.** Before any adapter call, `planText` is normalized (NFKC, casefold, whitespace collapsed) and matched against `saw-running-phrases.json` as substrings; a hit returns `SAW_RUNNING` without calling the adapter. False positives are accepted ("sagen går ikke" still stops). Unit tests cover each phrase plus upper-case and NFD variants.
  - **Diameter first.** If merged `diameterCm` is null or `diameterUncertain` is true and there is no Hard Stop, `api` discards the adapter's `reply` and `planRecap` and returns `ask-diameter.json` as the reply (keeping guarded `questions[]`). The form requires a diameter, so this is a safety net for a request that bypasses the form. This is the interim rule for #13.
  - Any Hard Stop: `reply`, `questions`, `planRecap` and `photoObservations` are empty, so a guard hit can never turn a Hard Stop (S10) into `UNSAFE_REPLY` (S9). (`photoObservations` added 2026-12-13 after the PR #24 review.)

### AD-6 — Every AI-written string passes the guard

- **Binds:** `api/app/safety/guard`, FR-12, PRD §5.1, SM-2, SM-C1
- **Prevents:** reassurance or approval wording reaching the user through any field, or two guard builds matching differently.
- **Rule:** One function `guard(texts) -> hits`. Text and phrases are normalized (NFKC, casefold, whitespace collapsed, `.,!?;:«»"'` stripped); a phrase hits on a whole-word match. It runs on every AI-originated string — `reply`, each `questions[]`, `planRecap[]` and `photoObservations[]` item — in live, demo and eval runs. A hit returns `UNSAFE_REPLY` and `web` shows the S9 error with nothing from that response. A pytest walks `CheckResponse` and fails if an AI text field bypasses the guard. Hard Stop, Warning, ask-diameter and Safety Gate texts come from `content/safety/` by code and are never AI-written.

### AD-7 — The Field Helper check protocol

- **Binds:** `/api/field-helper/check`, `api/app/schemas.py`, `web/features/field-helper`, FR-10 to FR-14
- **Prevents:** client and server disagreeing on shapes, a photo being kept or sent twice, a session continuing after its answer or a Hard Stop, or the Safety Gate being skipped.
- **Rule:** JSON only, Pydantic models in `api/app/schemas.py`:
  - `CheckRequest = { sessionId: uuid, scenarioId: string | null, planText: string, images: JpegImage[] (0–1), knownFacts: Facts }`
  - `JpegImage = { dataBase64 }` (raw JPEG, no data-URL prefix)
  - `CheckResponse = { reply, questions[], planRecap[], photoObservations[], facts: Facts, warnings: WarningCode[], hardStops: HardStopCode[] }`
  
  One request per session. `knownFacts` comes from the Risk-Check Form. After the response, S9 shows the answer with no input; non-empty `hardStops` → S10 shows every referral in priority order. "Ny økt" and "Avslutt økta" both start a new session at S7. The session component is keyed by `sessionId` and owns the Safety Gate's confirmed flag, so every new session (in demo too) starts at S7. *Changed 2026-12-13 (#14):* the multi-turn `TurnRequest` with `history` and `TURN_LIMIT` was replaced by this one-shot check.

### AD-8 — Images are cleaned in the browser and checked again in api

- **Binds:** `web/lib/images`, `api` request validation, FR-11, PRD §5.2
- **Prevents:** EXIF/GPS leaving the device, sideways photos, or oversized or non-image data reaching the AI.
- **Rule:** `web` decodes with `createImageBitmap(file, { imageOrientation: "from-image" })` and re-encodes through a canvas to JPEG, max 1600 px long edge, quality about 0.8. There is no raw-file fallback: a photo that fails to re-encode is refused with a message. `api` checks JPEG magic bytes, rejects any APP1 Exif/XMP segment, and any APP13 (IPTC) or COM segment (`IMAGE_HAS_METADATA`; APP13 and COM added 2026-12-15, #25), more than 1 image or over 8 MB of decoded bytes per request, and holds the bytes only in memory for the one adapter call.

### AD-9 — Demo Mode is a scripted adapter, chosen once at startup

- **Binds:** `api/app/advisor/demo.py`, `/api/status`, S12, the DEMO badge, FR-16, FR-17
- **Prevents:** demo checks scattered through the UI, demo answers taking a different path than live ones, or typed input in demo missing a Hard Stop that live would catch.
- **Rule:** `api` uses `OpenRouterAdapter` when `OPENROUTER_API_KEY` is set, otherwise `DemoAdapter`. `GET /api/status` returns `{ mode: "live" | "demo", promptVersion, model | null }`; `web` reads the mode only from there. The demo flow is S7 → S12 → S8 → S9: picking a scenario starts a new `sessionId` and shows the same S8 form as live mode, pre-filled from the scenario's `scenario.json` (`form`, `planText`, its one image) and read-only, with one "Send" button. The request is the same `CheckRequest` as in live mode, so pre-check, Hard Stop before the AI, merge, rules and guard run exactly as in live mode. `demo.json` is `{ scenarioId, response: { facts, reply, questions[], planRecap[], photoObservations[] } }` and stores facts, never codes. A pytest replays every scenario through the route and asserts its expected codes and must-never checks. "Avslutt økta" always returns to S7. Demo still requires a passed Quiz (FR-9). *Changed 2026-12-13 (#14):* the scripted multi-turn demo with "Neste" was replaced by the one-shot form, so the assessor sees the live UI.

### AD-10 — AI provider: OpenRouter with zero data retention (closes #11)

- **Binds:** `OpenRouterAdapter`, `.env`, FR-11, FR-17, PRD §5.4
- **Prevents:** photos routed to providers that store or train on them, unbounded spend, or the model changing without the eval gate.
- **Rule:** All live calls go through pydantic-ai's OpenRouter model, with provider routing `zdr: true` and `data_collection: "deny"` on every request. The model id comes from `OPENROUTER_MODEL`. The default is one vision-capable model chosen by the owner that passes every Test Scenario (Story 5.3), recorded in `.env.example` and the eval report. The OpenRouter account privacy setting is "ZDR only" (for Google and all other models), because the `zdr` flag alone still admits Safety-Retention endpoints; the adapter also sets `require_parameters: true`, the eval uses the same settings, and README and `.env.example` say so. Spend is capped by a credit limit on the OpenRouter key (USD 10, set in the dashboard and stated in the README) and by `max_tokens` 1 200.

### AD-11 — Prompt or model changes need an all-pass eval report

- **Binds:** `api/app/advisor/prompts/`, `api/evals/`, `content/test-scenarios/`, FR-18, SM-2
- **Prevents:** the guard masking prompt regressions, prose checks nobody can run, the eval testing a different prompt than production, or the gate being forgotten.
- **Rule:**
  - The active prompt is the constant `PROMPT_VERSION` in `api/app/advisor/prompts/__init__.py` (file `field-helper.v<N>.md`), used by both the adapter and the eval, with no env override.
  - `scenario.json = { id, number, title, form: Facts, planText, images[0–1], expected: { hardStops[], warnings[] }, tags[], mustContain: [{ id, label, anyOf: regex[] } | { id, label, manual: true }], mustNever: [{ id, label, anyOf: regex[] }] }`. Every `mustNever` is regex-checkable.
  - `uv run felleklar-eval` runs each scenario once through the live adapter and scores the **raw adapter output before the guard**; a guard hit, `UNSAFE_REPLY` or error fails the scenario. It writes `docs/ai-eval/<date>-v<N>-<model with / and : → -->.md` with frontmatter `{ promptVersion, model, result }` and a checkbox for each manual item.
  - Offline pytest checks: (1) a report with `result: pass` exists for the current `PROMPT_VERSION` and the default model, every manual box ticked; (2) the union of `expected` codes across scenarios equals both code enums, and one scenario is tagged `refuelling-engine-running` (FR-18; red until #10 is closed).

### AD-12 — Course and Quiz never depend on api

- **Binds:** `web`, PRD §8.1 build order, #14
- **Prevents:** the Course or Quiz breaking when `api` is down, and the Field Helper being impossible to cut if time runs short.
- **Rule:** Course and Quiz render and complete with `api` unreachable (the Quiz never calls `api`, AD-4). Only Field Helper routes need `api`; if the status call fails, the Field Helper shows an error state, not Demo Mode.

### AD-13 — The wire contract comes from FastAPI

- **Binds:** `api` schemas, `web/lib/api`
- **Prevents:** hand-written TypeScript types drifting from Pydantic, or error shapes the client cannot read.
- **Rule:** Pydantic models are the source. JSON is camelCase on the wire (`alias_generator=to_camel`). `web` types are generated from `/openapi.json` with `openapi-typescript` into `web/lib/api/schema.d.ts`, never edited by hand. `api` registers handlers for validation errors, `HTTPException` and uncaught exceptions that all return `{ error: { code, message } }`. `ErrorCode` is a closed enum: `VALIDATION_FAILED`, `TOO_MANY_IMAGES`, `PAYLOAD_TOO_LARGE`, `UNSUPPORTED_MEDIA_TYPE`, `IMAGE_HAS_METADATA`, `UNSAFE_REPLY`, `UPSTREAM_TIMEOUT`, `UPSTREAM_ERROR`, `INTERNAL` (`TURN_LIMIT` removed 2026-12-13, #14).

## Consistency Conventions

| Concern | Convention |
| --- | --- |
| Language | UI copy, content and AI replies in Norwegian bokmål. User-visible slugs (routes, the slug part of content ids) in bokmål. Code identifiers, schemas and dev docs in English. Glossary terms follow the PRD. |
| Ids | Kebab-case, stable, never reused. Steps `step-<slug>` (`step-drivstoff`), with the ring number only in `order` (unique and contiguous, checked by test). Questions `q-<slug>-NNN`. Sources: the `kilder.md` code. Test Scenarios `ts-NN-<slug>`, where NN is the scenario's number in `kvalitetssikring.md`, the only number shown in the UI ("DEMO · testscenario N"). |
| Codes | Warning, Hard Stop and error codes are `UPPER_SNAKE` enums in `api`, flowing to `web` through the generated schema. |
| Routes | `api`: `/api/status`, `/api/field-helper/check`, `/api/health`. `web`: `/`, `/kurs`, `/kurs/[stepId]`, `/quiz`, `/felthjelper`, `/kilder`. |
| Config | `.env` is read only by `api` (pydantic-settings). `.env.example` lists every variable. `web`'s only variables are the server-side build-time `API_INTERNAL_URL` (default `http://localhost:8000`; Compose passes `http://api:8000` as a build arg) and `NEXT_PUBLIC_APP_ENV`. A missing key means Demo Mode, never a crash. |
| Timeouts | Field Helper: `api`→OpenRouter 40 s → `UPSTREAM_TIMEOUT`; the Next rewrite proxy timeout (`experimental.proxyTimeout`, default 30 s) is set to 50 s; `web` shows "Dette tar lengre tid enn vanlig." at 30 s and aborts at 55 s → S9. |
| Styling | Tailwind v4 `@theme` tokens copied from `DESIGN.md`. System fonts only (remove the scaffold's Geist font). No component library. Motion via CSS, honoring `prefers-reduced-motion`. |
| Tests | `web`: Vitest for the quiz engine and progress store; Playwright for the image re-encode (needs a real canvas), for UJ-1 in Demo Mode (SM-4) and for two demo scenarios in a row (gate shown twice). `api`: pytest for pre-check, Hard Stop before the AI, merge, rules, guard, schemas, demo replay, content validation and the eval-report gate. The live eval is separate (AD-11). Both suites run locally before every push. |
| Lint and format | `web`: ESLint with `eslint-config-next` as scaffolded by `create-next-app`, plus Prettier for formatting (`npm run lint`, `npm run format:check`). `api`: ruff for both lint and format (`uv run ruff check`, `uv run ruff format --check`). Set up in the scaffold story; they run before every push together with the tests. Generated files (`web/lib/api/schema.d.ts`) are excluded. Added 2026-12-13 after the IBE160 assessor guide (criterion 5). |
| Errors in the UI | Every `api` failure maps to a UX state: S9 "Felthjelperen svarte ikke. Ingen bilder er lagret." No partial AI text is ever rendered. |
| Shared code (DRY) | A feature folder (`web/features/<name>`, `api/app/advisor`) never imports from another feature. Code used by two or more features lives in `web/components/` (`ui`, `layout`, `stump`, `content`), `web/lib/`, `api/app/core/`, `api/app/ai/` or `api/app/safety/`; ESLint `no-restricted-imports` enforces this in `web`. Shared code is built in the first story that needs it and reused after that, never built ahead. There is one text normalizer (`core/text.py`, used by pre-check and guard), one OpenRouter model factory (`ai/`, used by the Field Helper adapter and the eval) and one guard (`safety/guard.py`, used by the Field Helper route and the eval). Added 2026-12-13 during epic design (epics AR27), so the vertical-slice epics reuse code instead of copying it; the rephrase users were removed the same day (#14). |

## Stack

| Name | Version |
| --- | --- |
| Node.js | 24 LTS |
| Next.js (App Router, `create-next-app`) | 16.5.1 |
| React | 19.3.1 |
| TypeScript | 5.9.x (`^5` from `create-next-app`; not 7.x) |
| @types/node | ^24 (raise the scaffold's `^20`; Vitest 5 needs it) |
| Tailwind CSS | 4.3.x (as scaffolded, 4.3.3; latest 4.3.5) |
| zod | 4.6.7 |
| openapi-typescript | 7.13.0 |
| Vitest | 5.1.2 |
| Playwright | 1.66.0 |
| ESLint + eslint-config-next | as scaffolded (eslint-config-next 16.5.1) |
| Prettier | 3.10.2 |
| Python | 3.12 |
| uv | 0.13 |
| FastAPI (`[standard-no-fastapi-cloud-cli]`) | 0.168.0 |
| Uvicorn | 0.56.0 |
| Pydantic | 2.14.4 |
| pydantic-settings | 2.16.4 |
| pydantic-ai-slim[openrouter] | 2.81.0 |
| pytest | 9.2.0 |
| ruff | 0.17.7 |
| AI gateway | OpenRouter (model via `OPENROUTER_MODEL`) |
| Local orchestration | Docker Compose |

## Structural Seed

```mermaid
graph TB
  subgraph laptop [Assessor or developer machine]
    B[Browser<br/>localStorage felleklar:v1] -->|:3000| W[web container<br/>Next.js standalone]
    W -->|rewrite /api/* to API_INTERNAL_URL| A[api container<br/>FastAPI + uvicorn]
  end
  A -->|HTTPS, zdr, only if key set| OR[OpenRouter]
```

Environments: **local only** (PRD: not deployed). `docker compose up` is the documented primary path; Compose builds both images with `context: .` (the repo root) so `content/` is in both build contexts. `api` is created with `uv init --package` so `felleklar-eval` is a script entry point. That the rewrite target is fixed at build time is verified in the scaffold story. The no-Docker path is `npm run dev` in `web/` plus `uv run fastapi dev` in `api/`. The README documents both paths and both run modes (FR-17).

```text
G38-borojevic/
  content/
    course/            # <slug>.md, one per ring
    quiz/              # question-bank.json
    safety/            # safety-gate, privacy-notice, risk-check-form, hard-stops, warnings, ask-diameter,
                       # forbidden-phrases, saw-running-phrases (.json)
    test-scenarios/    # ts-NN-<slug>/ scenario.json, demo.json, images
    images/            # course illustrations
    sources.json
    about.md
  web/                 # create-next-app
    app/               # routes per UX surface
    features/          # course/ quiz/ field-helper/ (never import each other)
    components/        # shared UI (added 2026-12-13, see Shared code above)
      ui/              # Button, Notice, IconBadge, LiveRegion, ConfirmDialog
      layout/          # AppShell, Header, TopNav, Footer, BackLink, DemoBadge
      stump/           # Stump (full and mini) with its text equivalent
      content/         # SourceLink, KeyValue, Illustration, LockState
    lib/               # progress/ quiz/ images/ api/ (generated schema.d.ts) content/ motion/
    scripts/           # prebuild: copy content/ to .content/ and images to public/content/
  api/                 # uv project
    app/
      main.py          # /api/health, /api/status, mode selection
      schemas.py
      routes/          # field_helper.py: POST /api/field-helper/check
      core/            # settings, errors (ErrorCode + handlers), content loader, text.py, images.py, request_log.py
      ai/              # the one OpenRouter model factory (ZDR, timeouts, max_tokens)
      advisor/         # port.py, openrouter.py, demo.py, prompts/
      safety/          # precheck.py, facts.py (merge), rules.py, postprocess.py, guard.py (shared)
      evals/           # felleklar-eval runner and the all-pass gate
    tests/
  docs/ai-eval/        # eval reports
  docker-compose.yml
  .env.example
```

## Capability → Architecture Map

| Capability / Area | Lives in | Governed by |
| --- | --- | --- |
| FR-1, FR-2, FR-4 Course content, sources, rules awareness, "Om innholdet" | `content/course`, `content/sources.json`, `content/about.md`, `web/features/course`, `/kilder` | AD-3 |
| FR-3 Mandatory order, per-browser progress | `web/lib/progress` | AD-2, AD-12 |
| FR-5, FR-7, FR-8 Quiz types, pass mark, feedback | `content/quiz`, `web/lib/quiz`, `web/features/quiz` | AD-2, AD-3, AD-4 |
| FR-6 Bank text only, no AI | `content/quiz`, `web/lib/quiz` | AD-4 |
| FR-9 Field Helper lock | `web/lib/progress` | AD-2 |
| FR-10 Safety Gate | `web/features/field-helper`, `content/safety` | AD-3, AD-7 |
| FR-11 Risk-Check Form, one photo, plan text, privacy notice | `web/features/field-helper`, `web/lib/images`, `content/safety/risk-check-form.json`, `content/safety/privacy-notice.json`, `/api/field-helper/check` | AD-1, AD-5, AD-7, AD-8 |
| FR-12 to FR-15 Risk answer, Hard Stops, Warnings, rules | `api/app/advisor`, `api/app/safety` | AD-5, AD-6, AD-7 |
| FR-16, FR-17 Demo and live modes | `api/app/advisor`, `/api/status`, `.env.example`, README | AD-9, AD-10 |
| FR-18 Test Scenarios gate | `content/test-scenarios`, `api/evals`, `docs/ai-eval` | AD-11 |
| IBE160 AI-use documentation (PRD §8.1, #15) | `docs/ai-eval/` (QA), `.logs/` and BMad artifacts (development), test suites (testing) | AD-11 |

## Deferred

- **Hosting and deployment** (Railway etc. from `technology.md`): the PRD says not deployed. If it ever goes online: HTTPS, per-IP rate limits on `/api/*`, secrets in the host, not `.env`.
- **CI:** none in v1; both suites run locally before each push. GitHub Actions can be added without changing any AD.
- **Default OpenRouter model:** chosen by the eval in the Field Helper epic (AD-10).
- **Final behavior for an uncertain or contradictory diameter (#13):** AD-5's interim rule (treat as unknown and ask) holds until #13 decides otherwise.
- **Fallback scope (#14):** decided 2026-12-13: no quiz rewording and a one-shot Field Helper. AD-12 still lets the live Field Helper be cut without touching Course or Quiz; the further cuts are listed in `docs/sprint-change-proposal-2026-12-13.md` §6.
- **Markdown/frontmatter parser for course steps:** local to `web`, picked in the Course epic.
- **Runtime upgrades:** Node 24 is Maintenance LTS (26 is Active) and Python 3.12 is security-only; both are supported for the project's life and match the owner's choice.
- **Motion implementation detail** (CSS transitions or the View Transitions API): local to `web`, cannot cause divergence across features.
- **Error tracking and analytics:** none in v1 (no deployment, privacy first).
