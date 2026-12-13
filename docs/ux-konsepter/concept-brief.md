# Felleklar: shared brief for the 10 design concepts

Every concept agent reads this file in full. The product truth comes from the PRD (`.docs/planning-artifacts/prds/prd-Felleklar-2026-12-11/prd.md`). The PRD wins over anything here.

## 1. The product in one paragraph

Felleklar is a free Norwegian web app (responsive, phone outdoors and computer indoors, still images only, no accounts) that teaches a private person to fell a tree safely with a chainsaw. Three connected parts, in a fixed order:

1. **Kurs (Course):** about 10–14 ordered Course Steps. Each step has text, exactly ONE image or sketch, and at least one source reference ("Kilde: Arbeidstilsynet 2023"). Mandatory; no skipping, even for experienced users. Progress is stored in the browser only (another device starts from zero, and the start page says so).
2. **Quiz (final exam):** 20 questions, mixed types, pass at 19/20 (95 %). Unlimited retries; a retry swaps about half the questions. On a fail, the result screen lists the missed topics with links back to the Course Steps.
3. **Felthjelper (Field Helper):** locked until the quiz is passed. Every session starts with a blocking Safety Gate the user must actively confirm. The user uploads up to 5 photos and describes the plan; the AI asks clarifying questions (diameter first, distance to buildings/roads/power lines, anyone nearby), points out risks and repeats the plan back. It never approves a felling. Warnings (shown as separate visible cards, can stack) and Hard Stops (a stop screen with a referral and no more advice) are its key states. A permanent "Motorsagen skal være AV" reminder stays visible for the whole session.

Plus: **Demo Mode** (no AI key: Field Helper runs on 10 stored Test Scenarios, clearly labelled DEMO), **Kilder** (source list with publisher and year), **Om innholdet** (reviewed by the project owner against sources, not a certified instructor; points to formal training).

Tone principles from the owner: keep warnings visible; *tenk smart*; *ikke jobb alene* (be two); *hode før muskler* (method over force). Honest about limits. Never "sertifikat", never "du er klarert", never "det er trygt".

## 2. Full screen inventory (the information architecture)

Every concept must account for ALL of these in its overview flow, and render the starred ones in detail.

| ID | Screen | Key content and states |
|---|---|---|
| S0 ★ | **Landing / start page** (most important) | Promise, how it works (Kurs → Quiz → Felthjelper), honest limits, "Start kurset" / "Fortsett der du slapp" (returning), notice that progress lives in this browser, Demo-mode badge if no key |
| S1 | Course overview / map | All steps, done / current / not started, progress |
| S2 ★ | **Course Step (lecture)** | One illustration, short text, key values (e.g. notch 70–80°, hinge 10–15 %), source reference, "Ferdig, neste" |
| S3 | Course complete | Quiz unlocks |
| S4 ★ | **Quiz question** (several types) | Progress 7/20, question, answer, source link |
| S5 ★ | **Quiz result** | Pass 19/20 → Field Helper unlocks (celebration, but sober). Fail 17/20 → missed topics with links to Course Steps, "Prøv igjen" |
| S6 | Field Helper locked | Lock state with path back to course/quiz |
| S7 ★ | **Safety Gate** | "SLÅ AV MOTORSAGEN FØR DU BRUKER DETTE." / "Dette er ikke pålitelig støtte – jeg er en maskin. Alt du gjør, skjer på eget ansvar." / certifies no one, not a replacement for training. Active confirm (not scroll-past) |
| S8 | Photo + text input | Up to 5 photos (6th rejected), privacy notice: photos go to an external AI for one answer, not stored; no people or licence plates |
| S9 ★ | **Risk dialogue** | AI asks diameter first; Warning cards separate from chat (e.g. "Diameter 35 cm ≥ 20 cm", "Bygning innenfor fallsonen"); plan repeated back; "saw off" reminder pinned |
| S10 | Hard Stop | e.g. "Strømledning innenfor fallsonen → Kontakt netteier. Ikke fell selv." No further advice |
| S11 | Kilder / Om innholdet | Source list, honest statement |
| S12 | Demo Mode | Picking a Test Scenario; DEMO label |

## 3. Users and perspectives (must appear)

- **Kari, 40**, first-timer, borrowed saw, birch near the fence, on her phone in the garden. Fails the quiz 17/20, passes 19/20 on retry, uses the Field Helper (birch ~15 cm).
- **Per, 60**, experienced, spruce leaning toward his shed (35 cm, shed 4 m away), on his phone on the porch. Cannot skip the course. Gets two stacked Warnings.
- Secondary: **course participant** preparing for a formal course; **course instructor** who sends participants through it; **assessor** (IBE160 teacher) running Demo Mode without a key.

Show a real person in the concepts: at least one screen should feel like Kari's or Per's moment (their name in a scenario, their tree, their progress).

## 4. Question types to explore (FR-5, decided in UX)

The owner wants VARIETY. Each concept must show at least 3 different question types, picking from (or inventing beyond) this list:
- multiple choice (text)
- choose the correct image (2×2 illustrations: "Which hinge is correct?")
- put the steps in order (drag: retreat path, notch, back cut, wedge…)
- tap the hotspot on an illustration ("Tap the kickback zone on the bar")
- estimate on a slider ("How wide should the hinge be? % of diameter")
- true / false with "why" reveal
- spot the error in a scene ("What is wrong in this picture?")
- scenario judgement ("Kari sees a power line 15 m away, tree 12 m tall: what now?")
- draw/place: place the escape routes at 45° on a top-down diagram
All questions must work on a phone with a thumb.

## 5. The owner's aesthetic brief (verbatim intent)

- Minimalistic, **plain earthy colours with a delightful tone** (not dull: warm, friendly, a little joy).
- Try **simple cartoon-like illustrations**.
- **Different pictures for the lectures**: each Course Step has its own distinct illustration; show how the illustration system varies across steps.
- The **launch page is important**.
- Broad creativity across concepts, but **the dynamics of the application matter most**: how progression feels, how locks unlock, transitions between Course → Quiz → Field Helper, feedback, states, how the user moves.

Safety colours: warnings and hard stops must stay unmistakable within the earthy palette (e.g. a signal orange or a deep red that still belongs to the world). Text contrast ≥ 4.5:1. Readable in sunlight on a phone.

## 6. Deliverables per concept

Write into `.docs/planning-artifacts/ux-designs/ux-Felleklar-2026-12-12/.working/concepts/<NN-slug>/`:

1. `00-flow.svg` (about 1600×1000): **the dynamics map** for this concept: all screens S0–S12 as small labelled thumbnails/nodes, arrows for transitions, locks and unlocks, retry loops, Hard Stop exit, and what the user feels/sees at each transition (one short note per arrow). Show Kari's path highlighted.
2. `01-landing.svg`: the start page, **desktop (1440 wide) AND phone (390 wide) side by side** in one SVG (about 1900×1000). Include the first-visit state; optionally the returning-user variant.
3. `02-course.svg`: course overview (S1) plus **three different Course Steps** (S2) side by side in phone frames, each with its own illustration (e.g. protective equipment, the felling notch, escape routes), so the illustration system is visible.
4. `03-quiz.svg`: **three or more question types** in phone frames, plus the result screen (S5) in both pass and fail variants.
5. `04-fieldhelper.svg`: Safety Gate (S7), risk dialogue with stacked Warnings (S9, Per's spruce), and Hard Stop (S10), in phone frames.
6. `concept.md`: name (Norwegian + English), one-line idea, the dynamics (progression mechanic, unlocking, transitions, micro-interactions, motion described in words since the product uses still images), palette with hex values and roles, type choice, illustration style, question types used, how safety states look, the user's journey in this concept, strengths, risks/weaknesses, and an honest self-critique score 1–10 on: delight, clarity, safety visibility, dynamics, feasibility for one student developer.

SVG rules: valid standalone SVG 1.1 (xmlns set), inline everything, no external fonts/images/scripts. Fonts via font-family stacks (e.g. `'Georgia', serif` or `system-ui, -apple-system, 'Segoe UI', sans-serif`); you may name a web font first if the concept depends on it, with a system fallback. All visible text in real Norwegian (bokmål) product copy: no lorem ipsum. Illustrations drawn with SVG paths/shapes (simple, cartoon-like, consistent line weight). Keep each file under ~400 KB.

## 7. Quality bar (impeccable)

Before drawing, read:
- `.claude/skills/impeccable/SKILL.md` (core principles and modes; the landing page is *Persuade*, the course is *Read*, quiz and Field Helper are *Operate*)
- `.claude/skills/impeccable/reference/craft-floor.md`
- `.claude/skills/impeccable/reference/new-work-world.md`

Avoid the AI-slop tells: Inter-everything, purple gradients, cards nested in cards, grey text on coloured backgrounds, rounded-square icon tiles above every heading, identical three-feature rows. Commit to a point of view.

Verify by looking: render each SVG to PNG with `qlmanage -t -s 1600 -o <dir> <file.svg>` (macOS), open the PNG with the Read tool, fix what you see (overflow, clipped text, overlaps, contrast), then delete the PNGs. Also run `xmllint --noout <file.svg>`.

Do NOT edit anything outside your own concept folder.
