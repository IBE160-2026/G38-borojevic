---
title: Sprint Change Proposal — slim Field Helper, no quiz rewording
date: 2026-12-13
status: approved
trigger: schedule (delivery end of Wednesday 2026-12-16)
issues: [14, 27, 13]
mode: batch
approved: 2026-12-13 by the owner
---

# Sprint Change Proposal: slim Field Helper, no quiz rewording

## 1. Issue summary

**Trigger.** On Sunday 2026-12-13, with Stories 1.1 and 1.2 done and 31 stories left, the owner judged that the planned live AI part (Epic 5: up to five photos, free multi-turn dialogue, eval-driven model choice, plus quiz rewording in Story 3.6) would not be finished before delivery at the end of Wednesday 2026-12-16.

**Type.** New constraint (time), not a technical failure. Nothing built so far is wrong.

**Evidence.**
- Time: about 3.5 days for 31 stories, several of them content stories (2.1, 2.5, 2.6, 3.1, 4.1) that need the owner's review against sources.
- The plan already named a fallback line (#14: "Epic 4 is the lower bound") but left the decision open.
- The teacher's feedback on the brief (`docs/tilbakemelding-product-brief.md`) gives the fallback for exactly this case: *"Hvis tiden blir knapp, begrens felthjelperen til ett bilde og et fast sett med oppklaringsspørsmål før KI-svaret, i stedet for inntil fem bilder og fri dialog."* The same feedback rates the project "middels" because of the Field Helper with photo analysis; without any runtime AI it would compare to the "enkel" example (quiz generator).

**Decision taken with the owner (2026-12-13).**
1. Drop quiz rewording (Story 3.6). The Quiz always shows Question Bank text.
2. Keep real AI in the Field Helper, in the teacher's slim form: **one photo, a fixed set of questions, and one AI answer per session.** No free multi-turn dialogue.
3. Do not cut anything else now. Section 6 lists further cuts, in order, to use only if a checkpoint is missed.

Considered and rejected: dropping live AI entirely. It would leave the app with no AI at runtime, remove the eval evidence for criterion 3, and go against the teacher's own fallback. Recorded in PRD addendum §2.

## 2. Impact analysis

### Epics

| Epic | Impact |
|---|---|
| 1 | None to built work. `.env.example` and `/api/status` (1.1, 1.2) stay as they are. |
| 2 | None. |
| 3 | Story 3.6 removed. Its shared pieces (`core/text.py`, `safety/guard.py`) move to Story 4.2; the OpenRouter factory (`api/app/ai`) moves to Story 5.1. Story 3.7's README no longer describes rewording. 7 → 6 stories. |
| 4 | Redesigned around the one-shot flow, still without a key. The demo no longer steps through a scripted chat with "Neste": the assessor picks a Test Scenario and sees the **same risk-check form** the live user fills in, pre-filled and read-only, then gets one stored answer through the same safety pipeline. Epic 4 now builds the form, so Epic 5 only adds the live adapter, the photo and the eval. Still 7 stories. |
| 5 | Replaced: "Field Helper with real AI, one photo and one answer". 4 → 3 stories (adapter and prompt; photo and live form; eval and README). |
| 6 | Story 6.2 records the decision as a deviation in `docs/avvik.md`; #14 is closed now, not in 6.2. |

Total: 33 → 31 stories (2 done, 29 left).

### Why the demo changes too

If live mode is one form and one answer while the demo is a multi-turn chat, the assessor grades a flow that no real user sees, and the code carries two session models. Making the demo use the same form:
- shows the assessor the real live UI without a key (SM-4),
- removes the multi-turn machinery (history, turn counting, `TURN_LIMIT`, "Økta er full", observation items) from Epic 4,
- keeps "same pipeline in demo and live" (AD-9) true.

### Artifacts

| Artifact | Change |
|---|---|
| `docs/prd.md` | UJ-1, UJ-2, glossary, FR-6, FR-11, FR-12, FR-16, FR-17, FR-18 note, §5.4, §8, §10–11. Dated change notes. |
| `docs/prd-addendum.md` | §1 two rows (quiz wording, Field Helper input); §2 rejected alternative "no runtime AI"; §3–4 updated. |
| `docs/architecture/ARCHITECTURE-SPINE.md` | AD-4, AD-5, AD-6, AD-7, AD-8, AD-9, AD-10, AD-11, AD-12, AD-13; conventions (routes, timeouts, shared code); structural seed; capability map; deferred. |
| `docs/architecture/architecture-explained.md` | Quiz row, demo paragraph, eval paragraph. |
| `docs/ux/EXPERIENCE.md` | S8, S9, S10, S12 rows; components (photo slot, form, plan recap, chat); states (upload limit and session full removed); UJ-1, UJ-2 and the assessor journey. |
| `docs/ux/DESIGN.md` | Photo tray → single photo slot; risk-check form fields. |
| `docs/epics.md` | Overview, inventory (FR, AR, UX-DR), coverage map, epic list, Epic 3, Epic 4, Epic 5, Story 6.2. |
| `docs/kvalitetssikring.md` | Scenario 10 expected answer (no "ask for more photos" in a one-shot session); scenario format note. |
| `docs/leveransekrav.md` | Criterion 2 and 3 rows: decided fallback, eval still runs. |
| `docs/autonom-kjoring.md` | #14 answered; OpenRouter key still needed before Story 5.1. |
| `docs/prosess/README.md` | New row: AI pointed to the teacher's slim fallback before live AI was dropped; owner chose it. |
| `sprint/sprint-status.yaml` | Remove `3-6`, rename `4-5`, replace Epic 5 keys. Committed on `story/epic-1-grunnmur`, where the status file is maintained, to avoid a merge conflict. |

### Technical impact

- No rollback. `TURN_LIMIT` in `api/app/core/errors.py` (Story 1.2) becomes unused; Story 4.3 removes it and its test line.
- Removed from the plan: `/api/quiz/rephrase`, `api/app/quiz/`, the rephrase loading state, the 5-photo tray, `HistoryItem`, `TURN_LIMIT`, the multi-model "cheapest first" search.
- Kept: OpenRouter with ZDR and a USD 10 credit limit (AD-10), `PROMPT_VERSION`, the eval report in `docs/ai-eval/` and its offline gate, image cleaning in the browser and checks in `api`.
- An OpenRouter key is still needed, but only before Story 5.1 (#27).

## 3. Recommended approach

**Hybrid: MVP review (Option 3) with direct adjustment (Option 1).** The MVP shrinks in two places (quiz rewording, multi-turn live dialogue) and the remaining stories are adjusted. No completed work is rolled back (Option 2 not viable: nothing built conflicts).

- **Effort:** documents about 1–2 hours now; implementation saves roughly 2 stories and most of the risky live work (multi-turn state, 5-photo batching, model search).
- **Risk:** low for Epics 1–4. Medium for Epic 5: needs a key with credit and one prompt that passes all scenarios.
- **Timeline:** see the checkpoints in section 6.

## 4. Detailed change proposals

Every edit below is applied verbatim in the PR for this proposal; the PR diff is the full before/after. The key requirement texts:

### 4.1 PRD

**FR-6** (title and text)

OLD: *FR-6: AI rewords questions, Question Bank is the truth.* … With an AI key, the AI rewords only the question text of the picked questions …

NEW: *FR-6: Questions come from the Question Bank, word for word.* The app picks the 20 questions of each attempt from the Question Bank by a fixed rule. Question text, answer options, correct answer, explanations and images always come from the Question Bank. No AI is involved in the Quiz.
Consequences: the AI never picks, adds, removes or rewords questions; the Quiz is fully usable without an AI key.
*Changed 2026-12-13 (#14, sprint change proposal):* AI rewording was dropped to make the deadline. Retry overlap (FR-7) still keeps attempts from repeating.

**FR-11**

OLD: The user can upload up to 5 images and a text describing the plan and what they are unsure of. (A sixth image is rejected …)

NEW: *FR-11: Risk-check form, one photo and the plan.* Each Field Helper Session starts with a fixed form: trunk diameter in cm (required; "vet ikke" is not accepted, the user is asked to measure), tree species (with "eik" as its own choice), whether the trunk looks hollow or rotten, whether a power line, building or road is inside the Fall Zone, whether the tree is hung up in another tree, and whether anyone else will be present. The user can add **one** photo and a text describing the plan and what they are unsure of.
Consequences: the form cannot be sent without a diameter; a second photo replaces the first; before sending, the user is told the photo goes to an external AI service for one answer and is not stored, and not to photograph people or licence plates.

**FR-12**

OLD: *Risk dialogue.* The AI asks clarifying questions (at least the trunk diameter …), then points out risks and repeats the plan back.

NEW: *FR-12: One risk answer.* The form collects the facts the AI used to ask for. The AI gives **one** answer per session: it points out the risks it sees in the form, the photo and the plan, lists questions the user should think through before cutting (for example lean, escape routes, wind), and repeats the plan back. There is no follow-up chat; to change an answer the user starts a new session.
Consequences: responses never contain approval or reassurance wording; responses remind the user not to work alone; if the form or the plan text gives a Hard Stop, no AI answer is requested.

**FR-16:** Demo Mode shows the same form pre-filled from a Test Scenario (read-only) and returns the scenario's stored answer through the same safety rules and guard.

**FR-17:** With an AI key in `.env`, the Field Helper uses the real AI. (The Quiz no longer uses AI.)

**UJ-1 / UJ-2:** Kari fills in the form (about 15 cm, no buildings or lines, nobody else present yet), adds one photo and writes that she is unsure about the lean toward the fence; she gets one answer that names the lean and fence risk, reminds her not to work alone and recaps her plan. Per enters 35 cm and "building inside the Fall Zone": two Warnings appear above the answer. Edge cases unchanged (saw running → Hard Stop; over 70 cm → Hard Stop, now without an AI call).

**§5.4 Cost:** "up to 5 images" → "one image". **§8.1:** "real-AI mode (one photo, one answer per session)". **§8.2:** the `[NOTE FOR PM]` is replaced by the decision and a link to this proposal. **§10 Q7 (#13):** the form requires a measured diameter; a diameter that contradicts the photo stays open. **Q8 (#14):** decided.

### 4.2 Architecture

- **AD-4** → "The Quiz is assembled and graded in web from bank text". Rephrase route, 8 s wait and the FR-6 deviation note removed; replaced by a dated note.
- **AD-5:** facts come from the form as `knownFacts`; the adapter's facts merge onto them in the one turn. New rule: **if `knownFacts` already derive a Hard Stop, the route returns it without calling the adapter** (the photo is never sent). The diameter-first rule stays as a safety net.
- **AD-6:** guard runs on `reply`, `questions[]`, `planRecap[]`, `photoObservations[]` (rephrased stems removed).
- **AD-7** → "The Field Helper check protocol": `CheckRequest = { sessionId, scenarioId | null, planText, images: JpegImage[] (0–1), knownFacts: Facts }`, `CheckResponse = { reply, questions[], planRecap[], photoObservations[], facts, warnings[], hardStops[] }`. One request per session; after the answer the input is gone and "Ny økt" starts at S7. Route `/api/field-helper/check`.
- **AD-8:** at most 1 image per request.
- **AD-9:** `demo.json = { scenarioId, response: { facts, reply, questions[], planRecap[], photoObservations[] } }`; the form values and plan text come from `scenario.json`. Flow S7 → S12 → S8 (read-only form) → S9.
- **AD-10:** model is one vision-capable model chosen by the owner that passes the eval (no cheapest-first search); `max_tokens` 1 200 only.
- **AD-11:** `scenario.json = { id, number, title, form: Facts, planText, images[0–1], expected, tags[], mustContain[], mustNever[] }`. Runner and offline gate unchanged otherwise.
- **AD-12:** "the Quiz then uses bank text" removed (it always does).
- **AD-13:** `TURN_LIMIT` removed from `ErrorCode`.
- Conventions: routes, timeouts (rephrase removed), shared code (`ai/` used by the Field Helper and the eval; guard by the Field Helper and the eval). Structure: `api/app/quiz/` removed.

### 4.3 UX

- S8 "Risk check": privacy notice, the form, one photo slot, plan text, "Send". S9 "The answer": Warning cards, the helper's answer, "Tenk gjennom før du sager" (questions), plan recap, "Avslutt økta" and "Ny økt". No input field. S12 → S8 pre-filled and read-only.
- Plan recap copy: "Stemmer dette? Rett meg gjerne." → "Stemmer ikke dette? Start en ny økt og rett svarene."
- Removed: photo tray (→ single photo slot), upload limit state, session full state, chat input.

### 4.4 Epics and stories

- **Story 3.6** removed. Story 3.7 README line: "the live and demo behavior of rewording" removed.
- **Story 4.1:** scenario shape uses `form` + `planText`; the hollow-oak "species not in the first message" criterion is replaced by "the form says oak and the diameter is ≥ 63 cm or visibly hollow from 30 cm".
- **Story 4.2:** adds `core/text.py` and `safety/guard.py` with their tests (moved from 3.6).
- **Story 4.3** → "The Field Helper check in Demo Mode": new schemas, demo adapter returns one stored response, route order validation → pre-check on `planText` → Hard Stop from `knownFacts` skips the adapter → adapter → merge → rules → diameter-first → guard; removes `TURN_LIMIT`.
- **Story 4.5** → "The risk-check form and the answer in Demo Mode" (S12 → S8 read-only form → S9 answer).
- **Story 4.7:** Playwright sends the scenario 4 form instead of stepping with "Neste".
- **Epic 5** → three stories:
  - **5.1 Live adapter and the Field Helper prompt** (OpenRouter factory moved here, prompt v1, image checks for one JPEG, tests on pydantic-ai's test model, one live check by the owner).
  - **5.2 The live risk check: one photo, the form and the plan** (S8 editable, browser re-encode, Playwright EXIF test, mocked route test).
  - **5.3 Eval, the all-pass gate and the Epic 5 README** (runner, report in `docs/ai-eval/`, offline gate, model choice, timeouts check, README live section, one live walkthrough of UJ-1 and UJ-2).
- **Story 6.2:** "#14 is closed with the decision" → "`docs/avvik.md` records the slim Field Helper and the dropped rewording, with this proposal as the source".

### 4.5 Issues

- **#14:** close with the decision and a link to this proposal.
- **#27:** comment: OpenRouter key and ZDR setting still needed, but only before Story 5.1.
- **#13:** comment: the form now requires a measured diameter; the photo-contradiction case stays open.

## 5. Implementation handoff

**Scope: Moderate** (backlog reorganisation, requirements narrowed, no replan).

| Who | Does |
|---|---|
| Developer agent (this session) | Applies sections 4.1–4.4 to the documents on `docs/slim-felthjelper`, opens the PR, updates the issues (4.5), and updates `sprint/sprint-status.yaml` on `story/epic-1-grunnmur`. |
| Owner | Reviews and merges the PR. Gets an OpenRouter key with credit before Story 5.1. |
| `bmad-build` / `bmad-build-auto` | Builds the stories as rewritten, starting with Story 1.3. |

**Success criteria:** every planning document describes the same Field Helper (one photo, one answer) and a Quiz without AI; `sprint-status.yaml` matches `epics.md`; no story refers to rephrase, the photo tray, `TURN_LIMIT` or multi-turn history.

## 6. Checkpoints and fallback cuts

Not cut now. Use them, in this order, only if a checkpoint is missed. Each cut is recorded in `docs/avvik.md` (Story 6.2) with the date.

**Checkpoints**
- **Monday 14 Dec, evening:** Epic 1 and Epic 2 done.
- **Tuesday 15 Dec, evening:** Epic 3 and Epic 4 done. Demo flow works end to end.
- **Wednesday 16 Dec:** Epic 5 by early afternoon, Epic 6 last. Epic 6 is never cut.

**Fallback cuts, in order**
1. **Story 3.7** motion and dragging order cards (▲/▼ already work). Its README part moves to Story 6.3.
2. **Motion in Story 4.7** (zoom, drop-in): instant swaps only. The Playwright tests stay.
3. **Story 3.5** choose-the-image questions. FR-5 still holds with multiple choice and order questions.
4. **Epic 5** (back to demo-only). Only after the cuts above, because the teacher ranks the Field Helper with photo analysis as what lifts the project; the demo from Epic 4 stays gradable without a key.
5. **Course content** (Stories 2.5–2.6) down to the brief's fallback set: protective equipment, saw check and safe start-up, felling a small straight tree, when to stop. Last, because course and quiz quality comes first in the teacher's advice.
