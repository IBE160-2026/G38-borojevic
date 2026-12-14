# Epic 2 Context: Course, ring by ring

<!-- Generated from planning artifacts. Regenerate with compile-epic-context if planning docs change. -->

## Goal

Build the mandatory Course. The user works through every Course Step in order, and each step has one still illustration, 1–3 key values and at least one source. Progress is kept in this browser only. Done steps can be reread, later steps are visibly locked, and the landing page starts a first-time user or greets a returning one. All content follows a plan that was checked against named sources before any course text was written (`docs/kursplan.md`, 13 rings). This matters because the Course is what the Quiz tests and what unlocks the Field Helper. The epic also builds shared code that the Quiz and the Field Helper reuse: `components/content`, `components/stump`, `lib/progress` and `lib/motion`.

## Stories

- Story 2.1: Course plan checked against the sources
- Story 2.2: Read a Course Step
- Story 2.3: Finish steps in order and reread them
- Story 2.4: The Stump, and starting or continuing from the landing page
- Story 2.5: Course content, rings 2 to 6
- Story 2.6: Course content, the remaining rings
- Story 2.7: Moving through the course, and the Epic 2 README

## Requirements & Constraints

- **The plan is the spec for content.** `docs/kursplan.md` sets each ring's id, order, title, key values, `sourceIds`, camera distance, illustration line, alt-text idea and content lines, each line with its source codes. Rings 7–13 are `step-fallsone-og-fluktvei`, `step-felleskar`, `step-brytekant-og-hovedskjaer`, `step-nar-noe-gar-galt`, `step-nar-du-ikke-skal-felle-selv`, `step-regler` and `step-ikke-alene-og-veien-videre`. The plan's coverage table must end up pointing only to written steps. Owner approval of the plan is tracked in #43.
- **Agreed values:** notch about 70–80° open, about 20–25 % deep and at least 2/3 wide. Hinge at least 10 %, preferably not over 15 % (centimetres only as an example). Back cut parallel to the notch, level with or slightly above the notch floor, with a wedge or felling lever set before the tree settles. Two escape routes about 45° diagonally backward. Nobody else within two tree lengths, in every case. Where sources disagree, the course uses the plan's chosen value, says the sources differ, and tells the user to follow the saw's manual and take a course.
- **Unverified claims** are never stated as fact or law. The 3 m refuelling distance is dropped. The 40 m figure appears only as Elvia's advice for a tree already lying on a line. Buildings and roads are worded as advice, apart from the sourced SVV fact on work on state and county roads.
- **Hung-up trees:** only the four "never" rules, plus marking the area and getting help. Never describe how to free one.
- **Rules are not legal advice.** The course says rules may apply and tells the user to check with the kommune. It never says a felling is legal, permitted or forbidden. Naturmangfoldloven § 15 is worded as "unngå unødig skade", not as a ban. Nesting periods appear only as local examples (Bærum 1 April–1 August). The training duty "gjelder arbeidstakere", with no claim that private persons are exempt (#7 stays open). The hollow-oak quote "ikke uten videre" is a quote, not a ban. No Norwegian injury statistics. Protective equipment is "CE-merket, med sagbeskyttelse", with no standard numbers.
- **Principles and training:** *ikke jobb alene*, *tenk smart* and *hode før muskler* are stated. The course points to formal training ("kursbevis"), and says Felleklar is not a course.
- **Sources:** every claim has a code in `docs/kilder.md` and in `content/sources.json` (which has a `group` field tied to the `kilder.md` heading). A claim without a source is removed, not softened. Commercial felling firms are used only for time of year.
- **Owner review:** each ring gets a row in the course checklist in `docs/kvalitetssikring.md` (ring, step, sources, date, OK/endret). Only the owner fills in the date and the verdict. Until then the row reads "venter på eieren (#NN)".
- **Voice:** bokmål, plain "du", short full sentences, no exclamation marks. Never "sertifikat", "godkjent", "klar", "klarert", "trygt" or "OK å felle".
- **Progress:** steps must be done in order, with no skip control anywhere. The same browser keeps progress. Another browser or device starts empty, and the start page says so.
- **Accessibility:** one h1 per page, and focus moves to the step heading when a step opens. Tab order follows reading order, focus is visible, every illustration has a text alternative, and targets are at least 48 px. Pages reflow at 200 % text with no sideways scroll. State is never shown by color alone.
- **Resilience:** the Course renders and can be completed with `api` stopped.
- **Fallback if time runs out:** course content may be cut to the brief's fallback set (protective equipment, saw check and safe start-up, felling a small straight tree, when to stop). This is the last cut in the order.

## Technical Decisions

- **Course file:** `content/course/<slug>.md`, with frontmatter `{ id, order, title, illustration, illustrationAlt, sourceIds[≥1], keyValues[1–3]: [{ value, caption }] }` and a Markdown body. Ids are `step-<slug>`, kebab-case, and never reused. The number of rings is the number of course files and is never hard-coded. Illustrations live in `content/images/` and reach `web` through the copy-content prebuild.
- **Validation:** `api` pytest is the only content validator. It checks the course files (sources, illustration file, alt text, contiguous order, id form, 1–3 key values) and `docs/kursplan.md` (coverage table rows point to real steps). `web` only zod-parses at build. A content story is done when `uv run pytest` and `npm run build` both pass.
- **Progress store (`web/lib/progress/`):** the only module that touches browser storage. It keeps one key, `felleklar:v1`, keyed by step id. Unlocks come only from its selectors: `quizUnlocked` (every current step done, so a new step relocks the Quiz) and `fieldHelperUnlocked`.
- **Shared code:** `SourceLink`, `KeyValue`, `Illustration` and `LockState` live in `web/components/content/`. `Stump` (full and mini) lives in `web/components/stump/`. Timing values and the reduced-motion helper live in `web/lib/motion/`. Feature folders never import from each other.
- **Motion:** CSS only. Zooms and fills take 400–600 ms ease-out, and small changes take 150–250 ms. With `prefers-reduced-motion`, each one becomes an instant swap with the same end state. Motion never blocks input longer than its own duration.

## UX & Interaction Patterns

- **Illustrations:** flat cartoon style, with a 2 px ink outline on foreground figures and none on landscape. No gradients, no orange or red, no stock photos. Kari (green jacket, brown bob, ochre helmet) is the recurring person. Each step uses its planned distance (Figur, Kart or Nærbilde), two rings in a row never share a distance, and every illustration looks different from the others.
- **Course Step:** the header shows "‹ Innhold", "n/N" and a mini stump. Each key value is a big serif number over a caption, and the same number also appears in the body. The source link reads "Kilde: Publisher Year ›". The primary button is "Ferdig, neste ring", or "Ferdig" on the last step.
- **Course motion (Story 2.7):** landing to contents, the stump zooms in and the list slides up. Contents to step, the ring brightens and the illustration grows out of it. "Ferdig, neste ring" fills the ring, turns the next one ochre and draws the tick.
- **Banned:** streaks, points, confetti, auto-advance, swipe, carousels.

## Cross-Story Dependencies

- Stories 2.1–2.5 are done. Ring 1 and rings 2–6 are written, and their review rows wait for the owner (#46, #52). Story 2.6 writes rings 7–13 into the existing pipeline, with one illustration each, and adds checklist rows 7–13. Story 2.7 adds motion and updates the README (the `content/course` format, the validator command, folder structure, screenshots). After that, the owner walks the whole Course once on a phone.
- **For Epic 3:** the Stump takes quiz and Field Helper states as props. Later, the last step's "Ferdig" goes to `/quiz`. Quiz `stepIds` refer to the step ids defined here, so those ids must stay stable.
