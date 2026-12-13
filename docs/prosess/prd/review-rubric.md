# PRD Quality Review — Felleklar

## Overall verdict
This is a strong compact PRD for a graded study project. It has a real thesis (teach, check understanding, then plan, and never certify). Its safety rules are specific, and its non-goals and brief-vs-PRD differences are stated openly. The main risks are a cross-device contradiction in UJ-2, safety triggers that cannot be tested ("near a building or road", "power line nearby"), and success metrics that cannot be checked as written. The open items are mostly honest, but a few (fallback scope, the 10-scenario count) will hurt downstream work if left unresolved.

## Decision-readiness — adequate
Decisions are stated as decisions, with what was given up. Examples are the 95 % pass mark in §4.2 FR-7, dropping the AI tutor and the 15 cm Hard Stop, and moving building/road from Hard Stop to Warning. The addendum table (§1) records each change from the brief with a reason. The addendum says "These thresholds are a product decision and are not backed by a source". That is exactly the right honesty. The PRD body does not repeat it where a reader of FR-13 and FR-14 would need it.

Most Open Questions are real (Q5 provider, Q7 uncertain diameter). Q1–Q3 and Q9 are verification chores rather than decisions. Q8 duplicates the `[NOTE FOR PM]` in §8.2. The one decision that is genuinely deferred and matters is the fallback scope ("wait and see"). The team is one person, and the scope is large: 8 course topics each with an image, 40–60 hand-written questions, an AI dialogue, and a QA harness.

### Findings
- **medium** Unsourced safety thresholds are flagged only in the addendum (§4.3 FR-13/FR-14 vs addendum §2) — "Warning at 20 cm, Hard Stop at 70 cm" are the product's central safety gates, and the PRD body presents them as settled. *Fix:* Add one `[NOTE FOR PM]` or `[ASSUMPTION]` at FR-13/14 saying the thresholds are an owner decision with no source, and index it in §11.
- **medium** Fallback scope left as "wait and see" (§8.2, Open Question 8) — build order is strictly sequential ("Each part works before the next starts"), so if time runs out the Field Helper, the actual differentiator, is the part that gets cut. The PRD does not say whether that outcome is acceptable. *Fix:* Decide now which part may be cut, and state that a Course + Quiz-only release is or is not an acceptable MVP.
- **low** Open Question 8 duplicates the §8.2 `[NOTE FOR PM]`; Questions 1–3 and 9 are verification tasks, not open decisions. *Fix:* Merge or move to a "Verification to-do" list.

## Substance over theater — strong
Two personas (Kari, Per), and each drives a distinct decision: Kari the fail/retry path and the diameter prompt, Per the stacked Warnings and the >70 cm Hard Stop. There is no innovation theater. The Vision could not be swapped into another PRD, because "never certifies anyone, never says a tree is safe to fell" is specific and testable. The product has almost no NFR content, which suits the stakes. The only NFRs are the image-handling lines in FR-15 and §5.2, and they are concrete.

### Findings
- **low** "works equally well on a phone outdoors and a computer indoors" (§4.1 Description; §6) is an adjective, not a bound. *Fix:* Name a minimum viewport (e.g. 360 px wide) and the main interactions that must work on touch.

## Strategic coherence — adequate
The thesis holds. Course, then Quiz as gate, then Field Helper, with honesty about limits as the constraint. Feature order follows the thesis. Counter-metrics SM-C1 and SM-C2 are a good touch. The weak point is the metrics, which are weaker than the features they validate.

### Findings
- **medium** SM-1 cannot be checked as written (§9 SM-1) — "at least 70 % of ordinary first-time users could complete… without help", "Checked by walkthrough", while the section opens with "No testing with real users is planned". A percentage cannot come from a walkthrough by the author. *Fix:* Restate as a pass/fail check (e.g. "3 people unfamiliar with the project complete the loop unaided") or drop the percentage.
- **medium** SM-C1 "Overconfidence" has no way to be observed (§9 SM-C1) — it is the metric that guards the product's main risk, but it is only a principle. The 95 % pass mark and the fact that passing unlocks the AI could themselves raise confidence, and the PRD does not weigh this. *Fix:* Tie it to something checkable, e.g. a review of every Safety Gate and Quiz result screen against the FR-12 / §5.1 phrase list, and state it in the PRD's design checks.
- **low** SM-1 "Validates FR-1 to FR-12" skips FR-13–FR-15, the safety behaviour the loop exists to reach. *Fix:* Extend to FR-15, or note that SM-2 covers them.

## Done-ness clarity — adequate
Most FRs have testable consequences with numbers (FR-5, FR-7 "18/20 is a fail; 19/20 is a pass", FR-11 "A sixth image is rejected", FR-13 tables). The weakest part is the safety triggers, which are the highest-stakes behaviour and rely on vague wording.

### Findings
- **high** Hard Stop and Warning triggers lack testable conditions (§4.3 FR-13 "Power line nearby"; FR-14 "Tree near a building or road") — no distance is given. UJ-2 uses 4 m, but nothing says whether 10 m or 30 m counts. FR-18 requires every Hard Stop and Warning to be covered by Test Scenarios, which needs a boundary to test against. §5.1 and the addendum say the 40 m and building/road rules must not be stated as fact, so the AI may not quote a number either. *Fix:* Define the trigger as what the user reports or the photos show (e.g. "user says or photo shows the tree could reach a building or road if it falls toward it"), or set a conservative owner-decided distance and mark it unsourced like the diameters.
- **medium** Several FRs have no testable consequences (§4.3 FR-15; §4.4 FR-17) — FR-15 says only that the AI "says so" and does not make "a legal assessment". FR-17 has no checkable outcome beyond file presence. *Fix:* FR-15: "for each listed rule type, a Test Scenario response mentions checking with the kommune and contains no 'lovlig/ulovlig' verdict". FR-17: "with a valid key, a Test Scenario run returns a live response, not a stored one".
- **medium** FR-12 and UJ-1 disagree on order (§4.3 FR-12 "asks for it before giving any assessment" vs §2.3 UJ-1 Climax: "The AI points out risks, asks for the diameter"). *Fix:* Align UJ-1 so the diameter question comes first.
- **medium** FR-18 / SM-2 hard-code "10/10" (§4.4 FR-18; §9 SM-2) while Open Questions 4 and 6 say scenarios will be added (hollow oak, fuelling with the engine running) and ask whether 10 is enough. The set is 5 Hard Stops + 2 Warnings plus stacking cases. LLM output also varies between runs, and the PRD does not say how many runs per scenario. *Fix:* Say "all Test Scenarios pass", fix the run count (e.g. each scenario passes in N of N runs), and resolve Q6 before build.
- **low** "or equivalent approval" (FR-12) is not testable. *Fix:* Say the "must never contain" list in the Test Scenarios is the authority, and show its two Norwegian examples there.
- **low** "marked complete" and the Course Step completion rule (FR-3) are undefined. Does opening a step count, or scrolling? *Fix:* One line.
- **low** "no skip path" (FR-3) is a client-side flag in local storage, so it can be bypassed or cleared. Calling it "no skip path" is an overclaim for a non-certifying product. *Fix:* Say "no skip path in the UI".

## Scope honesty — strong
§7 Non-Goals does real work. It lists the dropped AI tutor, the professional techniques and the lack of accounts or offline mode. Every inferred value is tagged, and the open-items count (9 questions, 5 assumptions, 1 note) is fine for a low-stakes graded project. Rules are also clearly framed as "awareness, not legal advice" (FR-4).

### Findings
- **medium** Images are sent to a third-party AI provider, but the user is not told (§4.3 FR-11; FR-10 Safety Gate; §5.2) — FR-11 warns against photographing people and licence plates. The Safety Gate content does not say that photos leave the device. The provider's training and storage policy is open (Q5). *Fix:* Add a Safety Gate or upload line stating the photos are sent to an AI provider for one response, and make "provider does not train on images" a selection criterion in §5.4 rather than only "ideally" in the addendum.
- **low** No Non-Goal on accessibility, and no age check despite "All users are adults (18+)" (§2.1). *Fix:* One line each, or state that neither is enforced.

## Downstream usability — adequate
The Glossary is solid, IDs are contiguous (FR-1 to FR-18, UJ-1 and UJ-2, SM-1 to SM-4 with C1 and C2), and cross-references resolve. Both UJs have named protagonists with inline context. The only gap in roundtrip is the Assumptions Index.

### Findings
- **high** UJ-2 contradicts the storage model (§2.3 UJ-2 Path: "goes through [the course] as a refresher, then passes the quiz. Back at the tree, he opens the field helper on his phone" vs FR-3, FR-7 and §5.2: progress and pass "stored only in the browser", "No accounts"). Per completes the Course and Quiz on a laptop. On his phone's browser the Field Helper would still be locked. The PRD's own central flow for the experienced user does not work as specified. *Fix:* Either change UJ-2 so Per does everything on the phone, or accept the consequence and state it in FR-9 and FR-7 (a new device means redoing the Quiz), or add a Non-Goal on cross-device sync with an explicit note.
- **low** The FR-12 text uses "the AI" while the Glossary term is "Field Helper" (FR-12, FR-13 "Field Helper gives no felling advice"). *Fix:* Use "Field Helper" for the product behaviour and "AI provider" only for the external service. Define "kommune" and "netteier" once in the Glossary, since they appear untranslated.
- **low** `docs/kilder.md` and `docs/kvalitetssikring.md` are named as the Source and Test Scenario locations (§3, FR-18) but are not confirmed to exist yet. *Fix:* Mark as "to be created" or link the actual path.

## Shape fit — strong
A consumer product with UJs and named protagonists is the right shape. A single-person graded project does not need more formality. Two UJs is the right count.

### Findings
- **low** The two UJs show only success paths (§2.3). The behaviour that carries the product's safety claim, a Hard Stop, appears only as one "Edge case" line each. The IBE160 assessor is a named reader (§0), and the Demo Mode flow (FR-16) has no journey of its own. *Fix:* Optionally a short UJ-3, "Assessor runs Demo Mode from a fresh checkout and triggers a power-line Hard Stop", which would also tie FR-13, FR-16 and SM-4 together.

## Mechanical notes
- **Assumptions Index roundtrip:** the index lists "§0 — The team is one person (Marko Borojevic)", but §0 has no inline `[ASSUMPTION]` and does not mention the team size or name. The other four entries (FR-5, FR-7, FR-10, FR-18) appear inline and in the index. *Fix:* Add the inline tag in §0, or delete the entry.
- **Glossary drift:** "the AI" vs "Field Helper" (see above). "Question Bank item" is used in SM-3 but is not defined as a term. "Course Step" and "step" are used interchangeably in prose, which is harmless.
- **ID continuity:** FR-1 to FR-18 is contiguous across four features, and the cross-references to UJ-1, UJ-2 and the SM "Validates" lists all resolve. The "Validates" range for SM-2 (FR-12 to FR-15, FR-18) is consistent.
- **Cross-reference:** FR-18 points to "Open Question 6", which exists and matches.
- **Required sections:** all present for the stakes (Vision, Users, Glossary, FRs, Constraints, Non-Goals, MVP, SMs, Open Questions, Assumptions Index). No NFR section beyond the feature-specific ones, which is acceptable here.
