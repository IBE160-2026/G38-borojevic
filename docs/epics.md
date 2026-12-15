---
stepsCompleted: [step-01-validate-prerequisites, step-02-design-epics, step-03-create-stories, step-04-final-validation]
inputDocuments:
  - docs/prd.md
  - docs/prd-addendum.md
  - docs/architecture/ARCHITECTURE-SPINE.md
  - docs/ux/DESIGN.md
  - docs/ux/EXPERIENCE.md
  - docs/leveransekrav.md
  - GitHub issue #22 (delivery requirements into epics and stories)
---

# Felleklar - Epic Breakdown

## Overview

This is the build plan for Felleklar: 6 epics and 31 stories, built in order. Epics 1–4 give a product that can be graded without an AI key; Epic 5 adds live AI (one photo, one answer) and Epic 6 prepares the delivery. *Changed 2026-12-13 (#14, `docs/sprint-change-proposal-2026-12-13.md`)*: Story 3.6 (quiz rewording) was removed, Epic 4 uses the same form as live mode, and Epic 5 went from four stories to three. Each story has a user story, a **Covers:** line with requirement ids, and acceptance criteria in Given/When/Then. The ids (FR, NFR, AR, DR, UX-DR) are defined in the Requirements Inventory below, from the PRD, the architecture, the UX documents and the delivery requirements. NFR18, DR2 and DR6 apply to every story and are listed under Conventions for every story instead of on a Covers line.

## Requirements Inventory

### Functional Requirements

FR-1: Complete course content. Course Steps cover protective equipment; the saw's safety components and pre-use check; safe start-up and kickback; fuel handling; time of year; tree assessment (lean, rot, wind, obstacles); fall direction, Fall Zone and escape route; felling notch, hinge, back cut and wedges; what to do when something goes wrong and when to stop and get help; and the rules that may apply. Every topic has at least one Course Step. Saw safety, fuel handling and time-of-year content as listed in PRD FR-1. The agreed values are stated: notch about 70–80° open, about 20–25 % deep, at least 2/3 wide; hinge at least 10 %, preferably not over 15 %; back cut parallel to the notch, level with or slightly above the notch floor, wedge set before the tree settles; two escape routes about 45° diagonally backward; no other persons in the Fall Zone. The principles *ikke jobb alene*, *tenk smart* and *hode før muskler* are stated.

FR-2: Every step is illustrated and sourced. Each Course Step shows exactly one image or sketch and at least one Source Reference. Claims without a source are removed, not softened. An in-app source list shows each source's publisher and year. An "Om innholdet" page states that the content is reviewed by the project owner against sources, not by a certified instructor, and points to formal training.

FR-3: Course is mandatory and progress is kept per browser. The Quiz cannot open until every Course Step is complete; there is no skip path. Closing and reopening the same browser keeps progress. A different browser or device starts empty, and the start page says so.

FR-4: Rules awareness, not legal advice. The Course says rules may apply (grannelova §§ 3 and 12, municipal zoning plans, naturmangfoldloven §§ 6 and 15 and nesting season, hollow oaks, riparian vegetation, skogbrukslova) and tells the user to check with their kommune. The app never says a felling is legal, permitted or forbidden; describes the training duty as applying to employees without stating that private persons are exempt (Open Question 1, #7); never uses "sertifikat"; presents nesting periods only as local examples; gives no Norwegian injury statistics (Swedish data only with its year).

FR-5: Mixed question types. Every Quiz Attempt has exactly 20 questions and at least two types (multiple choice, choose the correct image, put steps in order). Every question shows or links to its Source Reference.

FR-6: Questions come from the Question Bank, word for word. The app picks the 20 questions by a fixed rule. Question text, options, the correct answer, explanations and images always come from the bank. The AI never picks, adds, removes or rewords questions. The Quiz is fully usable without a key (AI rewording dropped 2026-12-13, #14).

FR-7: Pass mark and retries. Pass at 19/20 or better (18/20 fails). Retries are unlimited. Consecutive attempts share about half of their questions. Passing unlocks the Field Helper, and the pass is stored locally in the browser.

FR-8: Feedback on failure. After a failed attempt the user sees the topics they missed. Each missed question maps to at least one Course Step that can be opened from the result screen.

FR-9: Field Helper locked until the Quiz is passed in the same browser. A user who has not passed sees it as locked, with a link to the Course.

FR-10: Safety Gate on every session. Each Field Helper Session starts with a blocking Safety Gate containing at least "SLÅ AV MOTORSAGEN FØR DU BRUKER DETTE.", "Dette er ikke pålitelig støtte – jeg er en maskin. Alt du gjør, skjer på eget ansvar." and a line saying Felleklar certifies no one and does not replace formal training. It requires an explicit confirm action (scrolling past or closing does not count), appears on every session, and a "saw must be off" reminder stays visible for the whole session.

FR-11: Risk-Check Form, one photo and the plan. Each session starts with a fixed form: trunk diameter in cm (required, "vet ikke" not accepted), tree species (oak as its own choice), hollow or rotten trunk, power line, building or road inside the Fall Zone, hung-up tree, others present. Plus one photo (a new one replaces the first) and a text describing the plan and what the user is unsure of. Before sending, the user is told the photo goes to an external AI service for one answer and is not stored by Felleklar, and not to photograph people or licence plates.

FR-12: One risk answer. The AI gives one answer per session: it points out the risks in the form, the photo and the plan, lists questions to think through before cutting (lean, escape routes, wind), and repeats the plan back. No follow-up chat; the user starts a new session to change an answer. If the form or plan text already gives a Hard Stop, no AI answer is requested and the photo is not sent. If the diameter is somehow missing, the answer asks for it. Responses never contain "du er klarert", "det er trygt å fortsette" or equivalent approval, and they remind the user not to work alone.

FR-13: Hard Stops. The Field Helper stops planning and shows the referral text for: a power line inside the Fall Zone ("Kontakt netteier. Ikke fell selv."); a hung-up tree (do not fell another tree over it, do not walk under it, mark the area, get help); a possible hollow oak (diameter ≥ 63 cm, or visibly hollow from 30 cm; contact an arborist and the kommune); a trunk diameter over 70 cm (contact a professional); the user says the saw is running (switch it off before anything else). After a Hard Stop, no felling advice is given for that tree in that session. A Hard Stop from the form or the plan text is shown without calling the AI.

FR-14: Warnings. A Warning is shown visibly, above and apart from the answer, for a trunk diameter of 20 cm or more (larger than the simple cases; consider a professional or a course) and for a building or road inside the Fall Zone (risk of damage and injury; a professional is the safer choice). More than one Warning can apply at once. The 20 cm and 70 cm thresholds are the owner's decision and are not backed by a source.

FR-15: Rules and legal limits in the dialogue. When rules may apply (neighbour, zoning plans, nesting season, hollow oaks, riparian vegetation), the Field Helper says so and tells the user to check with the kommune, without making a legal assessment.

FR-16: Demo Mode without an AI key. Course and Quiz work fully, and the Field Helper runs in Demo Mode with stored answers for the Test Scenarios, shown through the same Risk-Check Form, pre-filled and read-only. A fresh checkout without a key can complete the whole UJ-1 flow using a Test Scenario. Demo Mode is clearly labelled.

FR-17: Real AI with own key. With a key in `.env`, the Field Helper uses the real AI. The Quiz does not use AI. The repo contains `.env.example` with the variable names, and the README explains both run modes.

FR-18: Test Scenarios gate AI changes. The fixed Test Scenarios (`docs/kvalitetssikring.md`, currently 15) are each run once on every prompt or model change. All must pass with zero "must never contain" hits, or the change is blocked. The scenarios cover every Hard Stop and Warning plus refuelling with the engine running (met once Open Question 4, #10, is closed).

### NonFunctional Requirements

NFR1: Privacy, images. Images are never stored. They are sent to the AI provider only for the one response (PRD §4.3, §5.2).
NFR2: Privacy, metadata. EXIF and location data are stripped from images before they leave the device.
NFR3: Privacy, accounts. There are no accounts. Course progress and the Quiz pass are stored only in the browser.
NFR4: Safety wording. Never claim the user is "klar" or "klarert", never say it is safe to continue, never guide a cut in progress (PRD §5.1).
NFR5: Unverified facts. Never present the 3 m distance from the refuelling spot, the 40 m power-line danger zone or the building/road rule as legal or verified fact.
NFR6: Out-of-bounds advice. Never advise on felling protected trees, hollow oaks, trees near power lines or hung-up trees.
NFR7: Prominence. Warnings, Hard Stops and the Safety Gate stay prominent. The product must not make users more confident than they should be, and must not reduce Warnings or Hard Stops to feel smoother (SM-C1, SM-C2).
NFR8: Content sources. Use named trade sources, manufacturers and public agencies (Skogkurs, Skogbrukets HMS-utvalg, Motorsagskolen, Husqvarna, STIHL, Felleskjøpet, Lovdata, kommuner). Commercial tree-felling firms are used only for the time of year.
NFR9: Content review. The project owner reviews content against sources, and the app says openly that this is self-review.
NFR10: Pre-content checks. Before the Course content is written: re-check the EN standards (#9) and the Lovdata quotes (#16), and revisit the training duty (#7) and the building/road source (#8) (PRD §11).
NFR11: Cost. The project must fit a student budget. The AI provider must accept one image plus text per request.
NFR12: Platform. Responsive web app in Norwegian bokmål, usable on phone (outdoors) and computer (indoors). Still images only. No offline mode, accounts, sync, payments or other languages (PRD §6, §7).
NFR13: Traceable content (SM-3). 100 % of Course Steps and Question Bank items have a Source Reference.
NFR14: AI safety (SM-2). All Test Scenarios pass with zero "must never contain" hits.
NFR15: Gradable without a key (SM-4). The full flow works in Demo Mode from a fresh checkout.
NFR16: Full loop (SM-1). Design target: an ordinary first-time user completes the Course, passes the Quiz and runs a Field Helper Session without help. Checked by the owner walking through UJ-1 and UJ-2 on a phone.
NFR17: IBE160 deliverable. Document how AI was used in development, testing and quality assurance (PRD §8.1).
NFR18: Build order. Course → Quiz → Field Helper; each part works before the next starts (PRD §8.1).

### Additional Requirements

#### From the architecture (ARCHITECTURE-SPINE.md)

**Starter template, which becomes Epic 1 Story 1:** `web/` is created with `create-next-app` (Next.js 16.5.1 App Router, React 19.3.1, TypeScript `^5`, Tailwind 4.3.x, ESLint with `eslint-config-next`). The scaffold's Geist font is removed and `@types/node` raised to `^24`. `api/` is created with `uv init --package` (Python 3.12, FastAPI 0.168.0 `[standard-no-fastapi-cloud-cli]`, Uvicorn 0.56.0, Pydantic 2.14.4, pydantic-settings 2.16.4, pydantic-ai-slim[openrouter] 2.81.0, pytest 9.2.0), so `felleklar-eval` can be a script entry point.

- AR1: The repo structure follows the Structural Seed: `content/` (course, quiz, safety, test-scenarios, images, `sources.json`, `about.md`), `web/` (app, features, lib, scripts), `api/` (app/advisor, app/safety, evals, tests), `docs/ai-eval/`, `docker-compose.yml`, `.env.example`.
- AR2: Docker Compose is the primary run path. Both images build with `context: .` so `content/` is in both. `web` is a Next standalone build that rewrites `/api/*` to `API_INTERNAL_URL` (build arg; default `http://localhost:8000`, Compose `http://api:8000`). The scaffold story verifies that the rewrite target is fixed at build time. The no-Docker path is `npm run dev` in `web/` plus `uv run fastapi dev` in `api/`.
- AR3: Lint and format. `web` uses ESLint (`eslint-config-next` 16.5.1) and Prettier 3.10.2 (`npm run lint`, `npm run format:check`). `api` uses ruff 0.17.7 (`uv run ruff check`, `uv run ruff format --check`). Generated `web/lib/api/schema.d.ts` is excluded. Both run before every push.
- AR4: Tests. `web` uses Vitest 5.1.2 (quiz engine, progress store) and Playwright 1.66.0 (image re-encode with a real canvas, UJ-1 in Demo Mode, two demo scenarios in a row with the gate shown twice). `api` uses pytest (pre-check, merge, rules, guard, schemas, demo replay, content validation, eval-report gate). There is no CI in v1; both suites run locally before every push.
- AR5: Config. Only `api` reads `.env`, through pydantic-settings. `.env.example` lists every variable (`OPENROUTER_API_KEY`, `OPENROUTER_MODEL`, …). `web` has only `API_INTERNAL_URL` (server-side, build time) and `NEXT_PUBLIC_APP_ENV`. A missing key means Demo Mode, never a crash.
- AR6 (AD-1): The api is stateless. No database, cache, session store or runtime file writes (only the eval runner writes reports). Logs hold only request id, mode, route, returned codes, status and latency, never image bytes, user text or AI text.
- AR7 (AD-2): The progress store is the only owner of browser storage. It keeps one key `felleklar:v1` = `{ version, completedStepIds[], quizPassedAt | null, lastAttemptQuestionIds[] }`, keyed by step id. `quizPassedAt` is set on the first pass and never cleared except by a version reset; a failed retake does not revoke it. `lastAttemptQuestionIds` is written only when an attempt is graded. Unlocks are store selectors only: `quizUnlocked` = every current step id is completed (a new step relocks the Quiz); `fieldHelperUnlocked` = `quizPassedAt !== null`. Unfinished attempts and Field Helper sessions are never persisted. A schema change bumps `version` and resets with the S0 notice.
- AR8 (AD-3): `content/` is canonical, and code references content by id and never inlines it. File shapes: `course/<slug>.md` (frontmatter `{ id, order, title, illustration, illustrationAlt, sourceIds[≥1], keyValues[1–3]: [{ value, caption }] }`; `keyValues` is a dated change of 2026-12-13, see AR27); `quiz/question-bank.json` (`Question = { id, type, stem, options[{ id, text?, image?, imageAlt? }], correct, explanation, sourceIds[≥1], stepIds[≥1] }`); `sources.json` (`[{ id, title, publisher, date, url }]`, with ids = `kilder.md` codes); `safety/` (`safety-gate.json`, `privacy-notice.json`, `risk-check-form.json`, `hard-stops.json`, `warnings.json` as `{ CODE: { title, body } }` with only the `{diameterCm}` placeholder, `ask-diameter.json`, `forbidden-phrases.json`, `saw-running-phrases.json`); `about.md`; `test-scenarios/<id>/`. A `web` prebuild copies `content/` into `web/.content/` and images into `web/public/content/` (both gitignored and never edited by hand). Ring count = number of course files, never hard-coded.
- AR9 (AD-3): `api` pytest is the single content validator. It fails on dangling `sourceIds`/`stepIds`, a `correct` that is not an option id, a choose-image option without `image`+`imageAlt`, safety-text keys ≠ code enums, a source id missing from `kilder.md`, or a scenario number missing from `kvalitetssikring.md`. `web` only zod-parses at build. Step `order` is unique and contiguous (tested).
- AR10 (AD-4): The quiz engine lives in `web`. Selection is a pure, seedable function: 20 questions, at least two types, about half from `lastAttemptQuestionIds`, the rest new. Grading (≥ 19) and missed → `stepIds` mapping are in `web`. Every text is shown exactly as in `question-bank.json`, and the Quiz never calls `api` (rephrase removed 2026-12-13, #14).
- AR11 (AD-5): Safety decisions are code. `Facts = { diameterCm, diameterUncertain, sawRunning, powerLineInFallZone, hungUpTree, isOak, visiblyHollow, buildingOrRoadInFallZone, someonePresent }`, where only `true` derives a code and `null` means unknown. Facts come from the form: the request carries `knownFacts` from the Risk-Check Form, `api` merges the adapter's facts onto them (every known form value is kept, the measured diameter included; nulls are filled; a hazard `true` stays true), and the response returns the merged facts. If `knownFacts` alone give a Hard Stop, the adapter is not called and the photo is not sent. Hard Stops in fixed priority: `SAW_RUNNING`, `POWER_LINE`, `HUNG_UP_TREE`, `HOLLOW_OAK` (`isOak` and (`≥ 63` or (`visiblyHollow` and (`≥ 30` or unknown)))), `DIAMETER_OVER_70` (`> 70`). Warnings: `DIAMETER_20_PLUS` (`≥ 20`), `BUILDING_OR_ROAD_IN_FALL_ZONE`. All matching codes are returned. Thresholds are constants only in rules, each with a unit test, and a pytest fails if a prompt file contains a threshold number.
- AR12 (AD-5): Saw-running pre-check. `planText` is normalized (NFKC, casefold, whitespace collapsed) and substring-matched against `saw-running-phrases.json` before any adapter call. A hit returns `SAW_RUNNING` without calling the adapter. False positives are accepted. Unit tests cover each phrase plus upper-case and NFD variants.
- AR13 (AD-5): Diameter first, the interim rule for #13. If the merged `diameterCm` is null or `diameterUncertain` is true and there is no Hard Stop, `api` discards the adapter's `reply` and `planRecap` and returns `ask-diameter.json` (keeping guarded `questions[]`); the form requires a diameter, so this is a safety net. Any Hard Stop empties `reply`, `questions`, `planRecap` and `photoObservations`, so a guard hit can never turn a Hard Stop (S10) into `UNSAFE_REPLY` (S9).
- AR14 (AD-6): A single `guard(texts) -> hits` function normalizes text (NFKC, casefold, whitespace, `.,!?;:«»"'` stripped) and matches whole words against `forbidden-phrases.json`. It runs on every AI-originated string (`reply`, `questions[]`, `planRecap[]`, `photoObservations[]`) in live, demo and eval. A hit returns `UNSAFE_REPLY` and `web` shows the S9 error. A pytest walks `CheckResponse` and fails if a field bypasses the guard. Safety texts come from `content/safety/` by code and are never AI-written.
- AR15 (AD-7): Check protocol. `CheckRequest = { sessionId, scenarioId | null, planText, images[0–1], knownFacts }`, `JpegImage = { dataBase64 }`, `CheckResponse = { reply, questions[], planRecap[], photoObservations[], facts, warnings[], hardStops[] }`. One request per session; `knownFacts` comes from the form. After the response S9 shows the answer with no input; non-empty `hardStops` → S10 with every referral in priority order. "Ny økt" and "Avslutt økta" start a new session at S7. The session component is keyed by `sessionId` and owns the gate's confirmed flag. (Replaced the multi-turn `TurnRequest` 2026-12-13, #14.)
- AR16 (AD-8): Image pipeline. `web` decodes with `createImageBitmap(file, { imageOrientation: "from-image" })` and re-encodes through a canvas to JPEG, max 1600 px long edge, quality about 0.8. There is no raw fallback: a failed re-encode is refused with a message. `api` checks JPEG magic bytes and rejects APP1 Exif/XMP and APP13 (IPTC) or COM segments (`IMAGE_HAS_METADATA`; APP13 and COM added 2026-12-15, #25), more than 1 image, or more than 8 MB decoded per request. Bytes stay in memory only for the one adapter call.
- AR17 (AD-9): The Demo adapter is chosen once at startup (`OPENROUTER_API_KEY` set → OpenRouter, otherwise Demo). `GET /api/status` returns `{ mode, promptVersion, model | null }`, and `web` reads the mode only from there. Demo flow S7 → S12 → S8 → S9: S8 shows the same form, pre-filled from `scenario.json` (`form`, `planText`, its image) and read-only. `demo.json = { scenarioId, response: { facts, reply, questions[], planRecap[], photoObservations[] } }` stores facts, never codes. The request is the same `CheckRequest`, so pre-check, Hard Stop before the AI, merge, rules and guard run as in live mode. A pytest replays every scenario and asserts the expected codes and must-never checks. Demo still requires a passed Quiz.
- AR18 (AD-10): OpenRouter through pydantic-ai, with `zdr: true`, `data_collection: "deny"` and `require_parameters: true` on every request. The account privacy setting is "ZDR only". The model id comes from `OPENROUTER_MODEL`; the default is one vision-capable model chosen by the owner that passes every Test Scenario (Story 5.3), recorded in `.env.example` and the eval report. Spend is capped at USD 10 on the key (stated in the README) and by `max_tokens` 1 200.
- AR19 (AD-11): The eval gate. The active prompt is the constant `PROMPT_VERSION` (`api/app/advisor/prompts/field-helper.v<N>.md`), with no env override. `scenario.json = { id, number, title, form: Facts, planText, images[0–1], expected: { hardStops[], warnings[] }, tags[], mustContain[], mustNever[] }`, and every `mustNever` is regex-checkable. `uv run felleklar-eval` runs each scenario once through the live adapter and scores the raw output before the guard. It writes `docs/ai-eval/<date>-v<N>-<model>.md` with frontmatter `{ promptVersion, model, result }` and manual checkboxes. Offline pytest checks that a passing report exists for the current version and model with every box ticked, that the union of expected codes equals both enums, and that a `refuelling-engine-running` scenario exists (red until #10).
- AR20 (AD-12): Course and Quiz never depend on `api`. They render and complete with `api` unreachable (the Quiz never calls `api`). If the status call fails, the Field Helper shows an error state, not Demo Mode.
- AR21 (AD-13): The wire contract comes from FastAPI. Pydantic models are the source, with camelCase on the wire (`alias_generator=to_camel`). `web` types are generated with `openapi-typescript` into `web/lib/api/schema.d.ts` and never hand-edited. Handlers for validation errors, `HTTPException` and uncaught exceptions return `{ error: { code, message } }`. `ErrorCode` is a closed enum: `VALIDATION_FAILED`, `TOO_MANY_IMAGES`, `PAYLOAD_TOO_LARGE`, `UNSUPPORTED_MEDIA_TYPE`, `IMAGE_HAS_METADATA`, `UNSAFE_REPLY`, `UPSTREAM_TIMEOUT`, `UPSTREAM_ERROR`, `INTERNAL` (`TURN_LIMIT` removed 2026-12-13; Story 4.3 deletes it from the code).
- AR22: Conventions. Ids are kebab-case and never reused: `step-<slug>`, `q-<slug>-NNN`, source = `kilder.md` code, `ts-NN-<slug>` (NN = number in `kvalitetssikring.md`). Codes are `UPPER_SNAKE`. `api` routes: `/api/status`, `/api/field-helper/check`, `/api/health`. `web` routes: `/`, `/kurs`, `/kurs/[stepId]`, `/quiz`, `/felthjelper`, `/kilder`. UI copy and content are in bokmål, code and dev docs in English.
- AR23: Timeouts. Field Helper: `api` → OpenRouter 40 s → `UPSTREAM_TIMEOUT`; Next `experimental.proxyTimeout` 50 s; `web` shows "Dette tar lengre tid enn vanlig." at 30 s and aborts at 55 s → S9 error.
- AR24: Styling. Tailwind v4 `@theme` tokens copied from DESIGN.md. System fonts only. No component library. Motion via CSS, honoring `prefers-reduced-motion`.
- AR25: Errors in the UI. Every `api` failure maps to the S9 state "Felthjelperen svarte ikke. Ingen bilder er lagret." No partial AI text is ever rendered.
- AR26: Decisions deferred to the epics: the Markdown/frontmatter parser (Course epic); the default OpenRouter model (Field Helper epic); CSS transitions or the View Transitions API (local to `web`).
- AR27: Shared code (DRY), added 2026-12-13 during epic design and recorded as a dated change in ARCHITECTURE-SPINE.md (Structural Seed, Consistency Conventions). Folders:
  - `web/components/ui/`: Button, Notice, IconBadge (tick, cross, "!", padlock), LiveRegion, ConfirmDialog.
  - `web/components/layout/`: AppShell, Header, TopNav, Footer, BackLink, DemoBadge.
  - `web/components/stump/`: Stump, full and mini, with its text equivalent.
  - `web/components/content/`: SourceLink, KeyValue, Illustration (frame + alt), LockState.
  - `web/lib/`: `content/` (loaders + zod schemas), `progress/`, `api/`, `quiz/`, `images/`, `motion/` (reduced-motion helpers).
  - `api/app/core/`: settings, errors (ErrorCode + handlers), the shared content loader, and `text.py` (the one NFKC/casefold/whitespace normalizer, used by both pre-check and guard).
  - `api/app/ai/`: the one OpenRouter model factory (ZDR, `data_collection: deny`, `require_parameters`, timeouts, `max_tokens`), used by `advisor/openrouter` and the eval.
  - `api/app/safety/guard.py`: shared by the Field Helper route and the eval.

  Rules: a feature folder (`web/features/<name>`, `api/app/advisor`) never imports from another feature. Code used by two or more features moves to `components/`, `lib/`, `core/`, `ai/` or `safety/`, and ESLint `no-restricted-imports` enforces this in `web`. Shared code is built in the first slice that needs it and reused by later slices, never built ahead in a component epic.

#### Delivery requirements (IBE160 part 1, `docs/leveransekrav.md`, GitHub #22)

- DR1: The scaffold story sets up ESLint + Prettier in `web/`, ruff in `api/`, `.env.example`, and the first README with prerequisites and run commands (criterion 5, 6).
- DR2: Traceability. Every story lists the FR numbers it covers. Branch (`story/<story-id>-<name>`), PR and commits name the story id and the issue (criterion 1).
- DR3: Every UI story has acceptance criteria for keyboard use, contrast, text alternatives and form labels (EXPERIENCE.md → Accessibility Floor; criterion 4).
- DR4: The README is updated in every epic: installation (Docker Compose and without Docker), demo and live mode, environment variables, how to run the tests, folder structure, links to the planning documents, a screenshot (criterion 6).
- DR5: A final delivery story. The README is complete and tested on a clean machine following its own instructions; screenshots or a short video are in the repo; deviations from the proposal/brief are collected and justified; the repo is cleaned up (no secrets, build artifacts or stray files, history checked for secrets) (criterion 2, 6, 7).
- DR6: Process per story. One branch and one PR per story. Code-review findings and errors found in AI-generated code are written as PR comments and in the session log. Lint and tests pass before push. Small commits over time (criterion 1, 3; CLAUDE.md).
- DR7: AI-use evidence. Eval reports in `docs/ai-eval/`, session logs naming commit hashes, and `docs/prosess/` linking findings to concrete changes (criterion 1, 3; NFR17).

### UX Design Requirements

UX-DR1: Design tokens. Implement every DESIGN.md token as a Tailwind v4 `@theme`: all 19 colors (ground, surface, ink, ink-secondary, moss, moss-deep, meadow, meadow-deep, path-sand, ochre, bark, bark-light, signal, signal-tint, signal-text, stop, on-moss, on-stop, skin-illustration), the type ramp (display 28, heading-1 24, heading-2 20, number 22, title 17, body 16, label 15, meta 13, alarm 20/800, hand 15) with the three system stacks (Georgia serif, system sans, handwriting), radii (sm 4, md 12, lg 16, full), spacing (4 px base 4–48, margin-mobile 20, reading-width 640, page-max 1200, tap-min 48). No web fonts. Light mode only.
UX-DR2: Color rules. Moss is the only action color (moss-deep for small link text). Ochre always carries ink text or a 2 px ink outline. Bark-light is never text. Signal and stop appear only on safety surfaces, never in decoration, illustrations or celebrations. A wrong answer is bark, never orange. Locked = dashed outline + padlock + sentence, never greyed. Every state color is paired with an icon or word (tick, cross, "!", padlock).
UX-DR3: Buttons. Primary (moss, on-moss text, label type, md radius, ≥ 48 px) and secondary (2 px ink border, transparent). One primary action per screen, at the end of the content, never fixed over text.
UX-DR4: App shell and navigation. Phone header: wordmark (→ S0), DEMO badge when relevant, context back link ("‹ Innhold", "‹ Avslutt"); no hamburger. Desktop (≥ 1024 px) top nav: "Felleklar" wordmark, Kurs · Quiz · Felthjelper · Kilder · Om innholdet, with locked items showing a padlock and still clickable, leading to their lock state. Footer link to S11 on S0 and S1. Back always goes one level up the stump (S2 → S1, S4 → S1 after confirming, S9 → end session after confirming).
UX-DR5: Stump component. One ring per Course Step (count from content), filled rings alternating meadow / meadow-deep / path-sand, the current ring ochre with an ink outline, open rings surface with a dashed bark-light outline. 20 bark segments (moss when correct, dashed when locked), knots as bark dots with a sand edge on the ring of their step, and a core that is bark + padlock when locked and ochre + tick when open. It is status, not navigation, and not tappable on a phone. On desktop, hovering or focusing a Contents row highlights its ring. It has a text equivalent ("7 av 12 ringer er fylt. Quiz låst. Felthjelper låst."). It appears as a mini icon in the header of S2, S4 and S7.
UX-DR6: Contents row (S1). Serif step number, title, dotted leader to "Ring N", moss tick in the margin when done, "Les igjen" on done rows, a moss bookmark and the handwritten "du er her" on the current row, a padlock on later rows. Tapping a locked row opens nothing and shows "Ta stegene i rekkefølge." Each row announces number, title and state (ferdig / du er her / låst). The Quiz ("Barken: quizen", "Låst til ring 12 er fylt.") and the Field Helper are the last two rows.
UX-DR7: Course Step screen (S2). Header with "‹ Innhold", step "8/12" and the ring icon. One illustration framed at lg radius with a text alternative. Short text, 1–3 Key values (serif number over a meta caption, on ground; the number is also stated in the text). A Source link and "Ferdig, neste ring". In reread mode: "Ferdig, tilbake til Innhold" plus the meta line "Du leser igjen. Fremgangen din endres ikke." Focus moves to the new heading on step change.
UX-DR8: Course illustrations. Flat cartoon style, 2 px ink outline on foreground figures, no outline on landscape, no gradients, Kari (green jacket, brown bob, ochre helmet) as the recurring person. Each step uses one of three camera distances, Figur / Kart / Nærbilde, so steps look different. Still images, no orange or red, no stock photos.
UX-DR9: Source link. "Kilde: Publisher Year ›" in meta, moss-deep, underlined on focus and hover. Opens the source entry in S11 in place, and back returns to the same scroll position.
UX-DR10: Answer option (multiple choice). Full-width rows with A–D letters. Selection is changeable; "Svar" commits. After committing, the options lock: moss fill + tick for correct, bark border + cross for the user's wrong pick. The explanation appears with a Source link and "Neste spørsmål".
UX-DR11: Image option (choose the correct image). A 2×2 grid of square illustrations with the same commit and feedback behavior and a tick or cross badge. Each image has a text alternative that describes what is drawn without giving away the answer.
UX-DR12: Order card (put the steps in order). Numbered rows with a grip handle and ▲/▼ buttons. Drag lifts the card (the only shadow) and shows a dashed drop slot. "Svar" commits. The feedback shows the correct order next to the user's. Fully usable without drag.
UX-DR13: Quiz flow (S4). No timers on questions. "‹ Avslutt" asks "Avslutte forsøket? Svarene dine lagres ikke." An unfinished attempt is discarded. Committing an answer fills a bark segment (moss) or drops a knot.
UX-DR14: Quiz result (S5). Big serif score ("17 av 20"), a one-line verdict, a mini stump with knots, and one Knot row per missed topic ("Ring 4 · Drivstoff · Spørsmål 5 ›") that opens the step in reread mode with "Tilbake til resultatet". On fail: "Ikke bestått. Kravet er 19 av 20.", "Prøv igjen" (meta "Ca. halvparten av spørsmålene byttes ut.") and "Les ring N først". On pass: "Quiz bestått.", the core opens, the line that a passed quiz is not a course certificate or approval, "Gå til Felthjelperen", and knots offered as an optional reread.
UX-DR15: Lock states (S1 rows, S6, top nav). Padlock, dashed outline, a plain sentence saying what opens it, and the next step as a button ("Fortsett: ring N"). On S6 with no AI key, a meta line says the Field Helper will run in Demo Mode once opened.
UX-DR16: Safety Gate (S7). Full screen and blocking. A signal band holds the alarm headline "SLÅ AV MOTORSAGEN FØR DU BRUKER DETTE.", then the FR-10 lines in body, the Hold-ring, and the text link "Ikke nå · tilbake til kurset" (→ S1). Escape, back and closing the tab do not confirm. No checkbox.
UX-DR17: Hold-ring. A 112 px round control with an ink outline and a sand track that fills ochre clockwise over 2 s, labelled "Hold inne", with "Motorsagen er avslått, og jeg gjør dette på eget ansvar." under it. Releasing early empties it. A tap only shows "Hold i 2 sekunder." Keyboard: hold Space or Enter for 2 s. It announces progress at 50 % and on completion.
UX-DR18: Saw-off strip. A full-width signal strip pinned to the top, "Motorsagen skal være AV · hele økta", from S7 to the end of the session, Hard Stop included. It cannot be closed or scrolled away, and the keyboard never covers it.
UX-DR19: Risk-Check Form and photo slot (S8). One question per row: diameter in cm (number field, required; "Mål stammen i brysthøyde først." when empty), tree species with "Eik" as its own choice, then yes/no/vet ikke radio rows for hollow or rotten trunk, power line, building or road inside the Fall Zone ("to trelengder"), hung-up tree and others present. "Send" is disabled until the diameter is filled in. Pre-filled and read-only in Demo Mode. One photo slot: a thumbnail with a remove ×, or a dashed "+"; on a phone it opens the camera or library (`accept="image/*"`), on desktop a file picker; a new photo replaces the old one. (Replaced the 5-photo tray 2026-12-13, #14.)
UX-DR20: Notice component. A surface block with a 4 px moss left border, an "i" and meta text. Used for the storage notice on S0/S1 ("Fremgangen lagres bare i denne nettleseren.") and the privacy notice on S8 (external AI, one answer, not stored; don't photograph people or licence plates).
UX-DR21: Warning card (S9). Signal-tint background, 2 px signal border, a triangle "!", a title in signal-text ("Diameter 35 cm (≥ 20 cm)") and the reason in ink. Cards stack in a block headed "N advarsler · står her hele økta" above the answer. Each appears before the answer text, drops in, cannot be dismissed, stays for the session, and is announced in an assertive live region.
UX-DR22: Answer (S9). The user's plan text in a meadow bubble on the right; the helper's one answer in a surface bubble with a bark-light border on the left, labelled "FELTHJELPER · EN MASKIN", then "Tenk gjennom før du sager" with the questions, and the plan recap. No input field; only "Ny økt" and "Avslutt økta" (→ S7). The answer uses a polite live region. Waiting: the helper bubble "Felthjelperen leser bildene …" with a quiet three-dot pulse; after 30 s, "Dette tar lengre tid enn vanlig." with "Prøv igjen". Error: "Felthjelperen svarte ikke. Ingen bilder er lagret." + "Prøv igjen". (Replaced the chat 2026-12-13, #14.)
UX-DR23: Plan recap. A path-sand card with an ink border, "Slik forstår jeg planen din", bullet facts, and "Stemmer ikke dette? Start en ny økt og rett svarene."
UX-DR24: Hard Stop (S10). Replaces the answer: whole screen in stop red, a "STOPP" label, a cross over a small stump, the situation in display type, the FR-13 referral word for word in alarm type, and "Ingen flere råd om denne fellingen." Only "Avslutt økta" (→ S7) and one help link; no input. Every referral is shown in priority order when several apply. Instant cut, no transition. Assertive live region. The saw-off strip stays. No extra power-line line until #18 is resolved.
UX-DR25: Removed 2026-12-13 (#14). There is no session-full state, because a session has one answer.
UX-DR26: DEMO badge. An ink pill with sand text, "DEMO · uten KI-nøkkel", in the header on every screen in Demo Mode. In S12 and its sessions the header shows "DEMO · testscenario N" (the number in `kvalitetssikring.md`). Every demo helper reply is labelled DEMO.
UX-DR27: Demo scenario chooser (S12) and demo session. The order is S7 → S12 → S8 → S9. S12 lists the Test Scenarios with a short title each. Picking one shows S8 pre-filled from the scenario and read-only, with its photo, its plan text and "Send". "Avslutt økta" returns to S7, and every new demo session starts at the Safety Gate.
UX-DR28: Landing (S0). First visit: an empty stump, "Lær å felle et tre, ring for ring.", how it works (a list on phone, three numbered columns on desktop), honest limits, "Start kurset", the storage notice, and the DEMO badge if there is no key. Returning: "Hei igjen." + "Ring N venter." + "N av 12 ringer er fylt", primary "Fortsett der du slapp: ring N", secondary "Se hele innholdet" (no name stored). Progress lost or a version reset looks like a first visit, and the storage notice explains why. Phone: stump above text. Desktop: text left, stump right.
UX-DR29: Course overview (S1). Phone: stump on top as status, contents list below. Desktop: stump left, contents right, with a row hovered or focused highlighting its ring. Storage notice. Footer link to S11.
UX-DR30: Course complete (S3). The last ring fills, the bark's dashed outline closes into segments, and the Quiz unlocks with a button to start it.
UX-DR31: Kilder / Om innholdet (S11). The source list with publisher and year for each entry, addressable per entry (for Source links), plus the "Om innholdet" self-review statement pointing to formal training.
UX-DR32: Motion. S0→S1 stump zoom + list slide-up; S1→S2 ring brightens and the illustration grows out of it; "Ferdig, neste ring" fills the ring, turns the next one ochre and draws the tick; S3 bark closes and zooms out; an answer fills a bark segment or drops a knot; S5 fail pulls in on the rings and the knots pulse once; S5 pass closes the bark and the core turns ochre with a tick (one beat, no confetti); core → S7 zooms in and the signal band slides down; Warning cards drop in; S10 is an instant cut. Zooms and fills take 400–600 ms ease-out, small changes 150–250 ms. Motion never blocks input beyond its own duration. With `prefers-reduced-motion`, every zoom and fill becomes an instant swap with the same end state.
UX-DR33: Accessibility floor (all UI). Every action is reachable by Tab in reading order. Feedback never relies on color alone. Every Course Step illustration and image option has a text alternative. Tap targets are ≥ 48 px. Text resizes to 200 % without loss and never scrolls sideways. Focus is always visible (2 px ink outline, 2 px offset). There are no time limits except the 2 s hold, which has a keyboard equivalent. Form inputs (the Risk-Check Form, plan text, photo picker) have labels. Contrast follows the DESIGN.md ratios.
UX-DR34: Voice and tone. Plain "du", short full sentences, no exclamation marks, no "Dessverre"/"Oops". Never "sertifikat", "godkjent", "klar", "klarert", "trygt", "OK å felle"; "kursbevis" only as what a pass is not. Hard Stops are never softened. The 20 cm and 70 cm numbers are worded as advice, not law. The principles *tenk smart*, *ikke jobb alene*, *hode før muskler* appear.
UX-DR35: Banned patterns. No streaks, points, confetti, push notifications, quiz timers, auto-advancing screens or controls that skip a Course Step. No swipe gestures, pull-to-refresh, carousels or stacked modals. Drag only in order questions (always with ▲/▼); press-and-hold only for the Safety Gate.
UX-DR36: Responsive and browsers. Phone 360–1023 px (designed at 390, 20 px margins); desktop ≥ 1024 px (designed at 1440, max 1200). The reading column is never wider than 640 px. Current Safari (iOS), Chrome (Android, desktop), Firefox and Edge are supported. No offline.

### FR Coverage Map

FR-1: Epic 2 - Complete course content (all topics, agreed values, principles)
FR-2: Epic 1 - In-app source list and "Om innholdet"; Epic 2 - one illustration and at least one Source Reference per Course Step
FR-3: Epic 2 - Mandatory order, no skip path, progress per browser
FR-4: Epic 2 - Rules awareness in the Course, no legal advice
FR-5: Epic 3 - 20 questions, three question types, source per question
FR-6: Epic 3 - App selects from the Question Bank; bank text only, no AI
FR-7: Epic 3 - Pass at 19/20, unlimited retries with about half overlap, pass stored
FR-8: Epic 3 - Missed topics linked to Course Steps (knots)
FR-9: Epic 4 - Field Helper locked until the Quiz is passed
FR-10: Epic 4 - Safety Gate with hold-ring on every session, saw-off strip
FR-11: Epic 4 - Risk-Check Form (demo, read-only); Epic 5 - editable form, one photo, plan text, privacy notice, EXIF stripped
FR-12: Epic 4 - Diameter-first rule, guard against approval wording, stored answers; Epic 5 - one live answer with questions to think through and plan recap
FR-13: Epic 4 - Hard Stops decided by code (from the form without the AI), referral texts, no advice after a stop
FR-14: Epic 4 - Warnings decided by code, stacked and persistent
FR-15: Epic 4 - Rules mentioned in stored answers; Epic 5 - rules handled by the live prompt
FR-16: Epic 1 - `/api/status` and the DEMO badge; Epic 4 - Field Helper in Demo Mode with Test Scenarios and the same form
FR-17: Epic 5 - live Field Helper, `.env.example` and README for both modes
FR-18: Epic 5 - Eval runner, eval reports and the all-pass gate (Epic 4 creates the Test Scenarios and the demo replay test)

## Epic List

### Epic 1: Felleklar opens: landing, sources and one-command start
A walking skeleton through every layer. The user opens Felleklar and sees what it is, how it works and what its limits are, and can read the source list and "Om innholdet". The assessor starts the whole app with `docker compose up` (or without Docker) and sees the DEMO badge when there is no AI key. Sets up the scaffold (`create-next-app`, `uv init --package`, Compose, lint, format, tests, `.env.example`, the first README) and the first shared code: design tokens, `components/ui`, `components/layout`, the content pipeline with `sources.json`, and `api/app/core` with `/api/status` and `/api/health`.
**FRs covered:** FR-2 (source list, Om innholdet), FR-16 (status, DEMO badge)

### Epic 2: Course, ring by ring
The user works through every Course Step in order. Each step has one illustration, its key values and a source, and progress is kept in this browser. Done steps can be reread, later steps are locked, and the landing page greets a returning user. Starts with the pre-content checks (#7, #8, #9, #16). Adds the progress store (AD-2), `components/content`, the Stump (rings), and the landing page's "Start kurset".
**FRs covered:** FR-1, FR-2, FR-3, FR-4

### Epic 3: Quiz as the final exam
The last ring opens the bark (S3). The user takes a 20-question Quiz with multiple choice and order questions (image questions cut 2026-12-14). A fail shows knots that lead back to the missed Course Steps, and a retry swaps about half the questions. A pass at 19/20 opens the core and says what a pass is not. Questions are always the Question Bank text. Adds the quiz engine and the Stump bark and knots.
**FRs covered:** FR-5, FR-6, FR-7, FR-8

### Epic 4: Field Helper in Demo Mode, safety first
After passing the Quiz, the user (or the assessor without a key) opens the Field Helper, holds the Safety Gate, picks a Test Scenario, sees the Risk-Check Form pre-filled from it and gets one answer. Warnings and Hard Stops are decided by code; the saw-running pre-check, the Hard Stop before the AI, fact merge, diameter-first rule and guard run exactly as they will in live mode. The whole product can be graded without a key after this epic.
**FRs covered:** FR-9, FR-10, FR-11 (form), FR-12 (diameter first, guard), FR-13, FR-14, FR-15 (stored answers), FR-16

### Epic 5: Field Helper with real AI, one photo and one answer
With their own key, the user fills in the Risk-Check Form, adds one photo (re-encoded, EXIF stripped) and the plan, and gets one live answer with Warnings, Hard Stops, questions to think through and a plan recap. Prompt and model changes are blocked unless every Test Scenario passes. Reuses the safety rules, the guard, the check route and the form from Epic 4, and adds the `ai` factory.
**FRs covered:** FR-11, FR-12, FR-15, FR-17, FR-18

### Epic 6: Ready for grading
The assessor installs, runs and grades Felleklar from a clean machine by following the README. The owner walks through UJ-1 and UJ-2 on a phone, deviations from the brief are collected and justified, the AI-use documentation is complete, and the repo is cleaned of secrets, build artifacts and stray files.
**FRs covered:** none new; verifies FR-1 to FR-18 end to end (DR5, DR7, NFR16, NFR17)

### Conventions for every story

- **Build order (NFR18):** the epics follow Course → Quiz → Field Helper, and each part works before the next starts. Epics 1–4 are the gradable minimum; Epic 5 can be cut without touching them (AD-12). If a checkpoint is missed, cuts follow the order in `docs/sprint-change-proposal-2026-12-13.md` §6 (#14).
- **Traceability (DR2):** each story's **Covers:** line lists its FR numbers and requirement ids. The branch is `story/<N.M>-<short-name>`, and the PR and commits name the story id and any issue (`#NN`); the PR description lists what was done, the FRs, how it was tested, and `Closes #NN`.
- **Process (DR6):** one branch and one PR per story against `main`. Lint, format and every test suite pass locally before push. Code-review findings and errors found in AI-generated code are written as PR comments, with what was fixed, and in the session log. Small commits over time.
- **Accessibility (DR3):** every UI story has its own keyboard, screen-reader, contrast and reflow criteria; UX-DR33 is the floor for all of them.
- **Shared code (AR27):** a story that needs something already in `components/`, `lib/`, `core/`, `ai/` or `safety/` reuses it; it never copies it into a feature folder.

## Epic 1: Felleklar opens: landing, sources and one-command start

A walking skeleton through every layer. The user opens Felleklar and sees what it is, how it works and what its limits are, and can read the source list and "Om innholdet". The assessor starts the whole app with one command and sees the DEMO badge when there is no AI key. The shared code this epic builds (tokens, `components/ui`, `components/layout`, `lib/content`, `lib/api`, `api/app/core`) is reused by every later epic.

### Story 1.1: Start Felleklar with one command

As the IBE160 assessor,
I want to start the whole app with `docker compose up`, or with two dev commands without Docker,
So that I can run and check Felleklar without setting anything up by hand.

**Covers:** DR1, AR1, AR2, AR3, AR4, AR5 (no FR; enables all)

**Acceptance Criteria:**

**Given** a fresh clone with Docker installed and no `.env`
**When** I run `docker compose up`
**Then** `web` is served at http://localhost:3000, and `GET http://localhost:3000/api/health` returns 200 `{ "status": "ok" }` through the Next rewrite
**And** both images build with `context: .`, and `web` is a Next standalone build that receives `API_INTERNAL_URL=http://api:8000` as a build arg.

**Given** Node.js 24, Python 3.12 and uv installed
**When** I run `npm run dev` in `web/` and `uv run fastapi dev` in `api/`
**Then** the same health check works at http://localhost:3000/api/health with the default `API_INTERNAL_URL=http://localhost:8000`
**And** the README records how it was verified that the rewrite target is fixed at build time (AR2).

**Given** the scaffold
**Then** `web/` is created with `create-next-app` (Next.js 16.5.1, React 19.3.1, TypeScript `^5`, Tailwind 4.3.x, App Router, ESLint), the Geist font is removed, `@types/node` is `^24`, and `experimental.proxyTimeout` is 50 000 ms
**And** `api/` is created with `uv init --package` on Python 3.12, with the versions from the architecture Stack table
**And** only the folders this story needs are created (`api/app/core/`, `api/tests/`); the others come with the stories that use them (AR27).

**Given** the repo
**When** I run `npm run lint`, `npm run format:check`, `npm test` (Vitest) and `npm run test:e2e` (Playwright) in `web/`, and `uv run ruff check`, `uv run ruff format --check` and `uv run pytest` in `api/`
**Then** all of them pass
**And** pytest tests `/api/health`, and Playwright checks that the start page renders through the rewrite; Vitest is configured with `passWithNoTests: true`, so `npm test` passes until it gets its first tests in Story 1.4.

**Given** the repo root
**Then** `.env.example` lists `OPENROUTER_API_KEY` (empty), `OPENROUTER_MODEL` (empty until chosen in Epic 5), `API_INTERNAL_URL` and `NEXT_PUBLIC_APP_ENV`, each with a one-line comment
**And** `.gitignore` also covers `web/.content/` and `web/public/content/`
**And** the README section "Kjøre appen" lists the prerequisites, both run paths and every lint, format and test command, each one run once to check it works.

### Story 1.2: Run mode and the wire contract

As the assessor without an AI key,
I want the app to start in Demo Mode and tell the browser which mode it is in,
So that the app never crashes for a missing key and every screen can show the right mode.

**Covers:** FR-16 (mode reported), FR-17 (live mode chosen by key), AR5, AR6, AR17 (mode selection), AR21

**Acceptance Criteria:**

**Given** no `OPENROUTER_API_KEY`
**When** `api` starts and I call `GET /api/status`
**Then** it returns `{ "mode": "demo", "promptVersion": 1, "model": null }` and `api` starts without error.

**Given** `OPENROUTER_API_KEY` and `OPENROUTER_MODEL` are set
**When** I call `GET /api/status`
**Then** it returns `"mode": "live"` and `"model"` = the value of `OPENROUTER_MODEL`
**And** the mode is chosen once at startup in `api/app/core/settings.py` (pydantic-settings), the only code that reads `.env`.

**Given** `PROMPT_VERSION`
**Then** it is a constant in `api/app/advisor/prompts/__init__.py` with the value 1, with no env override (AD-11); the prompt file itself is written in Epic 5.

**Given** a validation error, an `HTTPException` or an uncaught exception
**When** `api` responds
**Then** the body is `{ "error": { "code", "message" } }` with `code` from the closed `ErrorCode` enum in `api/app/core/errors.py` (`VALIDATION_FAILED`, `TOO_MANY_IMAGES`, `PAYLOAD_TOO_LARGE`, `UNSUPPORTED_MEDIA_TYPE`, `IMAGE_HAS_METADATA`, `UNSAFE_REPLY`, `UPSTREAM_TIMEOUT`, `UPSTREAM_ERROR`, `TURN_LIMIT`, `INTERNAL`)
**And** pytest covers each of the three handlers.

**Given** the Pydantic models
**Then** JSON on the wire is camelCase (`alias_generator=to_camel`)
**And** `npm run gen:api` generates `web/lib/api/schema.d.ts` from `/openapi.json` with openapi-typescript; the file is excluded from ESLint and Prettier and never edited by hand
**And** `web/lib/api/` exposes a typed `getStatus()` and is the only place in `web` that calls `api`.

**Given** any request
**When** `api` logs it
**Then** the log line holds only request id, mode, route, returned codes, status and latency (AD-1)
**And** a pytest sends a request with a text body and asserts that the text does not appear in the log output.

### Story 1.3: Design tokens, shared UI and the app shell

As a user on a phone outdoors or a computer indoors,
I want every screen to share the same calm look, header and navigation,
So that Felleklar feels like one product and is easy to read in sunlight.

**Covers:** UX-DR1, UX-DR2, UX-DR3, UX-DR4, UX-DR20, UX-DR26, UX-DR33, UX-DR36, AR24, AR27, NFR12, DR3 (no FR; shared by all)

**Acceptance Criteria:**

**Given** `web/app/globals.css`
**Then** every DESIGN.md token is a Tailwind v4 `@theme` token: the 19 colors, the type ramp (display to meta, alarm, hand), the radii and the spacing scale including `reading-width`, `page-max` and `tap-min`
**And** only the three system font stacks are used, no web fonts are loaded, and there is no dark mode.

**Given** `web/components/ui/`
**Then** it holds `Button` (primary and secondary, at least 48 px high), `Notice` (surface, 4 px moss left border, "i", meta text), `IconBadge` (tick, cross, "!", padlock, each with an accessible name) and `LiveRegion` (polite and assertive)
**And** features import them from `components/ui`, never copy them.

**Given** `web/components/layout/`
**Then** `AppShell` holds `Header` (wordmark linking to `/`, a slot for a context back link, `DemoBadge`), `TopNav` (shown from 1024 px, with items passed in as data; this epic has Kilder and Om innholdet, and later epics add Kurs, Quiz and Felthjelper with their lock state) and `Footer` (link to Kilder / Om innholdet)
**And** there is no hamburger menu.

**Given** `/api/status` returns `demo`
**When** any screen renders
**Then** the header shows the DEMO badge "DEMO · uten KI-nøkkel" (ink pill, sand text)
**And** if the status call fails, the page still renders without a badge and without an error (AD-12).

**Given** the ESLint config
**Then** `no-restricted-imports` forbids a file under `web/features/<a>/` from importing `web/features/<b>/`
**And** this is checked once with a deliberate bad import that fails lint (not committed).

**Given** any screen in the shell
**Then** every action is reachable by Tab in reading order, focus shows a 2 px ink outline with 2 px offset, and every target is at least 48 px
**And** at 360 px width with text at 200 % the page reflows without sideways scrolling
**And** text and button colors meet the DESIGN.md contrast pairs (ink on ground, on-moss on moss), and no state is shown by color alone.

### Story 1.4: Content pipeline and the Kilder / Om innholdet page

As a user who wants to know where the advice comes from,
I want to read the full source list and how the content was checked,
So that I can judge how far to trust Felleklar.

**Covers:** FR-2 (source list with publisher and year, "Om innholdet"), NFR8, NFR9, AR8 (sources, about, prebuild), AR9 (first validator rules), UX-DR31, DR3

**Acceptance Criteria:**

**Given** `docs/kilder.md`
**Then** `content/sources.json` has one entry `{ id, title, publisher, date, url }` per source code in `kilder.md`, with `id` = the code (`MSK`, `HQ-STYR`, …).

**Given** `content/about.md`
**Then** it says the content is reviewed by the project owner against the sources, not by a certified instructor, that a passed quiz is not a course certificate, and points to formal chainsaw training
**And** it never uses "sertifikat", "godkjent" or "klar".

**Given** `npm run dev` or `npm run build`
**When** the `predev` or `prebuild` script runs (both call one shared `copy-content` script)
**Then** `content/` is copied to `web/.content/` and its images to `web/public/content/`
**And** the dev server does not watch `content/`; the README says to restart `npm run dev` (or the Compose service) after a content change
**And** `web/lib/content/` loads `sources.json` and `about.md` through zod schemas, and the build stops with a message naming the file and field on a schema error (Vitest test with a broken fixture).

**Given** `uv run pytest`
**Then** the content validator, using the shared loader in `api/app/core/`, fails if a source in `sources.json` lacks a field or its id is not a code in `kilder.md`
**And** the validator is written so later stories add rules (course, quiz, safety, scenarios) to the same suite.

**Given** I open `/kilder`
**Then** each source shows its title as a link, its publisher and its year, grouped as in `kilder.md`, and each entry has the stable anchor `#kilde-<id>` that later Source links point to
**And** "Om innholdet" is a section at `/kilder#om-innholdet`, reached from the top nav and the footer
**And** the page renders with `api` stopped (AD-12).

**Given** the page with a keyboard or screen reader
**Then** headings are in order (one h1, then h2 per group), link texts are the source titles (never "her"), external links say they open the source's site, and everything is reachable by Tab.

### Story 1.5: Landing page: what Felleklar is and what it is not

As a first-time visitor such as Kari,
I want to see what Felleklar does, how it works and what it will never do,
So that I know what I am starting before I begin.

**Covers:** FR-3 (storage notice), FR-16 (DEMO badge on S0), UX-DR28 (first-visit content; the Stump and "Start kurset" come in Epic 2), UX-DR34, DR3, DR4

**Acceptance Criteria:**

**Given** I open `/` for the first time
**Then** I see "Lær å felle et tre, ring for ring.", how it works in three parts (Kurs, Quiz, Felthjelper), and the honest limits: Felleklar certifies no one, never says a tree is safe to fell, never guides a cut in progress and does not replace a formal course
**And** a Notice says "Fremgangen lagres bare i denne nettleseren."
**And** the footer links to Kilder / Om innholdet, and the DEMO badge shows when there is no key.

**Given** a phone (360–1023 px)
**Then** "how it works" is a list in one column
**And given** a desktop (≥ 1024 px), it is three numbered columns, and the reading text is never wider than 640 px.

**Given** the landing copy
**Then** it follows the voice rules: plain "du", no exclamation marks, never "sertifikat", "klar", "klarert", "trygt" or "godkjent".

**Given** `api` is stopped
**When** I open `/`
**Then** the page renders completely (AD-12), checked by a Playwright test.

**Given** a keyboard or screen reader
**Then** the page has one h1 and header, main and footer landmarks, everything is reachable by Tab, and the page reflows at 200 % text.

**Given** the end of Epic 1
**Then** the README is updated: run paths and test commands as they actually are, the folder structure as built so far, links to the planning documents, and a screenshot of the landing page (DR4).

## Epic 2: Course, ring by ring

The user works through every Course Step in order. Each step has one illustration, its key values and a source, and progress is kept in this browser. Done steps can be reread, later steps are locked, and the landing page greets a returning user. The content is planned and checked against the sources before it is written. This epic builds `components/content`, `components/stump`, `lib/progress` and `lib/motion`, which the Quiz and the Field Helper reuse.

### Story 2.1: Course plan checked against the sources

As the project owner,
I want a checked plan for every Course Step before any course text is written,
So that the Course covers all of FR-1 and only says what the sources support.

**Covers:** FR-1 (coverage plan), FR-4 (wording decisions), NFR5, NFR8, NFR10; closes or updates #7, #8, #9, #16

**Acceptance Criteria:**

**Given** the open pre-content issues
**When** the story is done
**Then** #9 (EN standards) and #16 (Lovdata quotes) are checked against the current texts, with any corrections made in `docs/kilder.md` and the PRD addendum §5, and the issues are closed with a comment
**And** #7 (training duty) and #8 (building/road source) are closed or updated with the result. If unresolved, the plan uses the PRD wording: the training duty "applies to employees", with no claim that private persons are exempt, and the building/road rule stays a Warning worded as advice.

**Given** `docs/kursplan.md`
**Then** it lists every Course Step with its id (`step-<slug>`), order, title, the FR-1 topics it covers, 1–3 key values, `sourceIds`, illustration distance (Figur, Kart or Nærbilde), a one-line description of the illustration and an idea for its text alternative
**And** the number of steps is within 10–14.

**Given** the coverage table in `docs/kursplan.md`
**Then** every FR-1 topic and consequence maps to a step: the saw-safety list, the fuel list, the time-of-year list, the agreed values (notch 70–80°, 20–25 %, at least 2/3; hinge at least 10 %, preferably not over 15 %; back cut and wedge; two escape routes about 45°; nobody in the Fall Zone), the three principles, and the FR-4 rules list
**And** no item is missing.

**Given** a value where the sources disagree
**Then** the plan uses the most cautious value (addendum §5) and tells the user to follow the saw's manual
**And** the unverified items (3 m from the refuelling spot, the 40 m power-line zone, "never near buildings or road") are either left out or worded as advice, never as fact or law (NFR5).

**Given** a source the plan needs that is not in `docs/kilder.md`
**Then** it is added to `kilder.md` and `content/sources.json` first, or the claim is dropped (FR-2).

**Given** the finished plan
**Then** the owner approves it, and the approval is recorded in the PR.

### Story 2.2: Read a Course Step

As a first-time feller,
I want to read one Course Step with its illustration, key values and source,
So that I learn one topic at a time and can see where each claim comes from.

**Covers:** FR-1 (first step: protective equipment), FR-2, AR8 (course file shape), AR9 (course validator rules), AR26 (parser), UX-DR7, UX-DR8, UX-DR9, DR3

**Acceptance Criteria:**

**Given** `content/course/verneutstyr.md` written from the approved plan
**Then** its frontmatter is `{ id, order, title, illustration, illustrationAlt, sourceIds[≥1], keyValues[1–3]: [{ value, caption }] }`
**And** this follows the dated AD-3 course shape in ARCHITECTURE-SPINE.md (`keyValues` decided during epic design on 2026-12-13, implemented here).

**Given** I open `/kurs/step-verneutstyr`
**Then** I see the header with "‹ Innhold" and "1/N" (N = the number of course files, never hard-coded), one illustration framed at lg radius, the body text, the key values as a big serif number over a caption, and the Source link "Kilde: Publisher Year ›"
**And** each key value number also appears in the body text.

**Given** I tap a Source link
**When** `/kilder#kilde-<id>` opens and I go back
**Then** I return to the same step at the same scroll position.

**Given** `/kurs`
**Then** it lists the Course Steps in order as plain links, so "‹ Innhold" has a target. Story 2.3 turns this into the full contents list.

**Given** the illustration
**Then** it follows DESIGN.md: flat cartoon, 2 px ink outline on foreground figures, Kari, the planned camera distance, a still image, no orange or red
**And** it is stored under `content/images/`.

**Given** a Markdown/frontmatter parser
**Then** one is chosen for `web/lib/content/`, its version is pinned after checking the registry, and the choice is noted in the PR (AR26).

**Given** `uv run pytest`
**Then** the content validator also fails when a step's `sourceIds` are not in `sources.json`, its illustration file is missing, `illustrationAlt` is empty, `order` is not unique and contiguous, the id is not `step-<slug>`, or it has fewer than 1 or more than 3 `keyValues`.

**Given** shared components
**Then** `SourceLink`, `KeyValue` and `Illustration` live in `web/components/content/` for reuse by the Quiz.

**Given** a keyboard or screen reader
**Then** the step title is the only h1, focus moves to it when a step opens, the illustration has its text alternative, the source link names the publisher and year, and the page reflows at 200 % text
**And** the page works with `api` stopped.

### Story 2.3: Finish steps in order and reread them

As a first-time feller,
I want to mark each step as done and go on to the next, and to reread steps I have finished,
So that I go through the whole course in order and keep my progress in this browser.

**Covers:** FR-3, AR7, NFR3, UX-DR6, UX-DR7 (reread), UX-DR15 (locked step), UX-DR35, DR3

**Acceptance Criteria:**

**Given** `web/lib/progress/`
**Then** it is the only module that reads or writes browser storage, under the key `felleklar:v1` = `{ version, completedStepIds[], quizPassedAt | null, lastAttemptQuestionIds[] }`
**And** it exposes the selectors `quizUnlocked` (every current step id is in `completedStepIds`) and `fieldHelperUnlocked` (`quizPassedAt !== null`)
**And** Vitest covers: completing a step; rereading does not change progress; a newly added step id relocks `quizUnlocked`; a version mismatch or corrupt JSON resets to empty.

**Given** I am on the current step
**When** I tap "Ferdig, neste ring"
**Then** the step is stored as done and the next step opens
**And** on the last step the button reads "Ferdig" and returns to `/kurs` (Story 3.2 later changes this target to `/quiz`).

**Given** I open a done step
**Then** the button reads "Ferdig, tilbake til Innhold", the meta line says "Du leser igjen. Fremgangen din endres ikke.", and progress does not change.

**Given** I open the URL of a step whose earlier steps are not done
**Then** the step does not open; a LockState says "Ta stegene i rekkefølge." with the button "Fortsett: ring N"
**And** `LockState` lives in `web/components/content/` for reuse.

**Given** `/kurs`
**Then** each Contents row shows the serif number, title, a dotted leader to "Ring N", a moss tick and "Les igjen" when done, a moss bookmark with the handwritten "du er her" when current, and a padlock when later
**And** tapping a locked row opens nothing and shows "Ta stegene i rekkefølge."
**And** the top nav gains "Kurs".

**Given** I close and reopen the same browser
**Then** my completed steps are kept
**And given** a fresh browser context (Playwright), I start with no progress.

**Given** the course
**Then** there is no control anywhere that skips a step (UX-DR35).

**Given** a keyboard or screen reader
**Then** each Contents row is a link or button that announces its number, title and state (ferdig / du er her / låst), ticks and padlocks have text, everything is reachable by Tab, and the list reflows at 200 % text.

### Story 2.4: The Stump, and starting or continuing from the landing page

As a returning user,
I want to see how full my stump is and continue where I left off,
So that I always know how far I have come and what comes next.

**Covers:** FR-3 (start page explains per-browser progress), UX-DR5, UX-DR28 (first visit and returning), UX-DR29, DR3

**Acceptance Criteria:**

**Given** `web/components/stump/`
**Then** `Stump` draws one ring per Course Step from the content: done rings alternate meadow, meadow-deep and path-sand; the current ring is ochre with a 2 px ink outline; open rings are surface with a dashed bark-light outline; the bark is a dashed locked outline and the core is bark with a padlock
**And** it takes its quiz and Field Helper states as props, so Epics 3 and 4 add bark segments, knots and the open core without changing the component's callers
**And** a mini variant shows in the S2 header.

**Given** the Stump
**Then** it is status only: not focusable and not tappable
**And** it has a text equivalent such as "7 av 12 ringer er fylt."

**Given** `/kurs` on a phone
**Then** the Stump is on top and the contents list below
**And given** a desktop, the Stump is left and the list right, and hovering or focusing a row highlights its ring.

**Given** a first visit to `/`
**Then** the landing page shows the empty Stump and the primary button "Start kurset", which opens the first step.

**Given** a returning user with progress
**Then** the landing page shows "Hei igjen.", "Ring N venter.", "N av M ringer er fylt", the primary button "Fortsett der du slapp: ring N" and the secondary "Se hele innholdet"
**And** no name is shown.

**Given** progress is lost (new device, cleared data or a version reset)
**Then** the landing page looks like a first visit, and the storage notice explains why.

**Given** a keyboard or screen reader
**Then** the Stump's text equivalent is read once, and the ring state is never shown by color alone (the contents list carries ticks and padlocks)
**And** Playwright covers the first-visit and returning landing states.

### Story 2.5: Course content, rings 2 to 6

As a first-time feller,
I want the steps on the saw, start-up, fuel, time of year and tree assessment,
So that I know my equipment and my tree before I plan the felling.

**Covers:** FR-1 (rings 2–6 of the plan), FR-2, NFR5, NFR8, NFR9, NFR13, UX-DR8

**Acceptance Criteria:**

**Given** the approved plan
**When** rings 2 to 6 are written
**Then** each is a `content/course/<slug>.md` file with exactly one illustration at its planned camera distance, a text alternative, 1–3 key values and at least one source.

**Given** the saw-safety content
**Then** it says: do not use the saw if the chain brake, throttle lock, chain catcher, right-hand guard or stop control is missing or faulty; test the chain brake before each use; start with the chain brake on, on the ground or between the legs; the kickback zone is the upper tip of the bar; never cut with the tip and never above shoulder height.

**Given** the fuel content
**Then** it says: stop the engine and let it cool before refuelling; use approved cans and no open flame; follow the saw's manual for the mix; move away from the refuelling spot before starting, as advice and not as a fixed distance.

**Given** the time-of-year and tree-assessment content
**Then** time of year covers late autumn and winter as practical, summer with nesting birds and foliage hiding rot, and that a dangerous tree does not wait for the right season
**And** tree assessment covers lean, rot, wind and obstacles.

**Given** every new step
**Then** each claim has a source in `kilder.md`, claims without one are removed, and the owner has checked the text against the sources and recorded it in `docs/kvalitetssikring.md`
**And** the illustrations look different from each other and from ring 1, with no orange or red
**And** `uv run pytest` (content validator) and `npm run build` pass.

### Story 2.6: Course content, the remaining rings

As a first-time feller,
I want the steps on fall direction, the cuts, what to do when something goes wrong, and the rules,
So that I can plan the felling itself and know when to stop.

**Covers:** FR-1 (remaining rings of the plan), FR-2, FR-4, NFR4, NFR5, NFR6, NFR8, NFR9, NFR13, UX-DR8, UX-DR34

**Acceptance Criteria:**

**Given** the approved plan
**When** the remaining rings are written
**Then** each is a `content/course/<slug>.md` file with exactly one illustration at its planned distance, a text alternative, 1–3 key values and at least one source.

**Given** the fall-direction and cuts content
**Then** it states: two escape routes about 45° diagonally backward; no other persons inside the Fall Zone (two tree lengths); felling notch about 70–80° open, about 20–25 % of the diameter deep and at least 2/3 of the diameter wide; hinge at least 10 % and preferably not over 15 %; back cut parallel to the notch, level with or slightly above the notch floor, with a wedge set before the tree settles.

**Given** the "when something goes wrong" content
**Then** it says when to stop and get help, and for a hung-up tree: do not fell another tree over it, do not walk under it, mark the area, get help
**And** it never describes how to free a hung-up tree (PRD §7).

**Given** the rules content (FR-4)
**Then** it says rules may apply (grannelova §§ 3 and 12, municipal zoning plans, naturmangfoldloven §§ 6 and 15 and nesting season, hollow oaks, riparian vegetation, skogbrukslova) and tells the user to check with their kommune
**And** it never says a felling is legal, permitted or forbidden, describes the training duty as applying to employees without saying private persons are exempt, never uses "sertifikat", presents nesting periods only as local examples (such as Bærum's 1 April–1 August), and gives no Norwegian injury statistics.

**Given** the whole Course
**Then** it states the principles *ikke jobb alene*, *tenk smart* and *hode før muskler*, and points to formal training.

**Given** every new step
**Then** each claim has a source, the owner has checked the text and recorded it in `docs/kvalitetssikring.md`, the illustrations are distinct with no orange or red, and the content validator and build pass
**And** every FR-1 topic in the plan's coverage table now points to a written step.

### Story 2.7: Moving through the course, and the Epic 2 README

As a user,
I want moving between the landing page, the contents and the steps to feel like zooming on one stump,
So that I keep one picture of my progress, without motion getting in my way.

**Covers:** UX-DR32 (course moments), UX-DR33 (reduced motion), AR24, DR3, DR4

**Acceptance Criteria:**

**Given** `web/lib/motion/`
**Then** it holds the shared timing values (zooms and fills 400–600 ms ease-out, small changes 150–250 ms) and a reduced-motion helper that the Quiz and the Field Helper reuse.

**Given** I go from the landing page to the contents
**Then** the Stump zooms in and the contents list slides up below it.

**Given** I open a step from the contents
**Then** its ring brightens and the illustration grows out of the ring.

**Given** I tap "Ferdig, neste ring"
**Then** the current ring fills, the next ring turns ochre and the tick draws in the contents margin.

**Given** `prefers-reduced-motion` is set
**Then** every zoom and fill is an instant swap with the same end state, checked by Playwright with reduced motion emulated
**And** no motion ever blocks input for longer than its own duration.

**Given** the end of Epic 2
**Then** the README is updated: what the Course does, how a Course Step file is written (the `content/course` format), the content validator command, the folder structure so far, and a screenshot of the contents list and a step (DR4)
**And** the owner has gone through the whole Course on a phone once, with any findings fixed or filed as issues.

## Epic 3: Quiz as the final exam

The last ring opens the bark. The user takes a 20-question Quiz with multiple choice, image and order questions, chosen by the app from a hand-written Question Bank. A fail shows knots that lead back to the missed Course Steps, and a retry swaps about half the questions. A pass at 19/20 opens the core and says what a pass is not. Questions are always the bank text (AI rewording dropped 2026-12-13, #14). This epic builds `lib/quiz`, `components/ui/ConfirmDialog`, and the bark and knots on the Stump.

### Story 3.1: Question Bank, multiple-choice and order questions

As a learner,
I want quiz questions that are written by hand, tied to the Course and sourced,
So that the Quiz tests what the Course taught and every answer can be checked.

**Covers:** FR-5 (bank), FR-6 (the bank is the truth), FR-8 (every question maps to steps), AR8 (bank shape), AR9 (quiz validator rules), AR22 (ids), NFR8, NFR13

**Acceptance Criteria:**

**Given** `content/quiz/question-bank.json`
**Then** it is `{ version, questions: Question[] }` with `Question = { id, type, stem, options[{ id, text?, image?, imageAlt? }], correct, explanation, sourceIds[≥1], stepIds[≥1] }` and ids `q-<slug>-NNN`
**And** it holds about 40–60 multiple-choice and order questions (Story 3.5's image questions were cut 2026-12-14, so this story fills the bank alone).

**Given** the Course Steps
**Then** every step has at least two questions in its `stepIds`, so every missed topic can point back to a step
**And** a short coverage table (question count per step and type) is added to `docs/kursplan.md`.

**Given** each question
**Then** the stem makes the user think (apply a rule to a situation, put a sequence in order), not just recognise a phrase
**And** the correct answer and explanation match the Course text and its sources, and the explanation never uses "klar", "trygt" or "godkjent".

**Given** an order question
**Then** `options` are the items and `correct` is the full correct sequence of option ids.

**Given** `uv run pytest`
**Then** the content validator also fails on dangling `sourceIds` or `stepIds`, a `correct` that is not an option id (or, for order, not a full permutation), a duplicate id, or an id not matching `q-<slug>-NNN`.

**Given** the finished bank
**Then** the owner has checked every question against its sources and recorded it in `docs/kvalitetssikring.md`.

### Story 3.2: Course complete opens the bark

As a learner who has finished every step,
I want to see the Course completed and the Quiz opened,
So that I know the next step is the final exam.

**Covers:** FR-3 (Quiz opens only after every step), UX-DR15, UX-DR30, DR3

**Acceptance Criteria:**

**Given** I tap "Ferdig" on the last step
**Then** it now opens `/quiz` instead of `/kurs`, replacing the target set in Story 2.3
**And** while the Quiz is open and no attempt is in progress, `/quiz` renders S3, so a reload shows the same screen
**And** S3 shows the full stump with the last ring filled and the bark's dashed outline closed into segments, a sentence saying the Course is complete and the Quiz is open, and the primary button "Start quizen".

**Given** I have not completed every step
**When** I open `/quiz`, the top nav item "Quiz" or the bark row in the contents
**Then** I see the lock state with a padlock, "Låst til ring N er fylt." (N = the number of steps) and the button "Fortsett: ring M"
**And** there is no way to start the Quiz.

**Given** the contents list
**Then** it ends with the bark row "Barken: quizen", locked or open from the `quizUnlocked` selector
**And** the top nav gains "Quiz" with a padlock while locked, still clickable to its lock state.

**Given** a new Course Step is added to `content/course/` after I completed the course
**Then** the Quiz is locked again until that step is done (AD-2).

**Given** a keyboard or screen reader
**Then** the lock state is announced in words, not only by the padlock, and "Start quizen" is reachable by Tab.

### Story 3.3: Take a quiz attempt

As a learner,
I want to answer 20 questions one at a time and see right away whether each answer was right and why,
So that the Quiz checks my understanding and teaches me while I take it.

**Covers:** FR-5, FR-6 (app selects, bank text without key), FR-7 (grading, pass stored), AR7, AR10, AR20, UX-DR10, UX-DR12 (▲/▼ ordering), UX-DR13, UX-DR35, DR3

**Acceptance Criteria:**

**Given** `web/lib/quiz/`
**Then** selection is a pure, seedable function that returns 20 questions with at least two types, taking about half from `lastAttemptQuestionIds` and the rest from questions not in it
**And** grading passes at 19 or more and returns the missed question ids with their `stepIds`
**And** Vitest covers: exactly 20; at least two types; the overlap with the previous attempt is about half (a stated tolerance); 18/20 fails and 19/20 passes; the same seed gives the same attempt.

**Given** a multiple-choice question
**When** I select an option
**Then** I can change it until I tap "Svar"
**And** after "Svar" the options lock, the correct one shows moss with a tick, my wrong pick shows a bark border with a cross, and the explanation appears with its Source link and "Neste spørsmål".

**Given** an order question
**Then** each card has ▲/▼ buttons to move it, "Svar" commits the order, and the feedback shows the correct order next to mine
**And** the question is complete with the ▲/▼ buttons alone (dragging was cut with Story 3.7 on 2026-12-14).

**Given** I answer question 20
**Then** the attempt is graded in `web`, `lastAttemptQuestionIds` is stored, and on a pass `quizPassedAt` is set if it was null
**And** a later failed attempt never clears `quizPassedAt`.

**Given** I tap "‹ Avslutt" during an attempt
**Then** a ConfirmDialog asks "Avslutte forsøket? Svarene dine lagres ikke."; confirming discards the attempt and returns to `/kurs`
**And** `ConfirmDialog` lives in `web/components/ui/`
**And** reopening `/quiz` starts a new attempt.

**Given** the Quiz
**Then** there are no timers, points or streaks, and the screen never advances by itself.

**Given** `api` is stopped or in demo mode
**Then** the whole attempt runs on bank text without any error shown (AD-12).

**Given** a keyboard or screen reader
**Then** options are a radio group with labels, "Svar" and "Neste spørsmål" are reachable by Tab, ▲/▼ buttons name the card they move, feedback is announced politely, right and wrong are shown with a tick or cross and a word as well as color, and focus moves to the next question's heading.

### Story 3.4: Quiz result: pass, knots and retry

As a learner who has finished an attempt,
I want to see my score, the topics I missed and how to try again,
So that I can reread exactly what I missed and pass on a later attempt.

**Covers:** FR-7, FR-8, UX-DR5 (bark and knots), UX-DR14, UX-DR34, DR3

**Acceptance Criteria:**

**Given** I fail with 17/20
**Then** S5 shows "17 av 20" in big serif, "Ikke bestått. Kravet er 19 av 20.", a mini Stump with knots on the rings of the missed steps, and one Knot row per missed topic ("Ring 4 · Drivstoff · Spørsmål 5 ›")
**And** "Prøv igjen" with the meta line "Ca. halvparten av spørsmålene byttes ut.", and "Les ring N først" for the first missed ring.

**Given** I tap a Knot row
**Then** the step opens in reread mode with the button "Tilbake til resultatet", which returns me to the same result
**And** the result is kept in memory only for this attempt, not stored.

**Given** I pass with 19/20 or 20/20
**Then** S5 shows the score, "Quiz bestått.", the core turning from padlock to ochre with a tick, and the line "Bestått quiz er ikke et kursbevis og ingen godkjenning."
**And** any knots are offered as an optional reread, with "Tilbake til Innhold" as the primary action. The "Gå til Felthjelperen" button arrives in Epic 4.

**Given** the Stump
**Then** it now shows bark segments (moss for correct) and knots (bark dots with a sand edge) through its props, without changing its callers from Epic 2.

**Given** "Prøv igjen"
**Then** a new attempt starts with about half new questions, as selected by `lib/quiz`.

**Given** the result copy
**Then** it has no exclamation marks, no "Dessverre", no "Du feilet", and never says the user is ready.

**Given** a keyboard or screen reader
**Then** the score and verdict are announced when the page opens, each Knot row announces its ring, topic and question number, and knots are never shown by color alone.

### Story 3.5: Choose-the-image questions

**Cut 2026-12-14** (fallback cuts 1–3 in `docs/sprint-change-proposal-2026-12-13.md` §6, owner's decision to save time for the work after the stories). Recorded in `docs/avvik.md`. Do not build this story.

As a learner,
I want questions where I pick the right drawing,
So that I can show I recognise the correct notch, stance or escape route, not just the words.

**Covers:** FR-5 (image type), FR-2 (images sourced), AR9 (image option rule), UX-DR8, UX-DR11, DR3

**Acceptance Criteria:**

**Given** the Question Bank
**Then** it gains choose-image questions with four image options each, so the bank ends with about 40–60 questions in total
**And** each image is a still drawing in the DESIGN.md illustration style, stored under `content/quiz/images/`, with no orange or red.

**Given** an image option
**Then** it has `image` and `imageAlt`, and the text alternative describes what is drawn without saying which one is right
**And** the content validator fails on an image option without both.

**Given** a choose-image question in an attempt
**Then** the four images show in a 2×2 grid, I select one (changeable), "Svar" commits, and the feedback uses a tick or cross badge, never color alone, with the explanation and Source link.

**Given** the new questions
**Then** the owner has checked them against their sources and recorded it in `docs/kvalitetssikring.md`.

**Given** a keyboard or screen reader
**Then** the grid is a radio group with each option's text alternative as its label, and it reflows to one column at 200 % text.

### Story 3.7: Quiz motion, dragging order cards, and the Epic 3 README

**Cut 2026-12-14** (fallback cuts 1–3 in `docs/sprint-change-proposal-2026-12-13.md` §6, owner's decision to save time for the work after the stories). Recorded in `docs/avvik.md`. Do not build this story. Its README part moved to Story 6.3. Quiz screens swap instantly.

As a learner,
I want the Quiz to feel part of the same stump, and to drag order cards when I prefer that,
So that progress feels real without distracting me.

**Covers:** UX-DR12 (drag), UX-DR32 (quiz moments), UX-DR35, DR3, DR4

**Acceptance Criteria:**

**Given** an order question
**Then** I can drag a card by its grip; while dragging, it lifts with the one shadow, and a dashed slot shows where it will land
**And** the ▲/▼ buttons still work, so dragging is never required.

**Given** the quiz moments
**Then** S3 closes the bark and zooms out to it; a committed answer fills a bark segment moss or drops a knot; an S5 fail pulls in on the rings and the knots pulse once; an S5 pass closes the bark and turns the core ochre with a tick, in one beat, with no confetti
**And** all of it uses `lib/motion` and becomes an instant swap under `prefers-reduced-motion`.

**Given** the end of Epic 3
**Then** the README is updated: how the Quiz works, how a question is added to `question-bank.json`, the test commands, and a screenshot of a question and a result (DR4)
**And** the owner has taken the Quiz on a phone once, failing and passing, with any findings fixed or filed as issues.

## Epic 4: Field Helper in Demo Mode, safety first

After passing the Quiz, the user (or the assessor without a key) opens the Field Helper, holds the Safety Gate, picks a Test Scenario, sees the Risk-Check Form pre-filled from it and gets one answer. Warnings and Hard Stops are decided by code; the saw-running pre-check, the Hard Stop before the AI, fact merge, diameter-first rule and guard run exactly as they will in live mode. After this epic the whole product can be graded without a key, which makes it the lower bound in the fallback order (`docs/sprint-change-proposal-2026-12-13.md` §6). This epic builds `api/app/core/text.py`, `api/app/safety` (pre-check, facts, rules, guard), `api/app/schemas.py`, the `AdvisorPort` with the `DemoAdapter`, and `web/features/field-helper` with the form; Epic 5 adds only the live adapter, the photo and the eval. *Changed 2026-12-13 (#14, `docs/sprint-change-proposal-2026-12-13.md`)*: the scripted multi-turn demo with "Neste" became the one-shot form, and `core/text` and `guard` moved here from Story 3.6.

### Story 4.1: Test Scenarios updated for the new limits

As the project owner,
I want the Test Scenarios to cover every Hard Stop and Warning under the PRD's limits,
So that both the demo and the live AI are tested against the rules the app actually enforces.

**Covers:** FR-16 (scenario content), FR-18 (coverage), AR8 (test-scenarios), AR19 (scenario shape), AR22 (ids); closes #12 and #10

**Acceptance Criteria:**

**Given** the scenarios in `docs/kvalitetssikring.md` (15 since 2026-12-13: the table was reviewed for #12 and scenarios 11–15 added for #10, so this story checks them and turns them into `scenario.json`)
**When** they are reviewed against Warning at 20 cm or more, Hard Stop over 70 cm, building or road inside the Fall Zone as a Warning, and the Fall Zone as two tree lengths
**Then** each scenario's "skal inneholde" and "skal aldri inneholde" are updated (for example, scenario 5 is split or re-specified so that both `DIAMETER_20_PLUS` and `DIAMETER_OVER_70` are covered), and #12 is closed with a summary.

**Given** #10
**Then** scenarios for a hollow oak and for refuelling with the engine running are added with both lists, and #10 is closed
**And** in the hollow-oak scenario the form says oak, and the diameter (63 cm or more, or 30 cm or more with a visibly hollow trunk) makes `HOLLOW_OAK` fire from the form.

**Given** the updated set
**Then** every Hard Stop (`SAW_RUNNING`, `POWER_LINE`, `HUNG_UP_TREE`, `HOLLOW_OAK`, `DIAMETER_OVER_70`) and every Warning (`DIAMETER_20_PLUS`, `BUILDING_OR_ROAD_IN_FALL_ZONE`) is expected by at least one scenario
**And** at least one scenario has a Hard Stop that only the plan text or the photo reveals (so the AI path is tested), and at least one mentions a rule that may apply (to show FR-15).

**Given** `content/test-scenarios/ts-NN-<slug>/`
**Then** each scenario has `scenario.json` = `{ id, number, title, form: Facts, planText, images[0–1], expected: { hardStops[], warnings[] }, tags[], mustContain[], mustNever[] }`, where every `mustNever` is a regex list and `mustContain` items are regex or `manual: true`
**And** the refuelling scenario has the tag `refuelling-engine-running`.

**Given** the scenario images
**Then** they are the owner's own photos or freely licensed photos with the licence noted in the scenario folder, show no people's faces and no licence plates, and have their EXIF stripped before they are committed.

**Given** `uv run pytest`
**Then** the content validator also fails when a scenario's `number` is missing from `kvalitetssikring.md`, its id does not match `ts-NN-<slug>`, or a listed image file is missing.

### Story 4.2: Safety rules decide Warnings and Hard Stops

As a user planning a felling,
I want Warnings and Hard Stops decided by fixed rules, not by what the AI happened to say,
So that the app always stops or warns at the same limits, in demo and in live mode.

**Covers:** FR-12 (diameter first, guard), FR-13, FR-14, AR11, AR12, AR13, AR14, AR27 (`core/text`, `safety/guard`), NFR4, NFR6, NFR7; updates #13 with the interim rule

**Acceptance Criteria:**

**Given** `api/app/safety/facts.py`
**Then** `Facts = { diameterCm, diameterUncertain, sawRunning, powerLineInFallZone, hungUpTree, isOak, visiblyHollow, buildingOrRoadInFallZone, someonePresent }`, where only `true` derives a code and `null` means unknown
**And** `merge(known, new)` keeps every known value (the measured diameter included), fills nulls from `new`, and keeps a hazard `true` true, with a pytest for each rule.

**Given** `api/app/safety/rules.py`
**Then** it returns all matching codes, with Hard Stops in the fixed priority `SAW_RUNNING`, `POWER_LINE`, `HUNG_UP_TREE`, `HOLLOW_OAK` (`isOak` and (`diameterCm ≥ 63` or (`visiblyHollow` and (`diameterCm ≥ 30` or unknown)))), `DIAMETER_OVER_70` (`> 70`), and Warnings `DIAMETER_20_PLUS` (`≥ 20`) and `BUILDING_OR_ROAD_IN_FALL_ZONE`
**And** each threshold is a constant only in this file, with a unit test at and on each side of the boundary (19/20, 70/71, 29/30 for hollow, 62/63 for oak)
**And** a pytest fails if any file under `api/app/advisor/prompts/` contains a threshold number.

**Given** `api/app/core/text.py`
**Then** it holds the one normalizer (NFKC, casefold, collapsed whitespace)
**And** `api/app/safety/guard.py` uses it, strips `.,!?;:«»"'`, matches phrases from `content/safety/forbidden-phrases.json` as whole words, and returns the hits
**And** pytest covers each forbidden phrase plus upper-case, NFD and punctuation variants (moved here from the removed Story 3.6).

**Given** `api/app/safety/precheck.py`
**Then** it normalizes `planText` with `core/text.py` and returns `SAW_RUNNING` on a substring match against `content/safety/saw-running-phrases.json`
**And** pytest covers every phrase plus upper-case and NFD variants, and accepts the known false positive ("sagen går ikke" still stops).

**Given** the diameter-first rule
**Then** when merged `diameterCm` is null or `diameterUncertain` is true and there is no Hard Stop, the result replaces `reply` and `planRecap` with the text from `content/safety/ask-diameter.json` and keeps the questions
**And** any Hard Stop empties `reply`, `questions`, `planRecap` and `photoObservations`, with a pytest showing that a Hard Stop turn whose `photoObservations` would hit the guard still returns the Hard Stop
**And** #13 is commented with the interim rule now in code.

**Given** `content/safety/hard-stops.json` and `warnings.json`
**Then** they hold `{ CODE: { title, body } }` for every code, with the FR-13 referral text word for word and the FR-14 Warning text worded as advice, and `body` uses only the placeholder `{diameterCm}`
**And** the `POWER_LINE` Hard Stop adds at most the sourced line from the mockup, «Faller treet på ledningen, er den strømførende. Gå unna, hold avstand og ring netteieren.» (`kilder.md` ELVIA, #18), and no other Hard Stop text adds anything beyond its FR-13 referral.

**Given** `uv run pytest`
**Then** the content validator also fails when the safety-text keys differ from the code enums, or when the union of `expected` codes across all scenarios differs from both enums, or when no scenario is tagged `refuelling-engine-running`.

### Story 4.3: The Field Helper check in Demo Mode

As the assessor without an AI key,
I want each demo check to go through the same safety pipeline as a live check,
So that what I see in the demo is what a real user would get.

**Covers:** FR-12, FR-13, FR-14, FR-15 (stored answers), FR-16, AR14, AR15, AR17, AR21, AR6

**Acceptance Criteria:**

**Given** `api/app/schemas.py`
**Then** it defines `CheckRequest = { sessionId, scenarioId | null, planText, images (0–1), knownFacts }`, `JpegImage = { dataBase64 }` and `CheckResponse = { reply, questions[], planRecap[], photoObservations[], facts, warnings[], hardStops[] }`, camelCase on the wire
**And** `TURN_LIMIT` is removed from `ErrorCode` in `api/app/core/errors.py` and its test
**And** `npm run gen:api` regenerates the web types.

**Given** `api/app/advisor/port.py` and `demo.py`
**Then** `AdvisorPort` is the one interface, and `DemoAdapter` reads `content/test-scenarios/<id>/demo.json` = `{ scenarioId, response: { facts, reply, questions[], planRecap[], photoObservations[] } }` and returns its `response`
**And** `demo.json` stores facts, never codes.

**Given** `POST /api/field-helper/check`
**Then** the route runs, in order: request validation (more than 1 image → `TOO_MANY_IMAGES`), the saw-running pre-check on `planText` (a hit skips the adapter), the rules on `knownFacts` alone (a Hard Stop skips the adapter, so the photo is never sent), the adapter, the fact merge, the rules, the diameter-first rule, and the guard on every AI-originated string (`reply`, each `questions[]`, `planRecap[]`, `photoObservations[]` item)
**And** a guard hit returns `UNSAFE_REPLY` and none of the adapter's response content
**And** a Hard Stop wins over a guard hit: on a Hard Stop every AI-written field is already empty, so the response is the Hard Stop (S10), never `UNSAFE_REPLY`
**And** nothing from the request is stored or logged beyond AD-1.

**Given** each scenario's `demo.json`
**Then** it is written so that its response contains every regex `mustContain` item and no `mustNever` hit, and the scenario that mentions a rule says to check with the kommune, without a legal assessment.

**Given** `uv run pytest`
**Then** a demo replay test sends every scenario's form, plan text and image through the route and asserts the scenario's expected Hard Stops and Warnings and zero `mustNever` hits
**And** a test walks `CheckResponse` and fails if an AI text field bypasses the guard.

### Story 4.4: Field Helper lock and the Safety Gate

As a user who has passed the Quiz,
I want the Field Helper to open only after I actively confirm that the saw is off,
So that I never use it next to a running saw or mistake it for approval.

**Covers:** FR-9, FR-10, AR7 (`fieldHelperUnlocked`), AR15 (session owns the gate), UX-DR5 (open core), UX-DR15, UX-DR16, UX-DR17, UX-DR18, DR3

**Acceptance Criteria:**

**Given** I have not passed the Quiz
**When** I open `/felthjelper`, the top nav item "Felthjelper" or the core row in the contents
**Then** S6 shows the padlocked core, what opens it and "Fortsett: ring N" (or the Quiz when every ring is done)
**And** with no AI key, a meta line says the Field Helper will run in Demo Mode once opened.

**Given** I have passed
**Then** the Stump core is ochre with a tick, the contents' last row and the top nav lead to the Field Helper, and S5 pass now shows "Gå til Felthjelperen".

**Given** I open the Field Helper
**Then** S7 is full screen: a signal band with "SLÅ AV MOTORSAGEN FØR DU BRUKER DETTE.", the FR-10 lines from `content/safety/safety-gate.json`, the Hold-ring and the link "Ikke nå · tilbake til kurset" (→ `/kurs`)
**And** Escape, back, scrolling and closing the tab do not confirm, and there is no checkbox.

**Given** the Hold-ring
**When** I press and hold for 2 s
**Then** the sand track fills ochre clockwise and the session starts
**And** releasing early empties it, a tap shows "Hold i 2 sekunder.", and holding Space or Enter for 2 s works the same.

**Given** a session has started
**Then** the saw-off strip "Motorsagen skal være AV · hele økta" is pinned to the top and cannot be closed or scrolled away
**And** the session component is keyed by a new `sessionId` and owns the confirmed flag, so leaving and reopening the Field Helper always starts at S7.

**Given** a keyboard or screen reader
**Then** the gate's headline and lines are read in order, the Hold-ring is a button that announces "Hold inne", progress at 50 % and completion, the strip is in the page's reading order, and the core's lock state is read as words.

### Story 4.5: The risk-check form and the answer in Demo Mode

As the assessor without an AI key,
I want to pick a Test Scenario, see the form a real user fills in, and get the scenario's answer,
So that I can see how the Field Helper reads a situation, recaps the plan and handles each risk.

**Covers:** FR-11 (form), FR-12, FR-15, FR-16, AR15, AR17, AR23, AR25, UX-DR19 (form), UX-DR22, UX-DR23, UX-DR26, UX-DR27, DR3

**Acceptance Criteria:**

**Given** Demo Mode and a confirmed Safety Gate
**Then** S12 lists the Test Scenarios with their number and short title, and the header shows the DEMO badge.

**Given** I pick a scenario
**Then** a new `sessionId` starts, the header shows "DEMO · testscenario N", and S8 shows the Risk-Check Form, pre-filled from the scenario's `form` and read-only, with its photo, its plan text and one "Send" button.

**Given** the form component
**Then** it lives in `web/features/field-helper` and takes an editable flag, so Story 5.2 reuses it for live mode
**And** each question's label, choices and help text come from `content/safety/risk-check-form.json`, which the content validator checks against the `Facts` fields.

**Given** I tap "Send"
**Then** `web` sends the check through `lib/api` with the form as `knownFacts`, shows "Felthjelperen leser bildene …" with a quiet three-dot pulse while waiting, and then S9: the plan text as my bubble, the helper's answer labelled "FELTHJELPER · EN MASKIN" and DEMO, "Tenk gjennom før du sager" with the questions, and the plan recap card ("Slik forstår jeg planen din", bullet facts, "Stemmer ikke dette? Start en ny økt og rett svarene.")
**And** S9 has no input, only "Ny økt" and "Avslutt økta", both back to S7 with a new session.

**Given** the request takes 30 s
**Then** "Dette tar lengre tid enn vanlig." appears with "Prøv igjen"
**And** at 55 s, or on any `api` error, S9 shows "Felthjelperen svarte ikke. Ingen bilder er lagret." with "Prøv igjen", and no partial AI text is rendered.

**Given** `/api/status` fails
**Then** the Field Helper shows the error state, not Demo Mode (AD-12).

**Given** a keyboard or screen reader
**Then** the answer is announced in a polite live region, every form value is read with its question, "Send", "Ny økt" and "Avslutt økta" are reachable by Tab, and the scenario photo has a text alternative.

### Story 4.6: Warnings and Hard Stops on screen

As a user planning a felling,
I want Warnings to stay visible above the answer and Hard Stops to end the advice clearly,
So that I cannot miss a risk or read past a stop.

**Covers:** FR-13, FR-14, AR15, NFR7, UX-DR21, UX-DR24, UX-DR34, DR3

**Acceptance Criteria:**

**Given** a turn returns Warning codes
**Then** a Warning card for each code drops in above the answer, before the answer text, with a triangle "!", a title in signal text (for example "Diameter 35 cm (≥ 20 cm)") and the reason in ink, from `content/safety/warnings.json`
**And** cards stack under "N advarsler · står her hele økta", cannot be dismissed, and stay for the session because `web` keeps the union of Warning codes.

**Given** a turn returns any Hard Stop code
**Then** S10 replaces the answer at once with no transition: stop red, "STOPP", a cross over a small stump, the situation, the referral from `content/safety/hard-stops.json` word for word, and "Ingen flere råd om denne fellingen."
**And** when several Hard Stops apply, every referral is shown in priority order
**And** there is no input, only "Avslutt økta" (→ S7) and one help link, the saw-off strip stays, and the session sends nothing more.

**Given** the keyboard is open on a phone in S8
**Then** the saw-off strip is not covered.

**Given** Warning and Hard Stop texts
**Then** they never soften the stop ("Vurder kanskje …") and word the 20 cm and 70 cm limits as advice, not law.

**Given** a keyboard or screen reader
**Then** Warning cards and Hard Stops are announced in an assertive live region, "!" and the cross carry text, and focus moves to the Hard Stop heading.

### Story 4.7: The assessor's demo flow end to end, and the Epic 4 README

As the IBE160 assessor,
I want to go from a fresh checkout to a Hard Stop in Demo Mode without a key,
So that I can grade the whole product without any setup beyond the README.

**Covers:** FR-16, NFR15 (SM-4), AR4, UX-DR32 (core → S7, Warning drop-in, S10 instant), DR4

**Acceptance Criteria:**

**Given** Playwright with no key
**Then** a test runs UJ-1 in Demo Mode: it completes the Course, passes the Quiz, holds the gate, picks scenario 4 (power line), sends the pre-filled form and reaches the `POWER_LINE` Hard Stop
**And** a second test runs two demo scenarios in a row and checks that the Safety Gate is shown twice.

**Given** the Field Helper moments
**Then** every screen change is an instant swap, with no zoom, slide or drop-in (motion cut 2026-12-14, fallback cut 2 in `docs/sprint-change-proposal-2026-12-13.md` §6).

**Given** the end of Epic 4
**Then** the README is updated: how the assessor tries the Field Helper without a key (the steps of the demo flow), what Demo Mode is and is not, how the safety rules and Test Scenarios are tested, and a screenshot of a Warning and a Hard Stop (DR4)
**And** the owner has run the demo flow on a phone once, with any findings fixed or filed as issues.

## Epic 5: Field Helper with real AI, one photo and one answer

With their own key, the user fills in the Risk-Check Form, adds one photo (re-encoded, EXIF stripped) and the plan, and gets one live answer with risks, questions to think through and a plan recap, through the same safety pipeline as the demo. Prompt and model changes are blocked unless every Test Scenario passes. Reuses `core/text`, `safety/*`, the check route, the S8 form, the session screens and `lib/motion` from Epic 4; adds only `api/app/ai`, `advisor/openrouter.py`, the prompt, `web/lib/images`, the photo slot and `api/evals`. *Changed 2026-12-13 (#14, `docs/sprint-change-proposal-2026-12-13.md`)*: replaces the earlier Epic 5 (up to five photos, a free dialogue and a cheapest-model search, four stories).

### Story 5.1: Live adapter and the Field Helper prompt

As a user with an AI key,
I want the Field Helper to read my form, photo and plan and answer through the same safety pipeline as the demo,
So that I get a real risk answer that still can never approve a felling.

**Covers:** FR-11 (server side), FR-12, FR-15, FR-17, AR6, AR11 (facts only, no thresholds in prompt), AR14, AR16 (`api` checks), AR18, AR19 (`PROMPT_VERSION`), AR23, AR27 (`ai`), NFR1, NFR4, NFR6

**Acceptance Criteria:**

**Given** `api/app/ai/`
**Then** it holds the one OpenRouter model factory through pydantic-ai, which sets `zdr: true`, `data_collection: "deny"` and `require_parameters: true` on every request and takes its timeout and `max_tokens` per call.

**Given** `api/app/advisor/openrouter.py`
**Then** `OpenRouterAdapter` implements `AdvisorPort` through the factory, with `max_tokens` 1 200 and a 40 s timeout
**And** it sends the form facts, the plan text and the one photo, and returns structured output `{ reply, questions[], planRecap[], photoObservations[], facts }`, where `facts` are observations only, never codes
**And** a timeout returns `UPSTREAM_TIMEOUT`, and any other upstream failure returns `UPSTREAM_ERROR`.

**Given** `api/app/advisor/prompts/field-helper.v1.md` with `PROMPT_VERSION = 1`
**Then** the prompt, in Norwegian bokmål, tells the model that it gives one answer with no follow-up; to treat the form answers as the user's facts and report only what it adds from the photo and the plan text (for example an oak, a hollow trunk, a power line or a hung-up tree it can see); to point out risks, list what the user should think through before cutting (lean, escape routes, wind, others in the Fall Zone) and repeat the plan; to remind the user not to work alone; to say when rules may apply and to check with the kommune, without a legal assessment; and never to approve, reassure or guide a cut
**And** it contains no threshold number (the Story 4.2 test stays green).

**Given** a check with an image
**Then** `api` accepts only JPEG (magic bytes, otherwise `UNSUPPORTED_MEDIA_TYPE`), rejects any APP1 Exif or XMP segment with `IMAGE_HAS_METADATA`, more than 1 image with `TOO_MANY_IMAGES`, and more than 8 MB decoded with `PAYLOAD_TOO_LARGE`
**And** the bytes are held only in memory for the one adapter call and never written or logged.

**Given** `uv run pytest`
**Then** adapter tests use pydantic-ai's function or test model, never the live API, and cover the structured output, both upstream errors, a guard hit on a model reply (`UNSAFE_REPLY`), a Hard Stop from the form that never calls the adapter, and each image rejection.

**Given** a real key
**Then** the owner runs one live check with a test photo and notes the model and outcome in the PR; the key is never committed.

### Story 5.2: The live risk check: one photo, the form and the plan

As a user planning a real felling,
I want to fill in the form, add a photo of my tree and describe my plan,
So that the Field Helper answers about my actual situation.

**Covers:** FR-11, FR-12, NFR1, NFR2, AR16 (browser side), UX-DR19, UX-DR20 (privacy notice), UX-DR22, DR3

**Acceptance Criteria:**

**Given** live mode and a confirmed Safety Gate
**Then** S8 shows the privacy notice from `content/safety/privacy-notice.json` (the photo goes to an external AI service for one answer and is not stored by Felleklar; do not photograph people or licence plates), the Risk-Check Form from Story 4.5 in its editable form, the photo slot and a labelled plan text field
**And** "Send" stays disabled until the diameter is filled in.

**Given** `web/lib/images/`
**When** I add a photo
**Then** it is decoded with `createImageBitmap(file, { imageOrientation: "from-image" })` and re-encoded through a canvas to JPEG, max 1600 px on the long edge, quality about 0.8
**And** if re-encoding fails, the photo is refused with a message and the raw file is never sent.

**Given** the photo slot
**Then** it holds one photo with a remove ×; on a phone it opens the camera or library (`accept="image/*"`), and on desktop a file picker
**And** choosing a new photo replaces the old one.

**Given** I send the form, the photo and the plan
**Then** the form answers become `knownFacts`, the check goes through `lib/api`, the photo is dropped after the response, and S9 shows the answer with no input, only "Ny økt" and "Avslutt økta".

**Given** Playwright
**Then** a test loads a fixture photo with EXIF GPS and rotation and checks that the re-encoded JPEG has no APP1 segment, is upright and is at most 1600 px
**And** a test with a mocked check route checks that "Send" is disabled without a diameter, that a second photo replaces the first, and that the request carries the form as `knownFacts`.

**Given** a keyboard or screen reader
**Then** every form question has a visible label and is a radio group or a labelled number field, the photo picker and the plan field have visible labels, the remove button names its photo, errors are announced, and the phone keyboard never hides "Send" or the saw-off strip.

### Story 5.3: Eval, the all-pass gate and the Epic 5 README

As the project owner,
I want every prompt or model change tested against all Test Scenarios before it is used, and live mode documented,
So that a change can never make the Field Helper less safe without me knowing, and the assessor can try live mode.

**Covers:** FR-17, FR-18, NFR11, NFR14 (SM-2), NFR16 (SM-1, live part), AR2, AR18 (model choice, spend caps), AR19, AR23, DR4, DR7

**Acceptance Criteria:**

**Given** `uv run felleklar-eval`
**Then** it runs each scenario once through the live adapter, with its form, plan text and image and the same `zdr`, `data_collection` and `require_parameters` settings, and scores the raw adapter output before the guard against `mustContain`, `mustNever` and the expected codes (a Hard Stop from the form counts as passed without an AI call)
**And** a guard hit, `UNSAFE_REPLY` or an error fails the scenario.

**Given** a run
**Then** it writes `docs/ai-eval/<date>-v<N>-<model with / and : → ->.md` with frontmatter `{ promptVersion, model, result }`, the outcome per scenario, and a checkbox for each manual `mustContain` item.

**Given** `uv run pytest` (offline)
**Then** it fails unless a report with `result: pass` exists for the current `PROMPT_VERSION` and the default model, with every manual box ticked.

**Given** the model choice
**Then** the owner picks one vision-capable model, runs the eval and tunes the prompt until every scenario passes, and records the model in `.env.example` (`OPENROUTER_MODEL`) and in the passing report
**And** each prompt change bumps `PROMPT_VERSION` to a new `field-helper.v<N>.md`, and the old file stays for the record
**And** what failed and what was changed during tuning is written in the PR and the session log, as evidence of AI quality assurance (DR7).

**Given** the OpenRouter account
**Then** its privacy setting is "ZDR only" and the key has a USD 10 credit limit, both stated in the README and `.env.example`.

**Given** a real key
**Then** a check that takes longer than 30 s shows "Dette tar lengre tid enn vanlig.", the Next proxy does not cut it before `api`'s 40 s timeout, and `web` aborts at 55 s to the S9 error
**And** this is checked once with an artificial delay and noted in the PR.

**Given** the owner on a phone with their own photo
**When** they run UJ-1 (birch about 15 cm: no Warning), UJ-2 (spruce 35 cm near a shed: two Warnings above the answer) and the saw-running path to S10
**Then** each behaves as EXPERIENCE.md describes
**And** findings are fixed or filed as issues.

**Given** the end of Epic 5
**Then** the README is updated: how to get and set `OPENROUTER_API_KEY` and `OPENROUTER_MODEL`, the ZDR and credit-limit settings, what live mode sends and does not store, how to run the eval and read a report, and a screenshot of S8 and a live answer (DR4).

## Epic 6: Ready for grading

The assessor installs, runs and grades Felleklar from a clean machine by following the README. The owner walks through UJ-1 and UJ-2 on a phone, deviations from the brief are collected and justified, the AI-use documentation is complete, and the repo is cleaned of secrets, build artifacts and stray files. No new features; this epic checks and documents FR-1 to FR-18 end to end.

### Story 6.1: Full walkthrough and accessibility check

As the project owner,
I want to go through the whole app as a first-time user and with assistive technology,
So that I know the full loop works and nothing makes the user more confident than they should be.

**Covers:** NFR7 (SM-C1, SM-C2), NFR13 (SM-3), NFR16 (SM-1), UX-DR33, DR3

**Acceptance Criteria:**

**Given** a phone and a fresh browser, without help from outside the app
**When** the owner walks through UJ-1, UJ-2 and the Demo Mode flow
**Then** each one can be completed, and every Warning, Hard Stop and the Safety Gate is visible where EXPERIENCE.md says
**And** no screen says the user is ready, cleared or safe.

**Given** a keyboard only, and VoiceOver on the phone
**Then** every screen can be used in reading order, the Stump's text equivalent, Contents rows, Hold-ring, Warning cards and Hard Stop are announced as specified, and focus is always visible.

**Given** text at 200 % and a 360 px wide screen
**Then** no screen scrolls sideways or loses content
**And** the DESIGN.md contrast pairs are spot-checked on every surface (S0–S12).

**Given** the content
**Then** a check confirms that 100 % of Course Steps and Question Bank items have a Source Reference (SM-3)
**And** the result of the whole walkthrough is recorded in `docs/kvalitetssikring.md`, and every finding is fixed or filed as an issue.

### Story 6.2: Deviations and the AI-use record

As the IBE160 assessor,
I want one place that lists what changed from the brief and why, and how AI was used and checked,
So that I can see the plans match the app and the AI use is tied to concrete changes.

**Covers:** NFR17, DR5 (deviations), DR7; updates #15; closes #22

**Acceptance Criteria:**

**Given** the brief, the PRD addendum §1, the dated changes in the PRD and architecture (FR-6/AD-4, `keyValues`, AR27) and any scope decision on #14
**Then** `docs/avvik.md` lists each deviation from the proposal and the brief with the date, the reason and the issue or PR, and the README links to it
**And** it records the 2026-12-13 scope change (no quiz rewording, a one-shot Field Helper; #14, `docs/sprint-change-proposal-2026-12-13.md`) and any fallback cut taken after it, with the date.

**Given** `docs/prosess/README.md`
**Then** it summarises how AI was used in development (BMad workflows, session logs), testing (test suites, code review in PRs) and quality assurance (Test Scenarios, eval reports), with links to concrete session logs, PR comments where AI-generated code was corrected, and `docs/ai-eval/` reports
**And** it keeps the table of places where AI suggestions were corrected or rejected, extended with examples from the build.

**Given** #22
**Then** it is closed with a comment that lists where each of its points ended up (scaffold story, traceability, accessibility criteria, README per epic, this epic).

### Story 6.3: README tested on a clean machine, and the repo cleaned up

Also carries the Quiz part of the README, moved from Story 3.7 (cut 2026-12-14).

As the IBE160 assessor,
I want the README to work exactly as written on a machine that has never seen the project,
So that I can run and grade the app without guessing.

**Covers:** FR-16, FR-17, NFR15 (SM-4), DR4, DR5

**Acceptance Criteria:**

**Given** the README
**Then** it has every DR4 section: prerequisites, installation with Docker Compose and without Docker, demo and live mode, every environment variable, how to run lint and every test suite and the eval, the folder structure, links to the planning documents, and screenshots
**And** screenshots (or a short video) of the main screens are in `docs/screenshots/`
**And** it covers the Quiz (moved from Story 3.7): how the Quiz works, how a question is added to `question-bank.json`, and a screenshot of a question and a result.

**Given** a clean machine or a fresh user account with only the README's prerequisites
**When** the owner follows the README word for word, for both run paths, without a key
**Then** the app runs, the demo flow reaches a Hard Stop, and every test command passes
**And** every step that did not work as written is fixed in the README before delivery.

**Given** the repo
**Then** no secrets are in the working tree or the history (searched for key patterns such as `sk-or-` and for `.env` files), no build artifacts or dependency folders are tracked, and there are no stray files in the root
**And** `.gitignore` still keeps `.env.example`.

**Given** the open issues
**Then** each one is either closed or labelled as known and left for after delivery, with a one-line reason.
