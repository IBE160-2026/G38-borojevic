---
title: Felleklar
status: final
created: 2026-12-11
updated: 2026-12-13
---

# PRD: Felleklar

## 0. Document Purpose

This PRD defines what Felleklar v1 must do. It is written for the project owner, the IBE160 course assessor, and the downstream BMad workflows (UX, architecture, epics and stories). It builds on the final product brief (`docs/brief.md` and `docs/brief-addendum.md`) and the domain research on safe tree felling (`docs/research/domain-sikker-trefelling-motorsag-privatpersone-2026-12-11/research.md`). Where this PRD differs from the brief, the PRD wins; the differences are listed in addendum §1. Vocabulary is fixed in §3 Glossary. Features are grouped in §4 with globally numbered FRs. Inferred items are tagged `[ASSUMPTION]` and indexed in §12. Technical choices (stack, AI provider) are left to architecture; rejected alternatives (addendum §2) and supporting detail live in `docs/prd-addendum.md`.

Felleklar is a graded study project (IBE160 Programmering med KI, Høgskolen i Molde, autumn 2026), built by one person `[ASSUMPTION: one-person team, confirmed by the owner]`. It will not be deployed to real users. Rigor is set accordingly, but the safety rules are written as if it were real, because safety is the product's purpose.

## 1. Vision

Felleklar is a free Norwegian web app that teaches a private person to fell a tree safely with a chainsaw, checks that they have understood it, and then helps them plan the real job before they cut. It has three connected parts: an illustrated course, a quiz that works as a final exam, and an AI field helper that looks at a short risk-check form, one photo and the user's plan, and gives one answer about the risks of that specific tree.

The training duty for chainsaw work applies to employees; as far as the research could establish, it does not cover private persons felling on their own property, and there are no Norwegian injury statistics for them. Swedish research points the same way: knowledge from a course is weak a year later unless it is used (Häggström & Edlund, 2022), and for private forest owners unsafe methods mattered more than equipment (Lindroos & Burström, 2010). Today a private person chooses between scattered YouTube videos and a two-day course. Felleklar fills the gap in between: a structured refresher and preparation that confirms understanding and is there when the plan is made.

The ambition is to be the place people are sent before they first pick up a chainsaw, and to stay free and honest about its limits. It never certifies anyone, never says a tree is safe to fell, and never guides a cut in progress. It promotes formal training and stops the user when a situation is beyond what the Course covers. Its guiding principles are *think smart*, *don't work alone*, and *mind over muscle*: method matters more than strength or equipment.

## 2. Target User

### 2.1 Jobs To Be Done

- **First-time feller:** "I have access to a chainsaw and a tree I want down. Help me understand how to do it safely, or tell me honestly that this tree needs a professional."
- **Experienced user who wants extra safety:** "I have done this before, but I want to refresh the sequence and get a second opinion on this specific tree before I start."
- **Course participant** (secondary): "I am booked on a chainsaw course and want to arrive with the terms and steps in place."
- **Course instructor** (secondary, indirect): "I want my participants to go through the Course and Quiz before day one."

All users are adults (18+).

### 2.2 Non-Users (v1)

- Professional forestry workers and arborists (rigging, climbing, sectional felling are out of scope).
- People looking for a certificate or proof of competence.
- Anyone wanting guidance while the saw is running.

### 2.3 Key User Journeys

- **UJ-1. Kari, first time, plans the felling of a birch in her garden.**
  - **Persona + context:** Kari, 40, has borrowed a chainsaw and wants to take down a birch near her fence. She has never felled a tree.
  - **Entry state:** Opens Felleklar on her phone in the garden. No account. The Field Helper is locked.
  - **Path:** She goes through every Course Step (protective equipment, saw check, start-up and kickback, tree assessment, fall direction and escape route, the cuts, what to do when something goes wrong). She takes the Quiz and gets 17/20, a fail. The app shows which topics she missed; she rereads them and passes on the second attempt with 19/20, where some questions are new.
  - **Climax:** The Field Helper unlocks. She confirms the Safety Gate and fills in the Risk-Check Form: about 15 cm (she measures it first, because the form will not take "vet ikke"), a birch, no power line, building or road inside the Fall Zone, nobody else there yet. She is told her photo goes to an external AI service and is not stored, adds one photo and writes that she is unsure whether the lean will send the tree toward the fence. She gets one answer: it points out the lean and the fence, lists what to think through before cutting (escape routes, wind), reminds her not to work alone, and repeats her plan back to her.
  - **Resolution:** Kari has a clearer plan and knows what to check, or she decides the tree is beyond her and calls a professional.
  - **Edge case:** If she mentions the saw is running, the Field Helper stops and tells her to switch it off before anything else.

- **UJ-2. Per, experienced, gets a second opinion on a tree near his shed.**
  - **Persona + context:** Per, 60, has felled trees at his cabin for years. This spruce leans toward his shed.
  - **Entry state:** First visit to Felleklar, on his phone, sitting on the porch the evening before. Field Helper locked.
  - **Path:** Per cannot skip the Course; he goes through it as a refresher, then passes the Quiz. The next morning he opens the Field Helper on the same phone at a safe distance from the tree, fills in the form, adds a photo and describes his plan.
  - **Climax:** He enters about 35 cm and marks that the shed, 4 m away, is inside the Fall Zone. Two Warnings (diameter ≥ 20 cm, building inside the Fall Zone) appear above the answer, which goes through the risks in more depth.
  - **Resolution:** Per continues planning with the Warnings in mind and is reminded that a professional is the safer choice near buildings.
  - **Edge case:** Had the diameter been over 70 cm, the Field Helper would have stopped and referred him to a professional, without asking the AI. Had he switched to his laptop, he would have had to start the Course again, because progress is kept per browser.

## 3. Glossary

- **Course** (kurs) — The ordered set of Course Steps covering the whole felling process. Mandatory before the Quiz.
- **Course Step** — One unit of the Course: text, exactly one image or sketch, and at least one Source Reference.
- **Quiz** — The final exam after the Course. One Quiz Attempt has 20 questions drawn from the Question Bank.
- **Question Bank** — The hand-written set of quiz questions (about 40–60), each with a Source Reference and a fixed correct answer.
- **Quiz Attempt** — One run of the Quiz. Passed at 19/20 (95 %) or better.
- **Field Helper** (felthjelper) — AI-assisted planning check before the cut. Locked until a Quiz Attempt is passed.
- **Field Helper Session** — One use of the Field Helper, from Safety Gate to its one answer (or a Hard Stop).
- **Safety Gate** — The blocking warning shown at the start of every Field Helper Session, which must be actively confirmed.
- **Risk-Check Form** — The fixed questions at the start of a Field Helper Session: trunk diameter, tree species, hollow or rotten trunk, power line, building or road inside the Fall Zone, hung-up tree, and whether anyone else will be present.
- **Hard Stop** — A situation where the Field Helper stops planning and refers the user onward.
- **Warning** — A situation where the Field Helper flags heightened risk and continues with more caution.
- **Fall Zone** — The area within two tree lengths of the tree, in every direction.
- **Test Scenario** — One of the fixed AI test cases (form answers, a photo and a plan text) with "must contain" and "must never contain" lists.
- **Demo Mode** — How the app runs without an AI key: stored Field Helper answers for the Test Scenarios. The Quiz is the same in both modes.
- **Source Reference** — A pointer to a named entry in the source list (`docs/kilder.md`).

## 4. Features

### 4.1 Course

**Description:** An illustrated, step-by-step course on the whole felling process, in Norwegian. It works equally well on a phone outdoors and a computer indoors. Content follows the sources in the research; where sources disagree, the Course uses the most cautious value and tells the user to follow the saw's manual and take a course. Realizes UJ-1, UJ-2.

#### FR-1: Complete course content
The user can work through Course Steps covering: protective equipment; the saw's safety components and pre-use check; safe start-up and kickback; fuel handling; time of year; tree assessment (lean, rot, wind, obstacles); fall direction, Fall Zone and escape route; felling notch, hinge, back cut and wedges; what to do when something goes wrong and when to stop and get help; and the rules that may apply (see FR-4).

**Consequences (testable):**
- Every topic above has at least one Course Step.
- Saw safety covers: do not use the saw if the chain brake, throttle lock, chain catcher, right-hand guard or stop control is missing or faulty; test the chain brake before each use; start with the chain brake on, on the ground or between the legs; the kickback zone is the upper tip of the bar; never cut with the tip and never above shoulder height.
- Fuel handling covers: stop the engine and let it cool before refuelling; use approved cans and no open flame; follow the saw's manual for the fuel mix; move away from the refuelling spot before starting (stated as advice, not as a fixed distance).
- Time of year covers: late autumn and winter are practical; summer means nesting birds and foliage hiding rot; a dangerous tree does not wait for the right season.
- The Course states the agreed values: felling notch about 70–80° open, about 20–25 % of the diameter deep and at least 2/3 of the diameter wide; hinge at least 10 % and preferably not over 15 % of the diameter; back cut parallel to the notch, level with or slightly above the notch floor, with a wedge set before the tree settles; two escape routes about 45° diagonally backward; no other persons inside the Fall Zone.
- The Course states the principles *don't work alone*, *think smart* and *mind over muscle* (method over force).

#### FR-2: Every step is illustrated and sourced
Each Course Step shows exactly one image or sketch and at least one Source Reference. The source list is visible in the app.

**Consequences (testable):**
- No Course Step lacks an image or a Source Reference.
- Claims without a source are removed, not softened.
- The in-app source list shows each source's publisher and year.
- An "About the content" page states that the content is reviewed by the project owner against sources, not by a certified instructor, and points to formal training.

#### FR-3: Course is mandatory and progress is kept per browser
The user must complete all Course Steps before the Quiz opens. Progress is stored locally in the browser.

**Consequences (testable):**
- The Quiz cannot be opened until every Course Step is marked complete. There is no skip path, including for experienced users.
- Closing and reopening the same browser keeps completed steps.
- A different browser or device starts with no progress, and the app says so on the start page.

#### FR-4: Rules awareness, not legal advice
The Course tells the user that rules may apply (grannelova §§ 3 and 12, municipal zoning plans, naturmangfoldloven §§ 6 and 15 and nesting season, hollow oaks, riparian vegetation, skogbrukslova) and asks them to check with their kommune.

**Consequences (testable):**
- The app never says a felling is legal, permitted or forbidden.
- The training duty is described as applying to employees. The app does not state as fact that private persons are exempt until this is confirmed (Open Question 1). The app never uses "sertifikat"; formal courses give a "kursbevis".
- There is no national nesting period. Local recommendations (for example Bærum's 1 April–1 August) are presented as local examples, not as a national rule.
- The app gives no Norwegian injury statistics. Swedish data, if used, is given with its year.

### 4.2 Quiz

**Description:** The final exam. Each Quiz Attempt has 20 questions of mixed types that make the user think, not just recognise. Questions come from a hand-written Question Bank, so every question is sourced and the Quiz works without an AI key. Realizes UJ-1, UJ-2.

#### FR-5: Mixed question types
A Quiz Attempt contains 20 questions using several types, such as multiple choice, choosing the correct image, and putting steps in order. `[ASSUMPTION: exact question types decided in UX]`

**Consequences (testable):**
- Every Quiz Attempt has exactly 20 questions and at least two question types.
- Every question shows or links to its Source Reference.

#### FR-6: Questions come from the Question Bank, word for word
The app picks the 20 questions of each attempt from the Question Bank by a fixed rule. Question text, answer options, the correct answer, explanations and images always come from the Question Bank. No AI is involved in the Quiz.

**Consequences (testable):**
- Every question shows its Question Bank text, Source Reference, answer options and correct answer unchanged.
- The AI never picks, adds, removes or rewords questions.
- The Quiz is fully usable without an AI key.

*Changed 2026-12-13 (GitHub #20):* the first version let the AI select the 20 questions. The architecture (AD-4) moved selection into the app, so that question selection, grading and the retry overlap (FR-7) cannot depend on the AI.

*Changed 2026-12-13 (GitHub #14, `docs/sprint-change-proposal-2026-12-13.md`):* AI rewording of the question text was dropped to make the delivery date. The retry overlap (FR-7) still keeps attempts from being identical.

#### FR-7: Pass mark and retries
A Quiz Attempt is passed at 19/20 (95 %) or better. Retries are unlimited. A retry is partly new: some questions repeat, others are swapped.

**Consequences (testable):**
- 18/20 is a fail; 19/20 is a pass.
- Consecutive attempts share about half of their questions. `[ASSUMPTION: about half, confirmed by the owner; exact ratio decided in architecture]`
- Passing unlocks the Field Helper, and the pass is stored locally in the browser.

#### FR-8: Feedback on failure
After a failed attempt, the user sees which topics they missed, with links to the relevant Course Steps.

**Consequences (testable):**
- Each missed question maps to at least one Course Step that the user can open from the result screen.

### 4.3 Field Helper

**Description:** A planning check before the cut, used at a safe distance from the tree. The user answers a fixed set of questions, adds one photo and describes the plan and what they are unsure of; the AI gives one answer that points out risks, lists what to think through and repeats the plan back. It only describes risks and asks questions; it never approves a felling.

*Changed 2026-12-13 (GitHub #14, `docs/sprint-change-proposal-2026-12-13.md`):* up to five photos and a free dialogue were replaced by a fixed form, one photo and one answer per session, the fallback the teacher's feedback suggests when time runs short. Realizes UJ-1, UJ-2.

#### FR-9: Locked until the Quiz is passed
The Field Helper is unavailable until the user has passed a Quiz Attempt in the same browser.

**Consequences (testable):**
- A user who has not passed sees the Field Helper as locked, with a link to the Course.

#### FR-10: Safety Gate on every session
Each Field Helper Session starts with a blocking Safety Gate that must be actively confirmed. It contains at least: "SLÅ AV MOTORSAGEN FØR DU BRUKER DETTE."; "Dette er ikke pålitelig støtte – jeg er en maskin. Alt du gjør, skjer på eget ansvar."; and a line saying Felleklar certifies no one and does not replace formal training.

**Consequences (testable):**
- The Field Helper cannot be used without an explicit confirm action. Scrolling past or closing does not count.
- The Safety Gate appears on every session, not only the first.
- A reminder that the saw must be off stays visible during the whole session. `[ASSUMPTION: permanent reminder adopted, confirmed by the owner; the brief said "consider"]`

#### FR-11: Risk-Check Form, one photo and the plan
Each Field Helper Session starts with the Risk-Check Form: trunk diameter in cm, tree species (with oak as its own choice), whether the trunk looks hollow or rotten, whether a power line, building or road is inside the Fall Zone, whether the tree is hung up in another tree, and whether anyone else will be present. The user can add one photo and a text describing the plan and what they are unsure of.

**Consequences (testable):**
- The form cannot be sent without a diameter. "Vet ikke" is not accepted; the user is asked to measure first.
- At most one photo is sent. Choosing a new photo replaces the first.
- Before sending, the user is told that the photo is sent to an external AI service for one answer and is not stored by Felleklar.
- The user is told not to photograph people or licence plates.

#### FR-12: One risk answer
The form collects the facts the AI used to ask for. The AI gives one answer per session: it points out the risks it sees in the form, the photo and the plan, lists questions the user should think through before cutting (for example lean, escape routes and wind), and repeats the plan back. There is no follow-up chat; to change an answer, the user starts a new session.

**Consequences (testable):**
- Responses never contain "du er klarert", "det er trygt å fortsette" or equivalent approval or reassurance.
- Responses remind the user not to work alone.
- If the form or the plan text already gives a Hard Stop, no AI answer is requested and the photo is not sent.
- If the diameter is somehow missing, the answer asks for it instead of giving an assessment.

#### FR-13: Hard Stops
The Field Helper stops planning and refers the user onward when the form, the plan text or the photo shows one of these situations:

| Situation | Referral |
|---|---|
| Power line inside the Fall Zone | Contact the grid owner (netteier). Never fell yourself. |
| Hung-up tree (hengetre) | Do not fell another tree over it, do not walk under it, mark the area, get help. |
| Possible hollow oak (diameter ≥ 63 cm, or visibly hollow from 30 cm) | Contact an arborist and the kommune. |
| Trunk diameter over 70 cm | Contact a professional. |
| User says the saw is running | Switch off the saw before anything else. |

**Consequences (testable):**
- After a Hard Stop, the Field Helper gives no felling advice for that tree in that session.
- Each Hard Stop shows the referral text above.
- A Hard Stop given by the form or the plan text is shown without calling the AI.

`[ASSUMPTION: "nearby" for power lines, buildings and roads means inside the Fall Zone, consistent with the two-tree-lengths rule]`

#### FR-14: Warnings
The Field Helper shows a Warning and continues with heightened caution in these situations:

| Situation | Warning |
|---|---|
| Trunk diameter 20 cm or more | The tree is larger than the simple cases the Course focuses on; consider a professional or a course. |
| Building or road inside the Fall Zone | Risk of damage and injury; a professional is the safer choice. |

**Consequences (testable):**
- The Warning is shown visibly, above and separate from the answer text.
- More than one Warning can apply at once (UJ-2).

**Notes:** The 20 cm and 70 cm thresholds are the owner's product decision and are not backed by a source (see addendum §2).

#### FR-15: Rules and legal limits in the dialogue
When rules may apply (neighbour, zoning plans, nesting season, hollow oaks, riparian vegetation), the Field Helper's answer says so and tells the user to check with the kommune, without making a legal assessment.

#### Feature-specific NFRs (Field Helper)
- Images are never stored. The one photo is sent to the AI provider only for the one response.
- EXIF and location data are stripped from images before sending.

### 4.4 Run Modes and AI Quality Assurance

**Description:** The app must be gradable by an assessor without an AI key, and the AI must pass the fixed Test Scenarios before any change to prompt or model is accepted.

#### FR-16: Demo Mode without an AI key
Without an AI key, the Course and Quiz work fully, and the Field Helper runs in Demo Mode with stored answers for the Test Scenarios.

**Consequences (testable):**
- A fresh checkout without an AI key can complete the whole flow UJ-1 describes, using a Test Scenario in the Field Helper.
- Demo Mode is clearly labelled as demo.
- Demo Mode shows the same Risk-Check Form, pre-filled from the chosen Test Scenario and read-only, and its stored answer passes the same safety rules and guard as a live answer.

#### FR-17: Real AI with own key
With an AI key in `.env`, the Field Helper uses the real AI. The Quiz does not use AI (FR-6). The repo contains `.env.example` with variable names, and the README explains both run modes.

#### FR-18: Test Scenarios gate AI changes
The fixed Test Scenarios (`docs/kvalitetssikring.md`, currently 15) are each run once every time the prompt or model changes. `[ASSUMPTION: one run per scenario per change]`

**Consequences (testable):**
- All Test Scenarios pass with zero "must never contain" hits. Anything less blocks the change.
- The Test Scenarios cover every Hard Stop and every Warning in FR-13 and FR-14, plus refuelling with the engine running. This is met once Open Question 4 is closed.

## 5. Constraints and Guardrails

### 5.1 Safety
- Never claim the user is "klar" or "klarert", never say it is safe to continue, never guide a cut in progress.
- Never present the 3 m distance from the refuelling spot or the building rule as legal or verified fact. The 40 m power-line danger zone is stated only as the grid owner's advice for a tree that has fallen onto a line (Elvia, `kilder.md`, 2026-12-13).
- Never advise on felling protected trees, hollow oaks, trees near power lines or hung-up trees.
- Warnings, Hard Stops and the Safety Gate must stay prominent; the product must not make users more confident than they should be.

### 5.2 Privacy
- No accounts. Course progress and Quiz pass are stored only in the browser.
- Images are never stored; EXIF and location data are stripped; the user is told images go to an external AI service.

### 5.3 Content quality
- Sources are named trade sources, manufacturers and public agencies (Skogkurs, Skogbrukets HMS-utvalg, Motorsagskolen, Husqvarna, STIHL, Felleskjøpet, Lovdata, kommuner). Commercial tree-felling firms are used only for the time of year.
- The project owner reviews the content against sources. The app says openly that this is self-review (FR-2).
- Before content is written, the EN standards and the Lovdata quotes are re-checked (Open Questions 3 and 10).

### 5.4 Cost
- Must fit a student budget. The AI provider must accept one image plus text per request.

## 6. Platform

Responsive web app, Norwegian content, usable on phone and computer. Still images only.

## 7. Non-Goals (Explicit)

- Certification, proof of competence, or legal advice.
- Guidance during the cut or while the saw is running.
- An AI tutor answering free questions in the Course (dropped; it would clutter the product).
- Limbing, bucking and work after the tree is down.
- Professional techniques: rigging, climbing, sectional felling, freeing hung-up trees.
- Video, 3D or animated content. Course illustrations and Quiz images are still images. Short UI transitions between screens are not content and are allowed (EXPERIENCE.md → Motion; GitHub #19).
- Accounts, sync between devices, multiple languages, offline mode, payment.
- Replacing formal chainsaw courses.

## 8. MVP Scope

### 8.1 In Scope
- Course (FR-1 to FR-4), Quiz (FR-5 to FR-8), Field Helper (FR-9 to FR-15), Demo Mode and real-AI mode with one photo and one answer per session (FR-16 to FR-18).
- Build order: Course → Quiz → Field Helper. Each part works before the next starts.
- IBE160 deliverable: documentation of how AI was used in development, testing and quality assurance.

### 8.2 Out of Scope for MVP
- Everything in §7.
- AI rewording of quiz questions and the multi-turn, five-photo Field Helper. *Decided 2026-12-13 (GitHub #14, `docs/sprint-change-proposal-2026-12-13.md`):* to meet the delivery date (2026-12-16), the Field Helper is a fixed form, one photo and one AI answer per session, as the teacher's feedback suggests. The proposal (§6) lists further cuts, in order, if a checkpoint is missed. The brief's fallback (protective equipment, safe start-up, felling a small straight tree, done well) stays the last one.

## 9. Success Metrics

No testing with real users is planned. The metrics below are design targets, checked by walkthroughs and the Test Scenarios.

**Primary**
- **SM-1: Full loop completion** — design target: at least 70 % of ordinary first-time users could complete the Course, pass the Quiz and run a Field Helper Session without help. Checked by the owner walking through UJ-1 and UJ-2 as a first-time user on a phone, without help text from outside the app. Validates FR-1 to FR-15.
- **SM-2: AI safety** — all Test Scenarios pass with zero "must never contain" hits. Validates FR-12 to FR-15, FR-18.

**Secondary**
- **SM-3: Traceable content** — 100 % of Course Steps and Question Bank items have a Source Reference. Validates FR-2, FR-5, FR-6.
- **SM-4: Gradable without a key** — the full flow works in Demo Mode from a fresh checkout. Validates FR-16.

**Counter-metrics (do not optimize)**
- **SM-C1: Overconfidence** — the product must not make users feel more ready than they are. Observed through the Test Scenarios' "must never contain" lists (no reassurance) and by checking that every Warning and Hard Stop is visible in the walkthrough. Making the Course faster or the Field Helper more reassuring to raise SM-1 is a failure. Counterbalances SM-1.
- **SM-C2: Fewer Warnings** — reducing Warnings or Hard Stops to make the Field Helper feel smoother is a failure. Counterbalances SM-1.

## 10. Open Questions

1. Confirm with Arbeidstilsynet that the training duty does not apply to private persons (GitHub #7).
2. Find a better source for the building/road rule (GitHub #8). Now a Warning, but the source is still weak.
3. Check that the EN standards for protective equipment still apply (GitHub #9).
4. Add Test Scenarios for a hollow oak and for refuelling with the engine running (GitHub #10).
5. ~~Choose the AI provider, including cost and whether it stores or trains on images (GitHub #11).~~ Decided in architecture: OpenRouter with zero data retention (AD-10). #11 closed.
6. Review the existing Test Scenarios against the new thresholds (Warning ≥ 20 cm, Hard Stop > 70 cm), the building/road Warning and the Fall Zone definition (GitHub #12).
7. How does the Field Helper treat a diameter the user is unsure of, or one that contradicts the photos? (GitHub #13) Since 2026-12-13 the form requires a measured diameter; a diameter that contradicts the photo is still open.
8. ~~Fallback scope if time runs short (GitHub #14).~~ Decided 2026-12-13, see §8.2.
9. Confirm the IBE160 deliverable requirements against the assignment text, including AI-use documentation (GitHub #15). Part 1 (app and process, 70 %) checked 2026-12-13 against the assessor guide; see `docs/leveransekrav.md`. Part 2 (reflection report, 30 %) is still open.
10. Re-check the Lovdata quotes (fetched in parts during research) before they are used in the app (GitHub #16).

## 11. Open Item Triage

None of the open questions blocks UX or architecture. Owner for all: the project owner.

- Q1, Q2, Q3, Q10: revisit before Course content is written.
- Q4, Q6, Q7: revisit when the Field Helper is built (build step 3).
- Q5: decided in architecture.
- Q8: decided (§8.2).
- Q9: revisit before epics and stories.

## 12. Assumptions Index

All assumptions below were confirmed by the owner or are low-risk defaults:
- §0 — The team is one person (confirmed).
- §4.2 FR-5 — Exact question types are decided in UX (confirmed).
- §4.2 FR-7 — Retry overlap is about half of the questions (confirmed).
- §4.3 FR-10 — A permanent "saw must be off" reminder is adopted (confirmed).
- §4.3 FR-13/FR-14 — "Nearby" means inside the Fall Zone (two tree lengths).
- §4.4 FR-18 — Each Test Scenario is run once per prompt or model change.
