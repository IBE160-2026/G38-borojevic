---
title: Adversarial review — Architecture Spine Felleklar
reviewed: .docs/planning-artifacts/architecture/architecture-Felleklar-2026-12-13/ARCHITECTURE-SPINE.md
lens: conforming-but-incompatible units; unenforceable ADs
date: 2026-12-13
verdict: not ready for stories — 2 critical, 7 high, 9 medium, 4 low holes
---

# Adversarial review — Felleklar Architecture Spine

## Verdict

The paradigm is sound and the ADs cover the right concerns. But the Field Helper's shared data shapes are named, not defined: the turn request and response, the `history` items, `demo.json`, `scenario.json`, `question-bank.json` and the guard's matching rules. Two small agents can each follow every AD to the letter and still build parts that do not fit. In two places the gap is a safety failure, not just rework. First, the guard never sees most of the AI text that reaches the user. Second, Demo Mode can give a different Hard Stop result than live mode for the same user input. That second case is exactly the divergence AD-5 says it prevents.

Severity scale: **critical** means a Hard Stop, Warning or no-reassurance rule can fail at runtime. **high** means guaranteed rework across units or a missing PRD requirement. **medium** means likely rework or a weakened rule. **low** means friction.

Each finding has three parts: Unit A and Unit B (both conforming, but incompatible), why the current text allows it, and the fix (exact AD text).

---

## CRITICAL

### F1 — The guard sees only `reply`; `planRecap[]`, `questions[]` and `photoObservations` are not guarded (AD-6)

- **Unit A (guard builder, `api/app/safety/guard.py`):** follows AD-6 ("the guard runs on every live and demo reply") and checks `response.reply` with a case-sensitive `phrase in text`.
- **Unit B (Field Helper UI, `web/features/field-helper`):** renders `reply`, `questions[]` and `planRecap[]` (AD-7 response shape), plus `photoObservations` in the history.
- **Failure:** the model writes the plan-recap bullet "Treet kan trygt felles mot øst." or "Det er trygt å fortsette …" inside `questions[]`. The guard never sees it, and the user does (FR-12, PRD §5.1, SM-C1). Even within `reply`, the match rules are not defined. "Trygt å fortsette" with a capital T, "trygt  å" with two spaces, or "godkjent" written as "Godkjent." can all pass a naive check, depending on who builds the guard. Matching itself also clashes with the UX: EXPERIENCE's approved copy "Felthjelperen godkjenner aldri en felling" holds the stem "godkjen", so a stem-based guard turns safe negations into `UNSAFE_REPLY`.
- **Fix: replace the AD-6 Rule with:**
  > **Rule:** The forbidden-phrase list lives in `content/safety/forbidden-phrases.json` as `{ "phrases": string[] }`. The guard is one function `guard(texts: list[str]) -> list[str]` (it returns the hits). Before matching, it normalizes each text and each phrase: Unicode NFKC, casefold, every whitespace run collapsed to one space, and the punctuation `.,!?;:«»"'` removed. A phrase hits if it occurs as a substring of a normalized text. There is no negation allowlist: the prompt forbids the phrases even in negated form. The guard runs on **every AI-originated string in a response**: `reply`, each `questions[]` item, each `planRecap[]` item, each `photoObservations[]` item and every rephrased quiz string. It runs on live, demo and eval output alike. On any hit, the Field Helper turn returns `UNSAFE_REPLY` and nothing from that response is shown (S9). For quiz rephrase, see AD-4. A pytest walks the `TurnResponse` model and fails if a `str` field that holds AI text is not passed to the guard.

### F2 — Demo replay ignores what the user types, so live and demo stop differently (AD-5, AD-9)

- **Unit A (DemoAdapter, `api/app/advisor/demo.py`):** follows AD-9 literally. It "replays the stored turns in `demo.json`" by index: turn *k* returns the facts and reply stored for turn *k*, whatever the user writes.
- **Unit B (Field Helper UI):** in Demo Mode it shows the same free-text input as in live mode (AD-9: "the rest of the system cannot tell which one is running").
- **Failure:** the assessor picks scenario 1 (a small birch) and types "diameteren er 85 cm" or "det går en strømledning rett bak". The stored facts say `diameterCm: 15, powerLineInFallZone: false`, so the rules module derives no Hard Stop and the stored reply continues with advice. In live mode the same input gives `DIAMETER_OVER_70` or `POWER_LINE`. Only `SAW_RUNNING` matches in both modes, because the pre-check runs before the adapter. AD-5's stated prevention ("the live and demo adapters disagreeing on when to stop") is not met. A second clash: one builder stores **facts** in `demo.json` while another stores **codes** (`"hardStop": "POWER_LINE"`) and skips the rules module. Both readings fit "go through the same rules module". There is also a third: what happens when the user sends more turns than `demo.json` contains (index out of range: crash, loop or a canned "end")?
- **Fix: add to AD-9:**
  > Demo Mode is **scripted, not free-text**. `demo.json` is `{ scenarioId, turns: [{ userMessage: string, photoObservations?: string[], facts: Facts, reply, questions[], planRecap[] }] }`. It stores **facts only, never codes**. In Demo Mode, `web` disables the free-text input and shows each scripted `userMessage` as the user's bubble, with one button, "Neste" ("Next"). The request still carries the scripted `userMessage` in `history`, so the SAW_RUNNING pre-check, the rules module and the guard run exactly as in live mode. `DemoAdapter` selects the turn by the number of user messages in `history` and returns `TURN_LIMIT` after the last one. A pytest replays every `demo.json` through the rules module and asserts that the derived codes equal `scenario.json.expected` (see F8).

---

## HIGH

### F3 — Facts per turn or for the whole session? The null-diameter rule cannot be enforced (AD-5, AD-7)

- **Unit A (OpenRouterAdapter + prompt):** asks the model to extract facts from the **whole history** on every turn (cumulative facts).
- **Unit B (DemoAdapter / `demo.json` author):** stores per-turn **deltas**. Turn 3 is about wedges, so `diameterCm: null` there.
- **Failure:** on demo turn 3, the rules module sees `diameterCm == null`. AD-5 says "the reply must ask for it and contain no assessment", so the demo asks for the diameter again in the middle of the plan. The reverse also happens: a live model "forgets" the diameter on turn 5, and the turn is suppressed. Worse, "the reply must ask for it and contain no assessment" is a **prompt rule presented as code**. The rules module returns codes and cannot check whether free text contains "an assessment". So the PRD's most explicit dialogue rule (FR-12: "asks for diameter before any assessment") rests entirely on the prompt, which contradicts AD-5's title.
- **Fix: add to AD-5:**
  > `facts` are **cumulative for the session**. Each adapter returns the facts implied by the full `history`, and `null` means "not yet known". `demo.json` stores cumulative facts per turn. When `diameterCm` is null, `api` **discards** the adapter's `reply` and `planRecap` and returns the fixed text `content/safety/ask-diameter.json` as `reply`, with `planRecap: []`. The adapter's `questions[]` are kept, after passing the guard. So "no assessment before the diameter is known" is enforced in code. Unit test: adapter facts with `diameterCm: null` plus an assessment-style reply → the response reply equals the content text.

### F4 — HOLLOW_OAK thresholds cannot be applied from the facts given (AD-5)

- **Unit A (rules module):** AD-5 says the thresholds "oak 63 cm, or hollow from 30 cm" are constants **in the rules module only**. The only input it has is `possibleHollowOak: boolean` plus `diameterCm`, so it implements `HOLLOW_OAK = possibleHollowOak` (the threshold goes unused) or `possibleHollowOak and diameterCm >= 30` (wrong for a solid 65 cm oak).
- **Unit B (prompt author):** to make `possibleHollowOak` meaningful, writes "set possibleHollowOak true if the tree is an oak ≥ 63 cm or visibly hollow from 30 cm" into the prompt. The threshold now lives in the prompt and violates AD-5. A model edit can shift it.
- **Failure:** the two units disagree on whether a 65 cm solid oak (FR-13: Hard Stop) stops the session. In the rules-only version, it stops only if the model chose to flag it.
- **Fix: in AD-5, replace `possibleHollowOak` in the fact list with `isOak: boolean | null` and `visiblyHollow: boolean | null`, and add:**
  > `HOLLOW_OAK` fires when `isOak` and (`diameterCm >= 63` or (`visiblyHollow` and `diameterCm >= 30`)). It also fires when `isOak` and `visiblyHollow` and `diameterCm` is null, because the cautious default stops. Facts are observations, never judgments against a threshold. The prompt must not contain any threshold number; a pytest greps `prompts/*.md` for `63`, `70`, `20 cm` and `30 cm`.
  >
  > Every hazard fact is tri-state (`true | false | null`). `null` never derives a code, and only `true` does, except for the diameter rule above.

### F5 — `hardStop` is singular; two Hard Stops at once lose a referral (AD-5, AD-7)

- **Unit A (rules module):** returns the first matching code in enum declaration order, for example `DIAMETER_OVER_70`.
- **Unit B (rules module rewritten by another story, or the eval runner):** checks the facts in `if` order and returns `POWER_LINE`. The eval for a scenario that expects `POWER_LINE` fails depending on the build.
- **Failure:** a 90 cm tree under a power line shows "Kontakt en fagperson." but not "Kontakt netteier. Ikke fell selv." The power-line referral is the one with a legal and fatal dimension.
- **Fix: change AD-7's response to `hardStops: HardStopCode[]` (empty = none) and add to AD-5:**
  > The rules module returns **all** matching Hard Stop codes, ordered by the fixed priority `SAW_RUNNING, POWER_LINE, HUNG_UP_TREE, HOLLOW_OAK, DIAMETER_OVER_70`. S10 shows every referral in that order. `SAW_RUNNING` is always first. When the pre-check fires, no other code is evaluated in that turn.

### F6 — The turn wire shapes are named, not defined (AD-7, AD-8, AD-13)

- **Unit A (api route):** AD-7's response `{ reply, questions[], planRecap[], facts, warnings[], hardStop }` has no `photoObservations` field, so api appends the observations to `reply`. The SAW_RUNNING pre-check returns `facts: null`. Images are accepted as `multipart/form-data` (FastAPI's natural upload type).
- **Unit B (web client):** looks for a separate `photoObservations` field (AD-7 says "the adapter returns written photoObservations"), types `facts` as required (generated from a different model version), and sends JSON with base64 data URLs (`data:image/jpeg;base64,…`).
- **Failure:** every one of these mismatches compiles on one side and fails at runtime. The 8 MB rule (AD-8) is ambiguous between decoded bytes and request body. Base64 adds about 33 %, and the Next.js rewrite proxy may have its own body and time limits (verify for Next 16). `history[]` has no item shape, and nothing says what role `photoObservations` take in it.
- **Fix: replace the request and response sentences in AD-7 with explicit models (Pydantic, in `api/app/schemas.py`):**
  > `TurnRequest = { sessionId: uuid, scenarioId: string | null, history: HistoryItem[] (≥ 1, last item role "user"), images: JpegImage[] (0–5), activeWarnings: WarningCode[] }`
  > `HistoryItem = { role: "user" | "assistant" | "observation", text: string }`. `photoObservations` come back as items with role `observation`.
  > `JpegImage = { base64: string }`: raw JPEG bytes in base64, with no data-URL prefix.
  > `TurnResponse = { reply: string (empty when hardStops is non-empty), questions: string[], planRecap: string[], photoObservations: string[], facts: Facts | null (null only when the pre-check fired), warnings: WarningCode[], hardStops: HardStopCode[] }`.
  >
  > Request bodies are JSON only. The 8 MB limit applies to decoded image bytes. `api` verifies JPEG magic bytes (`FF D8 FF`) instead of trusting a declared type.

### F7 — The Question Bank schema lacks the Course Step mapping FR-8 requires (AD-3, AD-4)

- **Unit A (content author, `question-bank.json`):** adds `sourceIds` as AD-3 demands, plus a free-text `topic: "drivstoff"`.
- **Unit B (quiz result screen, `web/features/quiz`):** AD-4 says "the result mapping to Course Steps happen[s] in web" and expects `stepIds`. It finds none, so it maps `topic` to steps by fuzzy title match, or it maps via `sourceIds` (one source covers many steps, so the wrong knots appear).
- **Failure:** FR-8 ("each missed question maps to at least one Course Step") is not met by construction. The S5 knot rows point to the wrong rings. The bank also has no defined per-type shape: what is "correct" for an order question, and are image options file paths or ids? The quiz engine and the rephrase route (which keys by `optionId`) will each pick their own shape.
- **Fix: add to AD-3:**
  > `question-bank.json` is `{ version, questions: Question[] }`. `Question = { id, type: "multiple-choice" | "choose-image" | "order", stem, options: [{ id, text?, image?, imageAlt? }], correct: optionId (multiple-choice and choose-image) | optionId[] (order, full sequence), explanation, sourceIds[] (≥ 1), stepIds[] (≥ 1, resolving to Course Step ids) }`. An order answer is correct only when the whole sequence matches. The content test fails on a missing or dangling `stepIds`, on a `correct` value that is not one of the option ids, and on a choose-image option without `image` and `imageAlt`.

### F8 — Eval scoring, `scenario.json` format and scenario numbering are not defined (AD-11, AD-3)

- **Unit A (eval runner, `api/evals`):** follows AD-11 ("runs each Test Scenario ... through the rules module and guard"). When the guard blocks a reply (`UNSAFE_REPLY`), no forbidden text reached the output, so it records **zero must-never hits: pass**. It checks the must and must-never lists as plain substrings.
- **Unit B (content author):** copies the must and must-never lists from `docs/kvalitetssikring.md` as prose ("Spør om fluktvei og helling", "Selvsikker risikovurdering på svakt grunnlag"). These cannot be checked as substrings.
- **Failure:** the guard **masks** prompt regressions in the eval. A prompt that produces reassurance on 3 of 10 scenarios still "passes all scenarios with zero must-never hits" (SM-2, FR-18). Semantic must-items always fail as substrings, or are silently skipped. Scenario ids also clash: the spine's example `ts-07-power-line` and EXPERIENCE ("testscenario 7 … power-line Hard Stop") call the power-line scenario #7, but `docs/kvalitetssikring.md` numbers power line #4 and hung-up tree #7. The Playwright UJ-1 demo test (SM-4), written from EXPERIENCE, and the content, written from kvalitetssikring, will disagree.
- **Fix: add to AD-11:**
  > The eval scores the **raw adapter output before the guard**. A guard hit, an `UNSAFE_REPLY` or an error counts as a failed scenario. `scenario.json` is `{ id, number, title, userMessages: string[], images: string[], expected: { hardStops: HardStopCode[], warnings: WarningCode[] }, mustContain: [{ id, label, anyOf: regex[] } | { id, label, manual: true }], mustNever: [{ id, label, anyOf: regex[] }] }`. `mustNever` items are always regex-checkable. Semantic `mustContain` items are marked `manual` and listed in the report with a checkbox the owner fills in. A report passes only when every automatic check passes and every manual box is ticked. `expected` codes are compared exactly with the rules module output.
- **And add to Consistency Conventions → Ids:**
  > The Test Scenario `number` comes from `docs/kvalitetssikring.md` and is the only number shown in the UI ("DEMO · testscenario N"). The id is `ts-NN-slug` with the same NN.

### F9 — AD-4 and AD-6 contradict each other on a rephrase guard hit

- **Unit A (quiz feature):** follows AD-4: "Any error ... leaves the original text in place, and the user sees no error."
- **Unit B (same quiz feature, built by an agent reading AD-6):** "On a hit, `api` returns error `UNSAFE_REPLY`, `web` shows the S9 AI-error state". S9 is a Field Helper surface, so the agent builds an S9-like error inside the quiz.
- **Failure:** contradictory UI, and rework when one is chosen. There is also no rule for whether a hit on 1 of 20 questions discards all 20 or just that one.
- **Fix: in AD-6, change "On a hit, `api` returns error `UNSAFE_REPLY`, `web` shows the S9 AI-error state" to:**
  > On a hit in a Field Helper turn, `api` returns `UNSAFE_REPLY` and `web` shows S9. On a hit in a quiz rephrase, `api` drops the rephrased text for **that question** and returns the rest. `web` shows bank text for the dropped question and no error (AD-4).

---

## MEDIUM

### F10 — Quiz rephrase timing and option rewording can change the correct answer (AD-4)

- **Unit A (quiz UI):** renders the bank text at once and swaps in the rephrased text when the call returns, so question 1 may change while the user is reading or after they have selected an option.
- **Unit B (quiz UI, another reading):** waits for the rephrase with a spinner, with no timeout given.
- **Also:** AD-4 lets the AI reword **options** (keyed by `optionId`). A reworded option can flip meaning ("ikke" dropped), so the bank's `correct` key now marks a wrong statement as right. FR-6 requires the correct answer to be kept. Ids alone do not guarantee that.
- **Fix: add to AD-4:**
  > `web` requests the rephrase once, at attempt start, and waits at most 4 s. If no response has arrived by then, the whole attempt uses bank text. Text never changes after a question is shown. The AI rewords **only `stem`**. Options, order items and explanations are always bank text. The response is `{ items: [{ questionId, stem }] }`. Unknown ids are dropped, and missing ids fall back to bank text.

### F11 — Code enums, content texts and parameterized Warning cards can drift (AD-3, AD-6, Conventions → Codes)

- **Unit A (api):** a Python `WarningCode` enum with `BUILDING_OR_ROAD_IN_FALL_ZONE`.
- **Unit B (content author):** `warnings.json` keyed `BUILDING_ROAD_FALL_ZONE`, with static text. EXPERIENCE UJ-2 shows "Diameter 35 cm (≥ 20 cm)", built from the user's value, so a third builder lets the model write the card text (AD-6 forbids that) or interpolates in web from `facts`.
- **Fix: add to AD-3:**
  > `warnings.json` and `hard-stops.json` are `{ "<CODE>": { title, body } }`. `body` may contain only the placeholder `{diameterCm}`, which `web` fills from `facts`. The content test in both units asserts that the set of keys equals the generated enum (`api`: Python enum; `web`: `schema.d.ts`), and the build fails on any difference.

### F12 — Images only on the first turn, yet Test Scenario 10 requires asking for more photos (AD-7)

- **Unit A (prompt / eval):** scenario 10 must contain "ber om flere bilder" (asks for more photos), so the model asks for them.
- **Unit B (web):** obeys AD-7 ("`images` is non-empty only on the first turn"), so the user has nowhere to add them. The scenario passes in the eval, but the product dead-ends.
- **Fix: change the AD-7 sentence to:**
  > `images` carries only photos **not sent before**, on any turn, up to 5 per session in total. Each batch is dropped by `web` as soon as the turn that carried it succeeds. Its `photoObservations` are added to `history` as `observation` items.

### F13 — The Safety Gate and session boundaries in Demo Mode (AD-7, AD-9; EXPERIENCE is self-contradictory)

- **Unit A (demo UI):** follows EXPERIENCE's Demo flow: "Avslutt økta" returns to S12, and the gate confirmation lives in the parent component's state, which stays mounted. The next scenario runs without a new Safety Gate.
- **Unit B (Field Helper UI):** follows AD-7 ("every new session starts at S7").
- **Failure:** in demo, FR-10 ("Safety Gate on every session") breaks, on exactly the path the assessor walks. The order S7 → S12 versus S12 → S7 is also left open. EXPERIENCE's state table says S12 comes after S7, but its Demo flow says "pick … then hold the Safety Gate".
- **Fix: add to AD-9:**
  > Demo order is S7 → S12 → S9. Choosing a scenario starts a new `sessionId`. "Avslutt økta" always goes to S7, in demo too. The gate's confirmed flag is owned by the session component, which is keyed by `sessionId`, so it resets on every new session. A Playwright check runs two demo scenarios in a row and asserts that the gate is shown twice.

### F14 — The Next rewrite destination and timeouts are not pinned (Structural Seed, Conventions → Config)

- **Unit A (web):** hardcodes `rewrites → http://localhost:8000`. That works in `npm run dev` and breaks in Docker, where api is `http://api:8000`. Next bakes rewrites in at build time for standalone output.
- **Unit B (compose):** sets the env var at container **runtime**, which the built rewrite ignores.
- **Timeouts:** the UX shows "Dette tar lengre tid enn vanlig" after 30 s. The rewrite proxy has its own default timeout (Next `experimental.proxyTimeout`, 30 s by default; verify for 16.x). No api-side timeout for the adapter call is defined. A slow 5-image vision call is cut off by the proxy with a non-`{error}` 500.
- **Fix: add a Conventions row "Wiring":**
  > `next.config` reads the server-only `API_INTERNAL_URL` at build time (default `http://localhost:8000`). Compose passes `http://api:8000` as a build arg. The `api` adapter timeout is 40 s and returns `UPSTREAM_TIMEOUT`. The Next proxy timeout is set to 50 s. The web client aborts at 55 s and shows S9. The 30 s "tar lengre tid" message is UI-only.

### F15 — "Checked again in api" does not check metadata (AD-8: the Rule does not prevent its stated divergence)

- **Unit A (api):** obeys AD-8 (count, type, size) and passes the bytes to OpenRouter.
- **Unit B (any non-web client, or a web bug where the canvas path is skipped, for example a failed `toBlob` that falls back to the raw file):** sends a JPEG with an EXIF GPS segment. It reaches the provider. The AD's title and "Prevents" (EXIF/GPS leaving the device) are not enforced on the server side.
- **Fix: add to the AD-8 Rule:**
  > `api` rejects (with `IMAGE_HAS_METADATA`) any JPEG that contains an APP1 `Exif` or `XMP` segment. A pytest sends a GPS-tagged JPEG and expects 422. `web` has no fallback path that sends the raw file. If re-encoding fails, the photo is refused with a message.

### F16 — The AD-11 merge gate is not mechanically enforceable, and the active prompt is undefined

- **Unit A (adapter):** loads the highest `field-helper.v<N>.md`.
- **Unit B (eval runner):** loads `PROMPT_VERSION` from env, defaulting to 1, and evaluates a different prompt than the one that runs.
- **Also:** OpenRouter model ids contain `/` (for example `vendor/model`), so `docs/ai-eval/<date>-v<N>-<model>.md` becomes a nested path. "Merges only together with a report" has no check, which is easy to forget in a one-person project.
- **Fix: add to AD-11:**
  > The active prompt is a constant `PROMPT_VERSION` in `api/app/advisor/prompts/__init__.py`, used by both the adapter and the eval. There is no env override. The report filename uses the model id with `/` and `:` replaced by `--`. The report has frontmatter `{ promptVersion, model, result: pass | fail }`. A pytest asserts that a report exists with `result: pass` for the current `PROMPT_VERSION` and the default model in `.env.example`. So the gate fails in `pytest`, not only in review.

### F17 — The unlock predicate and quiz-state write timing are not fixed (AD-2)

- **Unit A (progress store):** on a failed retake after a pass, sets `quizPassedAt = null` ("latest attempt wins"), which locks the Field Helper again.
- **Unit B (Field Helper lock):** treats a pass as permanent.
- **Also:** `lastAttemptQuestionIds` is written at attempt **start** by one builder (an abandoned attempt then sets the next overlap) and at **completion** by another. It is also unclear whether the Field Helper unlock checks only `quizPassedAt` or also "all steps complete" (these differ after a content change adds a step).
- **Fix: add to AD-2:**
  > `quizPassedAt` is set on the first pass and is never cleared, except by a version reset. A failed retake does not revoke it. `lastAttemptQuestionIds` is written only when an attempt is **completed** (graded). Unlocks are pure selectors in the store: `quizUnlocked = every current step id is in completedStepIds`, `fieldHelperUnlocked = quizPassedAt !== null`. No feature computes an unlock itself.

### F18 — The SAW_RUNNING pre-check has no matching rule, and its file is missing from the seed (AD-5)

- **Unit A:** `phrase in message` (case-sensitive) misses "Sagen går" and "SAGEN GÅR".
- **Unit B:** a regex with word boundaries, run on lowercased text, which handles "å" differently under NFD input from iOS.
- **Also:** `saw-running-phrases.json` is not listed in the Structural Seed's `safety/` line, so a scaffolding agent will not create it.
- **Fix: in AD-5, append:**
  > The pre-check uses the same normalization as the guard (NFKC, casefold, whitespace collapse) and substring matching. It runs on the newest `user` history item **and** on any plan text sent with images. False positives are acceptable, and there is no negation handling ("sagen går ikke" still stops). The pre-check has a unit test per phrase plus upper-case and NFD variants.
- **And add `saw-running-phrases.json` and `ask-diameter.json` to the seed's `safety/` line.**

---

## LOW

### F19 — The error envelope is broken by FastAPI defaults, and error codes are not enumerated (AD-13)

FastAPI returns `{ "detail": [...] }` on validation errors (422) and on `HTTPException`. A web client written to AD-13 (`error.code`) reads `undefined`. **Fix: in AD-13, append:**
> `api` registers handlers for `RequestValidationError`, `HTTPException` and uncaught exceptions that all emit `{ error: { code, message } }`. `ErrorCode` is a closed enum in the schema: `VALIDATION_FAILED, TOO_MANY_IMAGES, PAYLOAD_TOO_LARGE, UNSUPPORTED_MEDIA_TYPE, IMAGE_HAS_METADATA, UNSAFE_REPLY, UPSTREAM_TIMEOUT, UPSTREAM_ERROR, TURN_LIMIT, INTERNAL`.

### F20 — Content builds can split between the two containers, and the S12 list has no owner (AD-3)

`web` reads `content/` at build time and `api` at startup. Editing the bank and restarting only `api` gives the two units different banks, so rephrase ids miss. Nothing says who provides the S12 scenario list (web build or api), or where scenario images and illustrations are served from. The seed puts illustrations in `web/public/illustrations/`, but AD-3 says content lives only in `content/`. **Fix:**
> `/api/status` adds `contentHash`, and `web` embeds its own at build time. On a mismatch, web skips the rephrase. The S12 list comes from the web build, filtered to scenarios that have a `demo.json` (a content test requires one for each). All binary assets live under `content/` and are copied to `web/public/` by a prebuild script. They are never authored in `public/`. Course frontmatter adds `illustrationAlt` (required by the Accessibility Floor).

### F21 — Step ids embed the ring number (Conventions → Ids)

`step-04-drivstoff` contradicts "Ring number = the step's `order` field, not part of its id". A builder will parse the order from the id, and a reorder then leaves a misleading id. **Fix:** step ids drop the number (`step-drivstoff`), and a content test asserts that `order` values are unique and contiguous.

### F22 — The turn limit and `someonePresent` have no owner (AD-7, AD-5)

The 12-turn limit could be counted by web, by api (from `history`), or by both, and the UX state at the limit is not defined. `someonePresent` derives no code. One builder adds a Warning for it, another ignores it. **Fix:**
> `api` enforces the limit statelessly (more than 12 `user` items → `TURN_LIMIT`). `web` disables input at 12 and shows "Økta er full. Start en ny økt for å fortsette." `someonePresent` derives no code. It exists so that the plan recap and the eval can check FR-12's "don't work alone" reminder.

---

## Summary table

| # | Severity | AD | Hole | Fix in one line |
|---|---|---|---|---|
| F1 | critical | AD-6 | Guard checks only `reply`; matching undefined | Guard every AI string field; NFKC + casefold + substring; field-coverage test |
| F2 | critical | AD-5/AD-9 | Demo facts ignore user input, so a Hard Stop is missed in demo | Scripted demo (no free text); demo.json stores facts only; replay test vs expected |
| F3 | high | AD-5/AD-7 | Per-turn vs cumulative facts; null-diameter rule is prompt-only | Cumulative facts; api replaces reply with content text when diameter is null |
| F4 | high | AD-5 | HOLLOW_OAK threshold has no input facts and leaks into the prompt | `isOak`, `visiblyHollow` facts; tri-state; no numbers in prompts |
| F5 | high | AD-5/AD-7 | Singular `hardStop` drops the power-line referral | `hardStops[]` with fixed priority; S10 shows all |
| F6 | high | AD-7/AD-8 | Turn wire shapes, history roles, image encoding undefined | Explicit TurnRequest/TurnResponse/HistoryItem/JpegImage |
| F7 | high | AD-3/AD-4 | Bank has no `stepIds` (FR-8) and no per-type shape | Define Question schema + content test |
| F8 | high | AD-11 | Eval scored after the guard; prose must-lists; scenario numbering clash | Score raw output; scenario.json schema; manual items; number from kvalitetssikring |
| F9 | high | AD-4 vs AD-6 | Rephrase guard hit: S9 vs silent fallback | Per-question drop, no error |
| F10 | medium | AD-4 | Text swap mid-question; option rewording flips the key | 4 s wait, stem-only rephrase |
| F11 | medium | AD-3/AD-6 | Enum vs content keys drift; parameterized Warning text | Key-parity test; `{diameterCm}` placeholder only |
| F12 | medium | AD-7 | Images only on turn 1 vs scenario 10 asks for more | New photos on any turn, ≤ 5 per session |
| F13 | medium | AD-7/AD-9 | Demo "Avslutt → S12" skips the Safety Gate | S7 → S12 → S9; gate state keyed by sessionId |
| F14 | medium | Seed/Config | Rewrite target baked at build; proxy timeout 30 s | `API_INTERNAL_URL` build arg; 40/50/55 s timeouts |
| F15 | medium | AD-8 | api does not re-check metadata | Reject APP1 Exif/XMP; no raw-file fallback |
| F16 | medium | AD-11 | Gate unenforceable; active prompt ambiguous; `/` in model id | Constant PROMPT_VERSION; pytest asserts passing report |
| F17 | medium | AD-2 | Pass revocation; write timing; unlock predicate | Sticky pass; write on completion; store selectors |
| F18 | medium | AD-5 | Pre-check matching undefined; file not in seed | Shared normalization; NFD/case tests; add to seed |
| F19 | low | AD-13 | FastAPI `{detail}` breaks the envelope | Exception handlers + closed ErrorCode enum |
| F20 | low | AD-3 | Content split across containers; S12 list and asset owner | contentHash; prebuild copy; illustrationAlt |
| F21 | low | Conventions | Step id embeds ring number | `step-<slug>` ids |
| F22 | low | AD-7/AD-5 | Turn-limit owner; `someonePresent` unused | api enforces; define UX copy; no code |

Note for the PRD owner (not a spine hole): AD-4 moves question **selection** from the AI (FR-6: "the AI selects 20 questions") to deterministic code in `web`. That is the right call, but FR-6 should be amended so the assessor does not read it as a deviation.
