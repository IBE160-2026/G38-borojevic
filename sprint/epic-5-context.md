# Epic 5 Context: Field Helper with real AI, one photo and one answer

<!-- Generated from planning artifacts. Regenerate with compile-epic-context if planning docs change. -->

## Goal

With their own OpenRouter key, the user fills in the Risk-Check Form, adds one photo (re-encoded in the browser, EXIF stripped) and a plan text, and gets one live risk answer: risks, questions to think through before cutting, and a plan recap. It runs through the same safety pipeline as Demo Mode, so the AI can never approve a felling or override a Hard Stop. Any prompt or model change is blocked unless every Test Scenario passes. Epics 1-4 are the gradable minimum; this epic can be cut without touching them.

## Stories

- Story 5.1: Live adapter and the Field Helper prompt
- Story 5.2: The live risk check: one photo, the form and the plan
- Story 5.3: Eval, the all-pass gate and the Epic 5 README

## Requirements & Constraints

- One answer per session, no follow-up chat. A new session is the only way to change an answer.
- The answer points out risks from form, photo and plan, lists things to think through (lean, escape routes, wind, others in the Fall Zone), repeats the plan, reminds the user not to work alone, and says when rules may apply (check with the kommune, no legal assessment).
- Never output approval or reassurance ("du er klarert", "det er trygt å fortsette") and never guide a cut in progress. Never advise on protected or hollow oaks, trees near power lines, or hung-up trees.
- If the form or plan text already gives a Hard Stop, no AI call is made and the photo is never sent.
- Privacy: images are never stored, only sent to the provider for the one response. EXIF/location stripped before leaving the device. The privacy notice tells the user the photo goes to an external AI service, is not stored, and that people and licence plates must not be photographed. No accounts.
- The form requires a trunk diameter; "Send" is disabled without it.
- Image limits on the API: JPEG only (magic bytes), no APP1 Exif/XMP, max 1 image, max 8 MB decoded.
- Eval: every Test Scenario is run once on each prompt or model change, scored on raw adapter output before the guard. All must pass with zero "must never contain" hits. Reports are written to `docs/ai-eval/`. Offline pytest fails unless a passing report exists for the current prompt version and default model, with all manual boxes ticked.
- Cost: student budget. The model must accept one image plus text. OpenRouter account on "ZDR only", key credit limit USD 10, both stated in the README and `.env.example`.
- Accessibility floor for UI work: labelled form fields, keyboard reachable, remove button names its photo, errors announced, phone keyboard never hides "Send" or the saw-off strip.
- Each epic updates the README. For this epic: key and model setup, ZDR and credit limit, what live mode sends and stores, how to run the eval and read a report, screenshots of the form and a live answer.
- Every story: one branch and PR, lint and tests pass before push, review findings written as PR comments and in the session log, Norwegian bokmål UI copy, English code.

## Technical Decisions

- Stack: `api` is FastAPI + pydantic-ai-slim[openrouter]; `web` is Next.js App Router with Vitest and Playwright. Only `api` reads `.env` (pydantic-settings). A missing key means Demo Mode, never a crash. Mode is chosen once at startup; `GET /api/status` reports it.
- One shared OpenRouter model factory in `api/app/ai/` sets `zdr: true`, `data_collection: "deny"` and `require_parameters: true` on every request, with timeout and `max_tokens` per call. The adapter and the eval both use it.
- `OpenRouterAdapter` implements `AdvisorPort` (`advisor/openrouter.py`): `max_tokens` 1200, 40 s timeout, structured output `{ reply, questions[], planRecap[], photoObservations[], facts }` where `facts` are observations, never codes. Timeout maps to `UPSTREAM_TIMEOUT`, other failures to `UPSTREAM_ERROR`.
- Prompt: `api/app/advisor/prompts/field-helper.v<N>.md`, active version is the constant `PROMPT_VERSION` (no env override). Each prompt change creates a new file and bumps the version, the old file stays. Prompts must contain no threshold numbers (pytest enforces it). Thresholds live only in `safety/rules.py`.
- Safety is code, shared with Demo Mode: saw-running pre-check, rules on `knownFacts` before the adapter, fact merge (known form values win, hazard `true` stays true), rules, diameter-first rule, and `guard()` on every AI-originated string (`reply`, `questions[]`, `planRecap[]`, `photoObservations[]`). A guard hit returns `UNSAFE_REPLY`. A Hard Stop empties all AI-written fields, so it wins over a guard hit. Safety texts come from `content/safety/` by code and are never AI-written.
- Wire contract: `CheckRequest = { sessionId, scenarioId | null, planText, images[0-1], knownFacts }` with `JpegImage = { dataBase64 }`; `CheckResponse = { reply, questions[], planRecap[], photoObservations[], facts, warnings[], hardStops[] }`. Pydantic is the source, camelCase on the wire, web types generated with `npm run gen:api`. Errors are `{ error: { code, message } }` from the closed `ErrorCode` enum.
- Browser image pipeline in `web/lib/images/`: `createImageBitmap(file, { imageOrientation: "from-image" })`, canvas re-encode to JPEG, max 1600 px long edge, quality about 0.8. No raw fallback: a failed re-encode refuses the photo.
- Eval runner `uv run felleklar-eval` (`api/evals`) reads `content/test-scenarios/<id>/scenario.json` (`form`, `planText`, `images`, `expected`, `mustContain`, `mustNever`), runs each once through the live adapter, writes `docs/ai-eval/<date>-v<N>-<model>.md` with frontmatter `{ promptVersion, model, result }` and manual checkboxes. A form-derived Hard Stop counts as passed without an AI call. A guard hit, `UNSAFE_REPLY` or error fails the scenario.
- Tests: adapter tests use pydantic-ai function/test models, never the live API. Playwright covers EXIF/rotation re-encode with a real canvas and the form with a mocked check route.
- Timeouts: api to OpenRouter 40 s; Next `proxyTimeout` 50 s; web shows "Dette tar lengre tid enn vanlig." at 30 s and aborts at 55 s to the error state "Felthjelperen svarte ikke. Ingen bilder er lagret."
- Logs hold only request id, mode, route, codes, status and latency, never image bytes, user text or AI text. The api is stateless, with no runtime file writes except eval reports.
- Reuse, do not copy: `core/text`, `safety/*`, the check route, the S8 form component (editable flag), session screens and `lib/motion` from Epic 4. Feature folders never import from each other.

## UX & Interaction Patterns

- S8 in live mode: privacy notice (Notice component), the Risk-Check Form in editable form (diameter number field with "Mål stammen i brysthøyde først." when empty; species with Eik as its own choice; yes/no/vet ikke rows for hollow trunk, power line, building/road in Fall Zone, hung-up tree, others present), one photo slot (thumbnail with remove x, or dashed "+"; camera or library on phone, file picker on desktop; a new photo replaces the old one), a labelled plan text field, and "Send".
- Waiting: helper bubble "Felthjelperen leser bildene ..." with a quiet three-dot pulse. After 30 s "Dette tar lengre tid enn vanlig." with "Prøv igjen".
- S9 answer: no input, only "Ny økt" and "Avslutt økta" (both back to the Safety Gate with a new session). Plan text in the user's bubble, one helper bubble labelled "FELTHJELPER · EN MASKIN", "Tenk gjennom før du sager", and the plan recap card. Polite live region. Warning cards stack above the answer; a Hard Stop shows S10 instead. No partial AI text is ever rendered.
- Voice: plain "du", no exclamation marks, never "sertifikat", "godkjent", "klar", "klarert" or "trygt". Hard Stops are never softened.
- Owner phone walkthrough in Story 5.3: UJ-1 (birch about 15 cm, no Warning), UJ-2 (spruce 35 cm near a shed, two Warnings above the answer), and the saw-running path to S10.

## Cross-Story Dependencies

- Depends on Epic 4: safety rules, guard, pre-check, `AdvisorPort`/`DemoAdapter`, the check route, the S8 form, S9/S10 screens, the Test Scenarios and the demo replay test. Epic 1 provides `/api/status`, settings and the wire-contract tooling.
- 5.2 needs 5.1's live adapter and API-side image validation. 5.3 needs 5.1 (adapter, prompt) and 5.2 (full live flow for the phone walkthrough).
- 5.3 records the chosen model in `.env.example` and the passing eval report, which unlocks the offline pytest gate. Epic 6 documents and verifies live mode and README end to end.
