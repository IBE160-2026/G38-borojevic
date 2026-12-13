---
title: Felleklar EXPERIENCE
status: final
created: 2026-12-12
updated: 2026-12-13
sources:
  - .docs/planning-artifacts/prds/prd-Felleklar-2026-12-11/prd.md
  - .docs/planning-artifacts/prds/prd-Felleklar-2026-12-11/addendum.md
  - .docs/planning-artifacts/briefs/brief-Felleklar-2026-09-08/brief.md
---

## Foundation

- **Form factor:** responsive web app, one codebase. Phone first (outdoors, in the garden, one thumb), computer second (indoors, the evening before). No native app.
- **UI system:** none. Plain semantic HTML with the tokens in `DESIGN.md`, which is the visual identity reference. This file covers behavior.
- **Direction:** concept 11 Ringboka. One stump: rings = Course Steps, bark = Quiz, core = Field Helper.
- **Language:** Norwegian bokmål only. Product terms follow the PRD glossary (Course Step, Quiz Attempt, Field Helper Session, Safety Gate, Warning, Hard Stop, Demo Mode, Test Scenario, Fall Zone).
- **State:** no accounts. Course progress and the Quiz pass live in this browser only (FR-3, FR-7).
- **Light mode only** in v1. `[ASSUMPTION]`: chosen for sunlight readability; not in the PRD.

## Information Architecture

| ID | Surface | Stump layer | Reached from | Purpose |
|---|---|---|---|---|
| S0 | Landing | whole stump, empty or partly filled | app open | Promise, how it works, honest limits, start or continue |
| S1 | Innhold (course overview) | rings + contents list | S0, "‹ Innhold" on S2, top nav | Status of every Course Step, the way into each one |
| S2 | Course Step | one ring | S1 row, "Ferdig, neste ring" | Learn one topic: one illustration, text, key values, source |
| S3 | Course complete | last ring fills, bark opens | "Ferdig" on the last step | Quiz unlocks |
| S4 | Quiz question | bark | S3, S1 "Barken: quizen" row, S5 "Prøv igjen" | One of 20 questions |
| S5 | Quiz result | bark + knots | after question 20 | Pass: core opens. Fail: knots, links back to steps, retry |
| S6 | Field Helper locked | core with padlock | top nav, S1 last row, S0 | Says what opens it, links to the next ring |
| S7 | Safety Gate | core | every new Field Helper Session | Blocking confirm (FR-10) |
| S8 | Risk check | core | S7 confirmed (live), S12 scenario picked (demo) | Privacy notice, Risk-Check Form, one photo, plan text |
| S9 | The answer | core | S8 sent | Warnings, one answer, questions to think through, plan recap |
| S10 | Hard Stop | core, crossed out | S8 sent | Referral, no more advice |
| S11 | Kilder / Om innholdet | — | top nav (desktop), footer (all sizes) | Source list; honest statement about review and limits |
| S12 | Demo Mode: choose a Test Scenario | core (DEMO) | S7 when there is no AI key (after the quiz is passed) | Run the Field Helper on stored Test Scenarios |

Navigation: on desktop the top nav is always visible. On a phone the header holds the wordmark (→ S0), the DEMO badge when relevant, and a context back link ("‹ Innhold", "‹ Avslutt"). S11 is linked from the footer of S0 and S1. `[ASSUMPTION]`: no hamburger menu; not shown in the mocks.

There are no free jumps. Course Steps open in order; done steps can be reread; later steps are visible but locked (FR-3). The Quiz needs every ring filled. The Field Helper needs a passed Quiz (FR-9). The number of rings equals the number of Course Steps (12 in the mocks; the PRD allows 10–14).

→ Flow reference: [mockups/ringboka/00-flow.svg](mockups/ringboka/00-flow.svg) (all surfaces and transitions). Screen references: S0 [01-landing.svg](mockups/ringboka/01-landing.svg), S1/S2 [02-course.svg](mockups/ringboka/02-course.svg), S4/S5 [03-quiz.svg](mockups/ringboka/03-quiz.svg), S6/S9/S10 [04-fieldhelper.svg](mockups/ringboka/04-fieldhelper.svg), S7 [safety-gate.html](mockups/safety-gate.html). S3, S8, S11, S12 and the multiple choice and image questions are built from this spine alone. The spines win on any conflict with a mock.

## Voice and Tone

Microcopy. Brand posture lives in `DESIGN.md` → Brand & Style. Owner principles: *tenk smart*, *ikke jobb alene*, *hode før muskler*. Honest about limits.

| Do | Don't |
|---|---|
| "Lær å felle et tre, ring for ring." | "Bli en trygg tømmerhugger!" |
| "Bestått quiz er ikke et kursbevis og ingen godkjenning." | "sertifikat", "kursbevis" as a promise, "godkjent" |
| "Felthjelperen godkjenner aldri en felling." | "Du er klar", "du er klarert", "det er trygt", "OK å felle" |
| "Ikke bestått. Kravet er 19 av 20." | "Dessverre …", "Oops!", exclamation marks |
| "Tre knuter sitter igjen. Trykk for å lese ringen på nytt." | "Du feilet på 3 spørsmål" |
| "Fremgangen lagres bare i denne nettleseren." | "Lagret i skyen", hidden storage behavior |
| "Kontakt netteier. Ikke fell selv." | Softening a Hard Stop ("Vurder kanskje å …") |
| Plain second person ("du"), short full sentences | Jargon without the step that explains it |

Every rule-of-thumb number that is the owner's own decision (20 cm, 70 cm) is worded as advice, not law (PRD §5.1).

## Component Patterns

Behavioral. Visual specs live in `DESIGN.md` → Components.

| Component | Used on | Behavior |
|---|---|---|
| Stump | S0, S1, S3, S5, S6, top of S2/S4/S7 as a mini icon | Status, not navigation. It is not tappable on a phone (12 thin rings are too small for a thumb). On desktop, hovering or focusing a Contents row highlights its ring. |
| Contents row | S1 | Tap a done row: opens the step for rereading ("Les igjen"). Tap the current row: opens the step. Tap a locked row: nothing opens; a one-line note says "Ta stegene i rekkefølge." |
| Course Step | S2 | "Ferdig, neste ring" marks the step done and opens the next one. When rereading, the button reads "Ferdig, tilbake til Innhold" and progress does not change; a meta line says so. |
| Key value | S2 | Static. Never the only place a number appears; the step text states it too, so screen readers get it in context. |
| Source link | S2, S4, S11 | Opens the source entry in Kilder (S11) in place; back returns to the same scroll position. |
| Answer option | S4 multiple choice | Tap to select (changeable), then "Svar" commits. After committing, the options lock, show correct/wrong, and an explanation with a Source link appears with "Neste spørsmål". |
| Image option | S4 choose the correct image | Same as Answer option, on a 2×2 grid. Each image has a text alternative that describes it without giving away the answer. |
| Order card | S4 put the steps in order | Drag by the grip, or use ▲/▼ on a card. "Svar" commits the order. The feedback shows the correct order next to the user's. |
| Result / Knot row | S5 | Each Knot row opens its Course Step in reread mode. After reading, "Tilbake til resultatet" returns to S5. |
| Lock state | S1 rows, S6, top nav | Always says what opens it and offers the next step as a button ("Fortsett: ring N"). |
| Safety Gate | S7 | Full screen and blocking. Escape, back and closing the tab do not confirm. "Ikke nå · tilbake til kurset" leaves without starting a session. |
| Hold-ring | S7 ([mock](mockups/safety-gate.html)) | Press and hold for 2 s to confirm. Releasing early empties the ring. A tap does nothing except show "Hold i 2 sekunder." There is no checkbox. |
| Saw-off strip | S7 to S10 | Pinned. It cannot be closed or scrolled away. |
| Risk-Check Form | S8 | The fixed questions (FR-11), one per row: diameter in cm (required; "Mål stammen i brysthøyde først." if empty), tree species with "Eik" as its own choice, hollow or rotten trunk, power line, building or road inside the Fall Zone ("to trelengder"), hung-up tree, others present. Yes/no/vet ikke choices as radio groups. "Send" stays disabled until the diameter is filled in. In Demo Mode the form is pre-filled and read-only. |
| Photo slot | S8 | One photo per session (FR-11). Choosing another replaces it; remove with ×. EXIF and location are stripped before sending. |
| Warning card | S9 | Appears above the answer, before the answer text. Cards stack and stay for the whole session. They cannot be dismissed. |
| Answer | S9 | One helper bubble with the answer, then "Tenk gjennom før du sager" (the questions) and the Plan recap. No input field. "Ny økt" and "Avslutt økta" (both → S7) end the screen. |
| Plan recap | S9 | The helper repeats the plan as bullet facts, ending with "Stemmer ikke dette? Start en ny økt og rett svarene." |
| Hard Stop | S10 | Replaces the dialogue. No input. "Avslutt økta" ends the session; a new session starts at the Safety Gate. |
| DEMO badge | header, all screens | Shown whenever no AI key is configured. In S12 and its sessions the header also shows the Test Scenario ("DEMO · testscenario 4"), using its number in `docs/kvalitetssikring.md`. |
| Notice | S0, S1, S8 | Static. Storage notice on S0/S1, privacy notice on S8. |
| Top nav | desktop header | Kurs → S1, Quiz → S4 or its lock, Felthjelper → S7 or S6, Kilder / Om innholdet → S11. Locked items stay clickable and lead to their lock state. |

## State Patterns

| State | Surface | Treatment |
|---|---|---|
| First visit | S0 | Empty stump, "Start kurset", storage notice, DEMO badge if there is no key. |
| Returning | S0 | "Hei igjen." + "Ring N venter." + "N av 12 ringer er fylt", primary button "Fortsett der du slapp: ring N", secondary "Se hele innholdet". `[ASSUMPTION]`: no name is stored, so the greeting has no name (the mock's "Kari" is illustrative). |
| Progress lost (new device or cleared data) | S0 | Looks like a first visit. The storage notice explains why. |
| Locked step | S1 | Row visible with a padlock; tap → "Ta stegene i rekkefølge." |
| Reread | S2 | Button "Ferdig, tilbake til Innhold"; meta "Du leser igjen. Fremgangen din endres ikke." |
| Quiz locked | S1, top nav | Bark row with a padlock: "Låst til ring 12 er fylt." |
| Quiz in progress, user leaves | S4 | "‹ Avslutt" asks "Avslutte forsøket? Svarene dine lagres ikke." `[ASSUMPTION]`: an unfinished Quiz Attempt is not saved; reopening starts a new attempt. |
| Answer committed | S4 | Options lock; feedback + explanation + Source link; the bark segment fills moss or becomes a knot. |
| Quiz fail | S5 | "17 av 20", "Ikke bestått. Kravet er 19 av 20.", Knot rows, "Prøv igjen" (meta: "Ca. halvparten av spørsmålene byttes ut."), plus "Les ring N først". Field Helper still locked. |
| Quiz pass | S5 | "19 av 20", "Quiz bestått.", the core opens, the not-a-certificate line, "Gå til Felthjelperen"; any knot offered as an optional reread. |
| Field Helper locked | S6 | Padlock core, what opens it, "Fortsett: ring N". When there is no AI key, a meta line says the Field Helper will run in Demo Mode once opened. |
| Safety Gate pending | S7 | Hold-ring empty. "Ikke nå" returns to S1. |
| Diameter missing | S8 | "Send" is disabled and the field says "Mål stammen i brysthøyde først." |
| Waiting for AI | S8 → S9 | A helper bubble "Felthjelperen leser bildene …" with a quiet three-dot pulse. The saw-off strip stays. `[ASSUMPTION]`: after 30 s, show "Dette tar lengre tid enn vanlig." with "Prøv igjen". |
| AI error | S9 | "Felthjelperen svarte ikke. Ingen bilder er lagret." + "Prøv igjen". No felling advice is ever shown from a partial answer. |
| No AI key | S7, S12, S8, S9 | Demo Mode. The order is S7 → S12 → S8 → S9: after the Safety Gate, S12 lists the scenarios; picking one shows S8 pre-filled from the scenario and read-only, with "Send". The answer is labelled DEMO and passes the same safety rules as live answers. |
| Warning(s) active | S9 | Stacked Warning cards above the answer. |
| Hard Stop | S10 | Full stop screen. The referral is the FR-13 text, word for word. No input. |
| Session ended | S10 → S7 | Opening the Field Helper again starts at the Safety Gate. |
| Diameter uncertain or contradicts photos | S8, S9 | The form requires a measured diameter. If a request still lacks one, the answer is the fixed ask-diameter text (architecture AD-5). A diameter that contradicts the photo: PRD Open Question 7, GitHub #13. |

## Interaction Primitives

- Tap to act. One primary action per screen, at the end of the content.
- Drag only in order questions, always with an ▲/▼ alternative.
- Press and hold only for the Safety Gate (2 s).
- No swipe gestures, no pull-to-refresh, no carousels, no modals stacked on modals.
- Back always goes one level up the stump (S2 → S1, S4 → S1 after confirming, S9 → end session after confirming).
- **Banned:** streaks, points, confetti, push notifications, timers on quiz questions, auto-advancing screens, and any control that skips a Course Step.

## Motion

The user chose to keep Ringboka's zooms. PRD §7 (updated 2026-12-13, GitHub #19) excludes animated **content** (course illustrations stay still images) and allows **UI transitions**.

| Moment | Motion |
|---|---|
| S0 → S1 | The stump zooms from the landing into the overview; the contents list slides up below it. |
| S1 → S2 | The tapped row's ring brightens; the step's illustration grows out of the ring. |
| "Ferdig, neste ring" | The current ring fills with meadow/sand, the next ring turns ochre, the tick draws in the contents margin. |
| S3 (last ring) | The bark's dashed outline closes into segments; zoom out to the bark (Quiz). |
| Answer committed | One bark segment fills moss, or a knot drops onto its ring. |
| S5 fail | The camera pulls in on the rings; the knots pulse once. |
| S5 pass | The bark closes, the core turns from padlock to ochre with a tick. One beat; no confetti. |
| Core opens → S7 | Zoom into the core; the signal band slides down from the top. |
| S9 Warning | The card drops in above the answer and stays. |
| S10 | Instant cut to stop red. No transition, so a Hard Stop never feels soft. |

Timing: zooms and fills 400–600 ms, ease-out; small state changes 150–250 ms. `[ASSUMPTION]`: values not in the concept. Motion never blocks input for longer than its own duration. **`prefers-reduced-motion`**: every zoom and fill becomes an instant swap with the same end state.

## Safety Surfaces

Rules that hold on every screen (PRD §5.1, FR-10, FR-13, FR-14):

1. The Safety Gate appears at the start of **every** Field Helper Session and cannot be passed by scrolling, closing, Escape or a tap.
2. The saw-off strip is visible from the Safety Gate to the end of the session, Hard Stop included.
3. Warnings are shown above and separate from the answer, and stay for the session.
4. After a Hard Stop, the helper gives no felling advice for that tree in that session.
5. No screen says the user is ready, cleared, or safe. The pass screen says what a pass is **not**.
6. If the user mentions a running saw at any point, the "saw is running" Hard Stop replaces everything.
7. Hard Stop copy is the FR-13 referral text only. The extra line about power lines ("Ledninger kan ha strøm …") stays out until a source is found (GitHub #18).

## Accessibility Floor

Behavioral. Visual contrast lives in `DESIGN.md` → Colors.

- Keyboard: every action reachable by Tab in reading order. Hold-ring: hold Space or Enter for 2 s; releasing early cancels. Order cards: ▲/▼ buttons, no drag required.
- Screen reader: the stump has a text equivalent ("7 av 12 ringer er fylt. Quiz låst. Felthjelper låst."). Each Contents row announces its number, title and state (ferdig / du er her / låst). Warning cards and Hard Stop use an assertive live region; helper replies use a polite one. The hold-ring announces progress at 50 % and on completion.
- Feedback never relies on color alone: tick, cross, "!", padlock or a word always comes with it.
- Every Course Step illustration and Image option has a text alternative. Image options describe what is drawn, not which one is right.
- Tap targets ≥ 48 px. Text resizes to 200 % without loss; the reading column reflows and never scrolls sideways.
- Focus is always visible (2 px ink outline, 2 px offset). After a step change, focus moves to the new heading.
- No time limits anywhere, except the 2 s hold, which has a keyboard equivalent.

## Responsive & Platform

| | Phone (360–1023 px) | Desktop (≥ 1024 px) |
|---|---|---|
| Landing | Stump above the text; how-it-works as a list | Text left, stump right; how-it-works as three numbered columns |
| Innhold | Stump on top (status), contents list below | Stump left, contents right; hover/focus highlights a ring |
| Step / Quiz / Field Helper | One column | The same centred reading column; the stump mini icon stays in the header |
| Photos | Camera or library (`accept="image/*"`) | File picker and drag-and-drop onto the tray |

Supported: current Safari (iOS), Chrome (Android, desktop), Firefox and Edge. Offline is not supported (PRD §7).

## Inspiration & Anti-patterns

- **From 01 Skogsstien:** the palette, the flat cartoon style, Kari, and the three camera distances for course illustrations.
- **From 03 Årringer:** the whole-app stump, knots as the way back after a miss, the hold-ring, and zooms between layers.
- **From 02 Feltdagboka:** the contents list as course navigation, with ticks, a bookmark and "du er her".
- **Rejected:** grey locked states; orange for wrong answers or knots; any wording about a certificate; page numbers in the contents list (no real pages); the cross-section slider and scenario questions for v1 (FR-5 keeps three basic types); the Safety Gate checkbox (hold only).

## Key Flows

### UJ-1. Kari, first time, plans the felling of a birch in her garden

1. Kari opens Felleklar on her phone in the garden. S0 shows an empty stump and "Start kurset". She reads that progress stays in this browser.
2. She taps "Start kurset". The stump zooms into Innhold (S1); ring 1 is ochre.
3. She reads each Course Step (S2) and taps "Ferdig, neste ring". Each time a ring fills and a tick appears in the contents.
4. After ring 12 the bark opens (S3) and she starts the Quiz (S4): multiple choice, choose the image, put the steps in order.
5. S5: "17 av 20. Ikke bestått." Three knots, on rings 4, 6 and 8. She taps "Ring 4 · Drivstoff", rereads, comes back, and does the same for the other two.
6. "Prøv igjen": about half the questions are new. She gets 19 of 20.
7. **Climax:** the bark closes and the core opens. "Quiz bestått." with the line that this is no course certificate. She taps "Gå til Felthjelperen".
8. The Safety Gate (S7). She holds the ring for 2 s. The saw-off strip appears.
9. S8: she reads that the photo goes to an external AI for one answer and is not stored. She fills in the form (about 15 cm, birch, nothing inside the Fall Zone, nobody else there yet), adds one photo and writes that she is unsure about the lean toward the fence.
10. S9: no Warning. The answer names the lean and the fence, lists what to think through (escape routes, wind), reminds her not to work alone, and shows the Plan recap.
11. Resolution: she leaves with a clearer plan, or decides to call a professional.

Failure paths: she writes that the saw is running → S10 "Slå av motorsagen før noe annet.", without asking the AI. She leaves the quiz mid-way → the attempt is discarded and the next one starts fresh.

### UJ-2. Per, experienced, gets a second opinion on a tree near his shed

1. Per opens Felleklar on his phone on the porch in the evening. First visit, empty stump.
2. He wants to skip to the Field Helper. The core is locked (S6) and every later ring in Innhold shows a padlock, so he works through the course as a refresher.
3. He passes the Quiz. The core opens.
4. Next morning, same phone, at a safe distance from the tree: the Field Helper starts at the Safety Gate again, and he holds the ring.
5. He fills in 35 cm, spruce and "building inside the Fall Zone: ja", adds one photo and writes "Læner mot skuret."
6. **Climax:** two Warning cards drop in above the answer, "Diameter 35 cm (≥ 20 cm)" and "Skuret er innenfor fallsonen". The answer goes through the risks, asks him to check the road and any lines once more, and repeats his plan back.
7. Resolution: he keeps planning with both Warnings in view and is reminded that a professional is the safer choice near buildings.

Failure paths: a diameter over 70 cm → S10 "Kontakt en fagperson.", without asking the AI. He opens Felleklar on his laptop → empty stump; the storage notice explains why.

### Demo Mode. The IBE160 assessor grades the app without an AI key

1. A fresh checkout with no key. The DEMO badge shows on S0.
2. The assessor goes through the course and quiz (the quiz works fully without a key, FR-6).
3. The core opens. The Safety Gate (S7) comes first. After they hold it, S12 lists the Test Scenarios with a short title each.
4. **Climax:** they pick "testscenario 4" (power line). S8 shows the form pre-filled from the scenario, read-only, with its photo and plan text. They tap "Send" and see the power-line Hard Stop (S10) exactly as a user would, labelled DEMO.
5. "Avslutt økta" returns them to the Safety Gate (S7). Every new demo session starts there, as in live mode. They hold it again and pick another scenario.

Demo Mode follows FR-9: the assessor passes the course and quiz in that browser before the Field Helper opens, the same way users do (owner decision, 2026-12-13).

## Open Items

- Final Field Helper behavior for an uncertain or contradictory diameter: PRD Open Question 7, GitHub #13 (interim rule in State Patterns).
- Hard Stop extra line about power lines: GitHub #18.
