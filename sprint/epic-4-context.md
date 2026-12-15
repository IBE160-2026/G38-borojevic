# Epic 4 Context: Field Helper in Demo Mode, safety first

<!-- Generated from planning artifacts. Regenerate with compile-epic-context if planning docs change. -->

## Goal

After passing the Quiz, the user (or the assessor without an AI key) opens the Field Helper, confirms the Safety Gate, picks a Test Scenario, sees the Risk-Check Form pre-filled from it and gets one answer. Warnings and Hard Stops are decided by code, and the whole safety pipeline (saw-running pre-check, Hard Stop before the AI, fact merge, diameter-first rule, guard) runs in Demo Mode exactly as it will in live mode. After this epic the product is fully gradable without a key; Epic 5 only adds the live adapter, the photo and the eval.

## Stories

- Story 4.1: Test Scenarios updated for the new limits
- Story 4.2: Safety rules decide Warnings and Hard Stops
- Story 4.3: The Field Helper check in Demo Mode
- Story 4.4: Field Helper lock and the Safety Gate
- Story 4.5: The risk-check form and the answer in Demo Mode
- Story 4.6: Warnings and Hard Stops on screen
- Story 4.7: The assessor's demo flow end to end, and the Epic 4 README

## Requirements & Constraints

- The Field Helper is locked until the Quiz is passed in the same browser. Every session starts with a blocking Safety Gate that needs an explicit hold-to-confirm (no checkbox; scroll, Escape, back or closing do not confirm) and a "saw must be off" strip stays visible for the whole session, Hard Stop included.
- Form: diameter in cm (required, no "vet ikke"), species with oak separate, yes/no/vet ikke for hollow trunk, power line, building/road in Fall Zone, hung-up tree, others present. One request and one answer per session; no follow-up chat. Demo shows the same form pre-filled and read-only.
- Hard Stops (fixed priority): saw running, power line in Fall Zone, hung-up tree, possible hollow oak (oak and diameter >= 63 cm, or visibly hollow and >= 30 cm or unknown), diameter > 70 cm. After a Hard Stop no felling advice is given and no AI call or photo send happens when form or plan text already triggers one. All matching codes are shown.
- Warnings: diameter >= 20 cm and building/road in Fall Zone. They are visible above and apart from the answer, cannot be dismissed, persist for the session and can stack. The 20 and 70 cm limits are owner decisions, worded as advice not law.
- Answers never approve ("du er klarert", "det er trygt", "klar"), never guide a cut in progress, remind the user not to work alone, and point to the kommune when rules may apply without legal assessment. Never say "sertifikat", "godkjent", "OK å felle".
- Test Scenarios (15 in `docs/kvalitetssikring.md`) must cover every Hard Stop and Warning, a plan-text/photo-only Hard Stop, a rules mention, and a scenario tagged `refuelling-engine-running`.
- Privacy/stateless: nothing from the request is stored or logged beyond request id, mode, route, codes, status and latency.
- Accessibility floor on every UI story: keyboard reach, 48 px targets, labels on form inputs, text alternatives on photos, feedback not by color alone, polite live region for the answer, assertive for Warnings/Hard Stops, focus moves to the Hard Stop heading.

## Technical Decisions

- Safety decisions are code, in `api/app/safety`: `facts.py` (`Facts` with only `true` deriving a code, `null` unknown; `merge(known, new)` keeps known form values, fills nulls, keeps a hazard true), `rules.py` (thresholds as constants only here, unit-tested at each boundary; a pytest fails if a prompt file contains a threshold number), `precheck.py`, `guard.py`. `api/app/core/text.py` is the single NFKC/casefold/whitespace normalizer used by pre-check and guard.
- Pre-check: normalized `planText` substring-matched against `content/safety/saw-running-phrases.json`; a hit returns `SAW_RUNNING` without calling the adapter; false positives accepted.
- Guard: whole-word match (punctuation stripped) against `content/safety/forbidden-phrases.json` on every AI-originated string (`reply`, `questions[]`, `planRecap[]`, `photoObservations[]`). A hit returns `UNSAFE_REPLY`. A Hard Stop empties all AI-written fields first, so a Hard Stop is never turned into `UNSAFE_REPLY`.
- Diameter-first: if merged diameter is null or uncertain and no Hard Stop, replace `reply` and `planRecap` with `ask-diameter.json` text (keep guarded questions).
- Route `POST /api/field-helper/check` runs in order: validation (more than 1 image gives `TOO_MANY_IMAGES`), saw pre-check, rules on `knownFacts` alone, adapter, merge, rules, diameter-first, guard. Schemas in `api/app/schemas.py`: `CheckRequest { sessionId, scenarioId | null, planText, images[0-1], knownFacts }`, `CheckResponse { reply, questions[], planRecap[], photoObservations[], facts, warnings[], hardStops[] }`, camelCase on the wire via Pydantic alias. `TURN_LIMIT` is removed from `ErrorCode`. `web` types are generated with `npm run gen:api` and never hand-edited.
- `AdvisorPort` is the one interface; `DemoAdapter` returns the `response` from `content/test-scenarios/<id>/demo.json` (stores facts, never codes). Adapter is chosen at startup (key set means live, otherwise demo); `GET /api/status` gives the mode and `web` reads mode only from there. If `/api/status` fails, show an error state, not Demo Mode.
- Content in `content/safety/`: `safety-gate.json`, `risk-check-form.json`, `hard-stops.json` and `warnings.json` (`{ CODE: { title, body } }`, only `{diameterCm}` placeholder), `ask-diameter.json`, phrase lists. Safety texts come from content by code and are never AI-written. The `POWER_LINE` stop may add only the sourced line about a fallen line being live (ELVIA, #18).
- Scenario shape: `content/test-scenarios/ts-NN-<slug>/scenario.json = { id, number, title, form, planText, images[0-1], expected: { hardStops[], warnings[] }, tags[], mustContain[], mustNever[] }`; `mustNever` are regexes. Images are own or freely licensed, no faces or plates, EXIF stripped.
- `api` pytest is the content validator: safety-text keys equal code enums, union of expected codes equals both enums, scenario number exists in `kvalitetssikring.md`, id matches `ts-NN-<slug>`, listed images exist. A demo replay test sends every scenario through the route and asserts codes and zero `mustNever` hits; another walks `CheckResponse` for guard bypass.
- `web/features/field-helper` holds the session and form; the form takes an editable flag so Epic 5 reuses it. The session component is keyed by `sessionId` and owns the gate's confirmed flag, so reopening always starts at the gate. `web` keeps the union of Warning codes for the session. `fieldHelperUnlocked` is a progress-store selector (`quizPassedAt !== null`). Feature folders never import each other; shared code goes to `components/`, `lib/`, `core/`, `safety/`.
- Timeouts: show "Dette tar lengre tid enn vanlig." at 30 s and abort at 55 s; any api error shows "Felthjelperen svarte ikke. Ingen bilder er lagret." with "Prøv igjen", never partial AI text.
- Lint, format and tests (pytest, Vitest, Playwright) pass before push. UI copy in bokmål, code in English.

## UX & Interaction Patterns

- Flow: lock state (S6) when not passed, then Safety Gate (S7), then in Demo scenario chooser (S12), then form (S8), then answer (S9) or Hard Stop (S10). "Ny økt" and "Avslutt økta" return to S7 with a new session; every demo session starts at the gate.
- Safety Gate: full-screen signal band with the alarm headline, FR-10 lines, "Ikke nå · tilbake til kurset" link, and a 112 px Hold-ring filling over 2 s (release early empties it; a tap shows "Hold i 2 sekunder."; Space/Enter held 2 s works; announces at 50 % and completion).
- Saw-off strip: pinned full-width at top, "Motorsagen skal være AV · hele økta", cannot be closed or scrolled away, never covered by the phone keyboard.
- S9 answer: plan text as right-aligned bubble, one helper answer labelled "FELTHJELPER · EN MASKIN" (and DEMO in demo), "Tenk gjennom før du sager" questions, plan recap card ("Slik forstår jeg planen din"); no input. Waiting shows "Felthjelperen leser bildene …" with a three-dot pulse.
- Warning card: signal-tint, 2 px signal border, "!" triangle, title in signal-text (e.g. "Diameter 35 cm (>= 20 cm)"), reason in ink, stacked under "N advarsler · står her hele økta".
- Hard Stop S10: whole screen stop red, "STOPP", cross over small stump, situation in display type, referral word for word, "Ingen flere råd om denne fellingen."; only "Avslutt økta" and one help link; every referral in priority order; instant cut.
- Demo labelling: DEMO badge in header; in a scenario "DEMO · testscenario N". Stump core is ochre with tick when open. Signal/stop colors only on safety surfaces; locked = dashed outline + padlock + sentence.
- Motion for Field Helper moments was cut 2026-12-14: every screen change is an instant swap, no zoom, slide or drop-in.

## Cross-Story Dependencies

- 4.1 (scenarios) feeds 4.2's content validator, 4.3's demo.json and replay test, and 4.5's chooser. 4.2 (rules, guard, pre-check) is required by 4.3 (route). 4.3 (API) precedes 4.5 (UI) and 4.6. 4.4 (gate, session) precedes 4.5. 4.6 renders codes from 4.3. 4.7 is the end-to-end Playwright test and README, last.
- Depends on Epic 1 (`/api/status`, `api/app/core`, error handlers, DEMO badge, app shell), Epic 2 (progress store, Stump) and Epic 3 (`quizPassedAt`; the pass result gets "Gå til Felthjelperen" here).
- Feeds Epic 5: the live adapter, photo upload, `ai` factory and eval reuse this safety code, the route, the form and the Test Scenarios unchanged. Open issues referenced: #13 (diameter-first interim rule), #18 (power-line line), #10 and #12 (closed by 4.1).
