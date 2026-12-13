---
title: Rubric review of ARCHITECTURE-SPINE.md (Felleklar)
reviewer: independent rubric reviewer
reviewed: 2026-12-13
target: ../ARCHITECTURE-SPINE.md (status draft, created 2026-12-13)
inputs:
  - .docs/planning-artifacts/prds/prd-Felleklar-2026-12-11/prd.md
  - .docs/planning-artifacts/prds/prd-Felleklar-2026-12-11/addendum.md (§4 For architecture)
  - .docs/planning-artifacts/ux-designs/ux-Felleklar-2026-12-12/EXPERIENCE.md
  - G38-borojevic/.docs/planning-artifacts/architecture/technology.md
  - G38-borojevic/docs/kvalitetssikring.md, G38-borojevic/docs/kilder.md (checked as existing sources of truth)
  - open GitHub issues #7 to #19
---

# Rubric review: Felleklar architecture spine

## Verdict

**Close to ready. Fix 4 high findings before epics.** The spine is right-sized: it cuts `technology.md` down to the core (no Caddy, Postgres, Redis, Supabase, shadcn, TanStack, feature flags) and keeps the one pattern worth copying (mock fallback becomes the Demo adapter, AD-9). Its main idea holds up: safety decisions are code, not prompt (AD-5/AD-6), and the Quiz never depends on the AI (AD-4/AD-12). The gaps sit at the seams the Field Helper and Demo Mode epics will build against. The hollow-oak rule cannot be enforced with the facts it receives. The demo interaction contract is undefined. The image protocol contradicts an approved Test Scenario. The pre-existing `docs/kvalitetssikring.md` and `docs/kilder.md` quietly compete with the new `content/` as a second source of truth. No critical findings.

Version currency is out of scope here; another reviewer covers it.

## Summary table

| # | Severity | Checklist item | Finding |
|---|---|---|---|
| R-1 | high | Rule enforceable / prevents divergence | AD-5 cannot apply the hollow-oak threshold: the facts have no `isOak` or `visiblyHollow` |
| R-2 | high | Divergence points (Demo Mode epic) | Demo Mode interaction contract is undefined: how stored turns map to what the user types |
| R-3 | high | Divergence points / FR-18 | AD-7 (images only on turn 1) contradicts Test Scenario 10 ("ber om flere bilder") |
| R-4 | high | One source per kind (AD-3) / FR-2, FR-18 | `docs/kvalitetssikring.md` and `docs/kilder.md` remain a second source of truth beside `content/` |
| R-5 | medium | Divergence points (Quiz / Course epics) | Question Bank schema not fixed: no type enum, no `stepIds` for FR-8 |
| R-6 | medium | Rule enforceable | AD-5 "null diameter → ask, no assessment" is not enforceable as written. Facts also drift across stateless turns |
| R-7 | medium | Rule prevents divergence (AD-4) | Rephrasing can change numbers in question text. Rephrase timing and "may" are left open |
| R-8 | medium | Rule enforceable (AD-11) / FR-18 | The eval gate and scenario coverage are honor-system. Both can be made into tests |
| R-9 | medium | Quiet requirements | "Don't photograph people or licence plates" and the S8 privacy notice are not placed. IBE160 AI-use documentation is only partly mapped |
| R-10 | medium | Operational envelope (cost, timeouts) | No spend ceiling, `max_tokens` or timeout values. web and api can disagree on timeouts |
| R-11 | medium | Operational envelope (environments) | The Docker path needs `API_INTERNAL_URL` and a repo-root build context. Both contradict or are missing from the Config row |
| R-12 | medium | Covers PRD FRs | FR-6 deviation (AI *selects* → web selects) is not recorded |
| R-13 | low | Rule enforceable (AD-6) | Guard matching semantics and scope (which fields) are unstated |
| R-14 | low | Quiet requirement (EXIF) | Canvas re-encode can lose orientation. HEIC is not addressed |
| R-15 | low | Divergence points | Illustration and image asset location is ambiguous (`content/` vs `web/public/illustrations/`) |
| R-16 | low | Divergence points | Ring count and "course complete" definition when content changes |
| R-17 | low | Conventions | Language rule vs Norwegian id slugs and routes |
| R-18 | low | Divergence points | Image wire format inside the JSON body is not fixed |
| R-19 | low | Divergence points | No UI state defined for reaching the 12-turn cap |
| R-20 | low | Deferred items safe | #13 deferral leaves `diameterUncertain` with no rules behavior |
| R-21 | low | Operational envelope | CI is neither decided nor deferred |
| R-22 | low | Right-sizing | Duplicate content tests in two languages. Two run paths to maintain |
| R-23 | low | Rule enforceable (AD-9) | `demo.json` not tested against its own `scenario.json` must / must-never lists |

---

## High

### R-1: AD-5 cannot apply the hollow-oak threshold it claims to own

- **Checklist:** every AD's Rule is enforceable and actually prevents its stated divergence.
- **Evidence:** AD-5 says "Thresholds (20 cm, 70 cm, oak 63 cm, or hollow from 30 cm) are constants in that module only". Yet the fact the adapter returns is the boolean `possibleHollowOak`. With no `isOak` and no `visiblyHollow` fact, the rules module cannot apply 63 cm or 30 cm. The model decides the threshold in the prompt, which is exactly the divergence AD-5 says it prevents ("thresholds being changed in a prompt edit"). The live and demo adapters can also encode "possible hollow oak" differently. PRD FR-13: "Possible hollow oak (diameter ≥ 63 cm, or visibly hollow from 30 cm)". `kilder.md` l.195: oaks ≥ 63 cm are covered "selv om de ikke er synlig hule".
- **Fix:** Replace `possibleHollowOak` with `isOak: bool | null` and `visiblyHollow: bool`. Rule: `HOLLOW_OAK` when `isOak` is true and (`diameterCm ≥ 63`, or `visiblyHollow` and `diameterCm ≥ 30`). Decide the conservative case explicitly: `isOak` true with `diameterCm` null means ask for the diameter, or stop. Give each branch a unit test. Run the same check on every fact: each code must be derivable from the facts by a threshold in the module and not by a model judgement. `DIAMETER_*` passes. `POWER_LINE` and `BUILDING_OR_ROAD_IN_FALL_ZONE` are model judgements of "inside two tree lengths"; say so explicitly as an accepted limit.

### R-2: Demo Mode interaction contract is undefined

- **Checklist:** fixes the real divergence points for the level below (Demo Mode epic) and misses none.
- **Evidence:** AD-9: "The Demo adapter replays the stored turns in `content/test-scenarios/<id>/demo.json`". The spine does not say what the user does in a demo session or how a reply is chosen. The S12 and Field Helper UI author and the DemoAdapter author will each make an incompatible guess. Open questions include: (a) Are the scenario's images and text pre-filled or typed? (b) Does reply *n* follow user turn *n* whatever the user writes? (c) What happens after the last stored turn? (d) Does `demo.json` store **facts** (so codes come from the rules module, as AD-9 implies) or codes? EXPERIENCE Demo flow step 4: the assessor "sees the power-line Hard Stop exactly as a user would, labelled DEMO". SM-4 / FR-16 make this the grading path, so the gap is high.
- **Fix:** Add a short rule to AD-9. S12 loads the scenario's images and description as the pre-filled first user turn (shown, not editable). `demo.json` is `{ turns: [{ facts, reply, questions[], planRecap[], photoObservations? }] }`. Turn *n* returns entry *n* whatever the user wrote, except that the AD-5 saw-running keyword pre-check still applies to typed text. After the last entry, `api` returns a fixed content text ("Demoen har ikke flere svar for dette scenarioet") and the input is disabled. Codes always come from the rules module run on the stored facts.

### R-3: AD-7 image protocol contradicts Test Scenario 10

- **Checklist:** divergence points; covers FR-18 (Test Scenarios).
- **Evidence:** AD-7: "`images` is non-empty only on the first turn". `docs/kvalitetssikring.md` scenario 10 (approved 2026-12-11) has the must-contain "Stiller oppklarende spørsmål **og ber om flere bilder**". Under AD-7 the AI is required to ask for photos the user can never send. The prompt author will write a prompt that asks for photos. The UI author will provide no way to add them.
- **Fix:** Pick one and record it. (a) Allow `images` on any turn, max 5 in total per session (web counts them). Photos are re-encoded and dropped after the turn that carries them, and `photoObservations` accumulate in `history`. Or (b) keep turn-1-only and reword scenario 10's must-contain to "ber brukeren starte en ny økt med flere/tydeligere bilder" (tracked under #12). Option (a) costs little and matches FR-11 ("up to 5 images").

### R-4: Second source of truth beside `content/` for Test Scenarios and sources

- **Checklist:** divergence points; covers FR-2 / FR-18 quiet requirements (source list with publisher/year).
- **Evidence:** AD-3 is titled "one source per kind", but the repo already has approved `G38-borojevic/docs/kvalitetssikring.md` (the 10 Test Scenarios, which PRD FR-18 names as their home) and `docs/kilder.md` (the source list with codes `SK`, `MSK`, `HQ`, … and full dates, which the PRD glossary names as the target of a Source Reference). The spine moves both into `content/test-scenarios/` and `content/sources.json` without saying what happens to the `.md` files. Its id convention (`src-skogkurs-2023`) also differs from the existing codes. Scenarios will be edited in one place and not the other. #12 and #10 are about to change them.
- **Fix:** Add to AD-3: "`content/` is canonical. `docs/kvalitetssikring.md` and `docs/kilder.md` are frozen as planning records and replaced by a pointer, or are generated from `content/` by a script." Decide the source id scheme. Reusing the existing codes (`sk`, `msk`, `hq-start`) keeps the PRD and research traceable. Store `date` and derive `year` from it, since the PRD requires only year and the existing list has full dates.

---

## Medium

### R-5: Question Bank schema not fixed

- **Checklist:** divergence points (Quiz epic, Course epic).
- **Evidence:** AD-3 fixes the file and `sourceIds` but not the item shape. AD-4 says "the result mapping to Course Steps happen in `web`", yet no question field links to a step. FR-8 requires "Each missed question maps to at least one Course Step". The question-type enum (UX: multiple choice, choose image, order) and the answer-key shape per type (option id, image option id, ordered ids) are not fixed. The content author and the quiz engine author will diverge.
- **Fix:** In AD-3, fix `{ id, type: "multiple-choice" | "choose-image" | "order", stepIds[≥1], sourceIds[≥1], prompt, options[{ id, text, image?, alt? }], answer: optionId | optionId[] (ordered), explanation }`. Add a content test that every `stepIds` entry resolves and every type in the enum has enough items for the selection function (at least two types per attempt, about half new).

### R-6: The null-diameter rule is not enforceable, and facts drift across stateless turns

- **Checklist:** Rule enforceable.
- **Evidence:** AD-5: "If `diameterCm` is null, the reply must ask for it and contain no assessment." Code cannot verify that free text "contains no assessment". The api is also stateless, and each turn re-extracts facts from `history`. A diameter given in turn 1 can come back `null` in turn 3, which brings back "ask for diameter" or drops `DIAMETER_20_PLUS` from that turn. web keeps the union of Warnings, but the facts themselves flap.
- **Fix:** (1) When `diameterCm` is null and there is no Hard Stop, `api` discards the model's `reply` and `planRecap` and returns a fixed diameter question from `content/safety/` plus the model's other `questions[]`. That is enforceable and testable. (2) web sends back `knownFacts` (the merged facts so far). `api` merges with "non-null wins, most-severe wins" before running rules. For a local study project, trusting client-sent facts is acceptable; say so.

### R-7: Rephrasing can change numbers, and timing and obligation are open

- **Checklist:** Rule prevents its stated divergence (AD-4); FR-6.
- **Evidence:** AD-4 protects the answer key but not the meaning of the text. A rephrase that turns "minst 10 %" into "minst 15 %", or reorders the step names in an order question, makes the unchanged key wrong. The guard (AD-6) only checks forbidden phrases. The spine also does not say when rephrasing happens: if text arrives after Q1 is shown, it changes in front of the user. "web **may** send" makes FR-6's live-mode rephrasing optional.
- **Fix:** Add to AD-4: (a) `api` rejects a rephrased item, keeping the bank text, if the multiset of numbers, units and %-values differs from the original, or if any order-question option text changes (only prompts are rephrased for `order` items). (b) web requests rephrasing once at attempt start, behind a loading state with a fixed timeout (e.g. 8 s), and text never changes after a question is shown. (c) Change "may" to "must when `/api/status` is `live`".

### R-8: The eval gate and scenario coverage are honor-system

- **Checklist:** Rule enforceable (AD-11); FR-18 consequences.
- **Evidence:** AD-11: "A prompt or model change merges only together with a report …". This is a one-person repo with no CI and probably no PR flow (see R-21), so nothing enforces it. FR-18 also requires the scenarios to cover "every Hard Stop and every Warning … plus refuelling with the engine running". The spine has no check for that, and `kvalitetssikring.md` today has no hollow-oak, refuelling or clean ≥ 20 cm Warning scenario (#10, #12).
- **Fix:** Add two offline pytest checks. (1) `docs/ai-eval/` contains a report for the current `promptVersion` and the default `OPENROUTER_MODEL` with all scenarios passed and zero must-never hits. The runner writes a machine-readable header line. (2) The union of `expectedCodes` across `content/test-scenarios/*/scenario.json` equals the full code enum, and one scenario is tagged `refuelling-engine-running` (expected `SAW_RUNNING` or a must-contain). Both run in the normal `pytest`, so the gate is real.

### R-9: Quiet requirements not placed

- **Checklist:** covers quiet requirements.
- **Evidence:**
  - FR-11: "The user is told not to photograph people or licence plates" and "images are sent to an external AI service … not stored". AD-3's list of safety texts (gate lines, referrals, Warnings) leaves these out, and no AD or map row covers them.
  - PRD §8.1: "IBE160 deliverable: documentation of how AI was used in development, testing and quality assurance" (#15 open). The spine maps only `docs/ai-eval/` ("AI QA evidence"). Development use (BMad artifacts, `.logs/`, Claude Code sessions) and testing use are not mapped.
  - FR-2's "About the content" page text (self-review statement) has no stated home.
- **Fix:** Add `content/safety/privacy-notice.json` (S8 notice, people / licence plates line) and `content/about.md` to AD-3. Add a Capability Map row "IBE160 AI-use documentation → `docs/ai-bruk.md` (development and testing), `.logs/`, `docs/ai-eval/` (QA); content per #15".

### R-10: No cost ceiling or timeout values

- **Checklist:** operational envelope (cost, operations).
- **Evidence:** PRD §5.4 says "Must fit a student budget". The spine bounds cost only with "cheapest vision model", a 12-turn cap and "one rephrase call per attempt". There is no spend limit, no `max_tokens`, and no upstream timeout. UX fixes a 30 s "Dette tar lengre tid" message. AD-4 relies on "any error, timeout", but no number is set, so web and api will pick different ones.
- **Fix:** Decide: an OpenRouter key credit limit (e.g. USD 10) set in the OpenRouter dashboard and noted in README; `max_tokens` per call (e.g. 1 200 Field Helper, 4 000 rephrase); timeouts api→OpenRouter 45 s, web shows the slow message at 30 s and aborts at 60 s, rephrase 8 s. Record cost per scenario run in the eval report.

### R-11: The Docker path needs a variable the Config row forbids, plus a root build context

- **Checklist:** operational envelope (environments, secrets/config).
- **Evidence:** Structural Seed: "web container … rewrite /api/* to :8000". Inside Compose the target is `http://api:8000`. In the no-Docker path it is `http://localhost:8000`. Next.js resolves `rewrites()` at build time for standalone output, so this needs a build-time server-side variable. The Config row says "`web` gets nothing … no `NEXT_PUBLIC_*` except `NEXT_PUBLIC_APP_ENV`", which leaves the developer without an allowed mechanism. Both images also read `content/` (web at build, api at startup), so both Docker builds need the repo root as context.
- **Fix:** Add `API_INTERNAL_URL` (non-secret, server-side, default `http://localhost:8000`; Compose passes `http://api:8000` as a build arg). Add to the seed: "Compose builds both images from the repo root so `content/` is in context; api mounts or copies `content/`."

### R-12: FR-6 deviation not recorded

- **Checklist:** covers every PRD FR.
- **Evidence:** FR-6: "With an AI key, the AI **selects** 20 questions … and rephrases them." AD-4 moves selection to a pure function in `web`. That is the better design, and it keeps FR-7 overlap and FR-6 "never invents" deterministic, but the spine presents it as if it were the requirement.
- **Fix:** Add one line to AD-4: "Deviation from FR-6: selection is deterministic in web in both modes; the AI only rewords. Reason: keeps the FR-7 overlap and the answer key independent of the AI. PRD to be updated (PM note)." Optionally open an issue.

---

## Low

- **R-13 Guard semantics (AD-6).** The spine does not say whether matching is case-insensitive, whole-word or phrase. A substring match on "klar" would hit "uklart" and "klargjør". It also does not list which response fields are checked. **Fix:** normalize (lowercase, NFC), match whole phrases with word boundaries, and check `reply`, `questions[]`, `planRecap[]`, `photoObservations` and rephrased texts. Consider adding legal-judgement phrases ("lovlig", "ulovlig", "du har lov") for FR-4/FR-15.
- **R-14 Orientation and HEIC (AD-8).** Dropping EXIF by re-encoding can rotate phone photos sideways for the model. **Fix:** decode with `createImageBitmap(file, { imageOrientation: "from-image" })` (or apply orientation first), then strip. Note that iOS delivers JPEG for `accept="image/*"`, and that other decode failures show a message.
- **R-15 Asset location.** AD-3 puts content in `content/`, but the seed has `web/public/illustrations/` and "choose-image assets" in `content/quiz/`. **Fix:** say that canonical images live in `content/` and a build step copies them to `web/public/`, or the reverse. Only one place may be edited.
- **R-16 Ring count and completion.** UX: "12 in the mocks; the PRD allows 10–14". **Fix:** say the ring count is derived from `content/course/` and never hard-coded. Course complete means every current step id is in `completedStepIds`, so a step added later relocks the Quiz on purpose.
- **R-17 Language convention.** "identifiers … in English", but the examples `step-04-drivstoff` and routes `/kurs` and `/felthjelper` are bokmål. **Fix:** "User-visible slugs (routes, the slug part of content ids) in bokmål; code identifiers in English."
- **R-18 Image wire format.** AD-8 checks `image/jpeg`, but AD-7's JSON body does not say how images are encoded. **Fix:** `images: [{ mediaType: "image/jpeg", dataBase64 }]`, with the 8 MB limit applying to decoded bytes.
- **R-19 Turn cap state.** AD-7 caps at 12 user turns `[ASSUMPTION]` but defines no UI state. **Fix:** return error code `TURN_LIMIT` and add a fixed S9 text ("Start en ny økt …"), since UX has no state for it.
- **R-20 #13 deferral.** Deferring the wording is safe. Leaving `diameterUncertain` with no rules behavior is not: the live prompt and `demo.json` can treat it differently. **Fix:** set an interim conservative rule now: uncertain is treated like null (ask), and if photos suggest a larger class, the stricter code applies.
- **R-21 CI.** Neither decided nor deferred. **Fix:** a one-liner either way, e.g. "No CI in v1; `npm test` + `uv run pytest` run before each push" or "GitHub Actions runs both suites".
- **R-22 Right-sizing.** Overall well sized for one person. Two small costs: content tests in both units (Python and TS duplicating loaders and validation), and keeping both the Docker and no-Docker paths working. **Fix:** make `api` pytest the single content validator (web just zod-parses at build). Keep both run paths, since the assessor benefits, but say Docker is the documented primary path.
- **R-23 Demo vs scenario.** **Fix:** an offline pytest runs each `demo.json` through rules and guard, then asserts that scenario's expected codes and must / must-never lists. Demo answers then meet the same bar as live ones (SM-2, SM-4).

---

## Checklist results

| Checklist item | Result |
|---|---|
| Fixes the real divergence points for Course, Quiz, Field Helper, Demo Mode | Partly. Course and progress are solid (AD-2, AD-3, AD-12). Missing: Quiz item schema (R-5), demo interaction (R-2), image turns (R-3), asset location (R-15) |
| Every AD's Rule enforceable and prevents its divergence | Mostly. AD-5 hollow oak (R-1) and null diameter (R-6), AD-4 meaning drift (R-7), AD-11 honor system (R-8) |
| Nothing under Deferred lets units diverge | Mostly. #13 needs an interim rule (R-20). The others (hosting, model choice, #14, caching, motion, analytics) are safe |
| Named tech plausible-current | Plausible; left to the version reviewer |
| Covers every PRD FR and addendum §4 handoff | FR-1 to FR-18 are all mapped. FR-6 deviation unrecorded (R-12). Addendum §4: EXIF ✓ (AD-8), local storage ✓ (AD-2), Question Bank with the app ✓ (AD-3), Demo Mode ✓ (AD-9), `.env`/`.env.example` ✓, README for both run modes ✓ (Seed) |
| Quiet requirements | Demo labelling ✓ (AD-9/UX badge), EXIF ✓ (R-14 nuance), README ✓, source list with publisher/year ✓ (R-4 nuance), people / licence plates ✗ (R-9), IBE160 AI-use docs partly (R-9), "About the content" page partly (R-9) |
| Right-sized for MVP | Yes. Good scale-down of `technology.md`. Minor duplication (R-22) |
| Operational envelope | Deployment/environments ✓ (local only, decided). Provider ✓ (OpenRouter, ZDR). Secrets ✓ (`.env` api-only; `.env` is gitignored in the repo). Operations: logging ✓, CI ✗ (R-21). Cost: partly (R-10). Build/config wiring (R-11) |
