# Epic 2 Context: Course, ring by ring

<!-- Generated from planning artifacts. Regenerate with compile-epic-context if planning docs change. -->

## Goal

Build the mandatory Course: the user works through every Course Step in order, each with one still illustration, 1–3 key values and at least one source, and progress is kept in this browser only. Done steps can be reread, later steps are visibly locked, and the landing page starts a first-time user or greets a returning one. The content is planned and checked against named sources before any course text is written, because the Course is what the Quiz tests and what unlocks the Field Helper. The epic also builds shared code reused by the Quiz and the Field Helper: `components/content`, `components/stump`, `lib/progress` and `lib/motion`.

## Stories

- Story 2.1: Course plan checked against the sources
- Story 2.2: Read a Course Step
- Story 2.3: Finish steps in order and reread them
- Story 2.4: The Stump, and starting or continuing from the landing page
- Story 2.5: Course content, rings 2 to 6
- Story 2.6: Course content, the remaining rings
- Story 2.7: Moving through the course, and the Epic 2 README

## Requirements & Constraints

- **Coverage:** 10–14 Course Steps, every topic with at least one step: protective equipment; saw safety components and pre-use check; safe start-up and kickback; fuel handling; time of year; tree assessment (lean, rot, wind, obstacles); fall direction, Fall Zone and escape routes; notch, hinge, back cut and wedges; when something goes wrong and when to stop and get help; the rules that may apply. The principles *ikke jobb alene*, *tenk smart* and *hode før muskler* are stated, and the Course points to formal training.
- **Agreed values:** notch about 70–80° open, about 20–25 % deep, at least 2/3 wide; hinge at least 10 %, preferably not over 15 %; back cut parallel to the notch, level with or slightly above the notch floor, wedge set before the tree settles; two escape routes about 45° diagonally backward; nobody else in the Fall Zone (two tree lengths). Where sources disagree, use the most cautious value and tell the user to follow the saw's manual.
- **Protective equipment:** name no standard numbers, only "CE-marked, with chainsaw protection".
- **Unverified claims:** the 3 m distance from the refuelling spot, the 40 m power-line zone and "never fell near buildings or road" are left out or worded as advice, never as fact or law. The 40 m zone is sourced only for a tree already lying on the line.
- **Sources:** every claim has a source listed in `docs/kilder.md` and `content/sources.json`; a claim without one is removed, not softened. Use named trade sources, manufacturers and public agencies; commercial felling firms only for time of year. The owner self-reviews each step against its sources and records it in `docs/kvalitetssikring.md`.
- **Rules, not legal advice:** say rules may apply (grannelova §§ 3 and 12, municipal zoning plans, naturmangfoldloven §§ 6 and 15 and nesting season, hollow oaks, riparian vegetation, skogbrukslova) and tell the user to check with their kommune. Never say a felling is legal, permitted or forbidden. The training duty "applies to employees", with no claim that private persons are exempt. Nesting periods only as local examples (e.g. Bærum 1 April–1 August). No Norwegian injury statistics. Never describe how to free a hung-up tree: do not fell another tree over it, do not walk under it, mark the area, get help.
- **Voice:** bokmål, plain "du", short full sentences, no exclamation marks. Never "sertifikat", "godkjent", "klar", "klarert", "trygt", "OK å felle".
- **Progress:** mandatory order, no skip control anywhere. Same browser keeps progress; another browser or device starts empty, and the start page says so.
- **Accessibility (every UI story):** Tab order follows reading order, visible focus, one h1 per page, focus moves to the new step heading on step change, text alternatives on every illustration, ≥ 48 px targets, reflow at 200 % text with no sideways scroll, state never by color alone.
- **Resilience:** the Course renders and completes with `api` stopped.
- **README by the end of the epic:** what the Course does, the `content/course` file format, the content validator command, folder structure so far, and screenshots of the contents list and a step. The owner walks the whole Course on a phone once.

## Technical Decisions

- **Course file:** `content/course/<slug>.md` with frontmatter `{ id, order, title, illustration, illustrationAlt, sourceIds[≥1], keyValues[1–3]: [{ value, caption }] }` plus a Markdown body. Ids are `step-<slug>`, kebab-case, never reused. Ring count = number of course files, never hard-coded. Images live under `content/images/` and reach `web` through the existing copy-content prebuild.
- **Parser:** choose a Markdown/frontmatter parser for `web/lib/content/`, pin its version after checking the registry, and note the choice in the PR.
- **Validation:** `api` pytest is the single content validator. Extend it to fail on unknown `sourceIds`, missing illustration file, empty `illustrationAlt`, non-unique or non-contiguous `order`, a bad id, or fewer than 1 or more than 3 `keyValues`. `web` only zod-parses at build.
- **Progress store (`web/lib/progress/`):** the only module that touches browser storage, one key `felleklar:v1` = `{ version, completedStepIds[], quizPassedAt | null, lastAttemptQuestionIds[] }`, keyed by step id, never ring number. Selectors: `quizUnlocked` (every current step id is completed; a new step relocks the Quiz) and `fieldHelperUnlocked` (`quizPassedAt !== null`). Nothing else computes unlocks. A version mismatch or corrupt JSON resets to empty.
- **Shared code:** `SourceLink`, `KeyValue`, `Illustration` and `LockState` in `web/components/content/`; `Stump` (full and mini) in `web/components/stump/`; timing values and the reduced-motion helper in `web/lib/motion/`. Feature folders never import each other.
- **Routes:** `/kurs` (contents) and `/kurs/[stepId]` (step). Source links target `/kilder#kilde-<id>`.
- **Motion:** CSS only. Zooms and fills 400–600 ms ease-out, small changes 150–250 ms. With `prefers-reduced-motion`, every zoom and fill is an instant swap with the same end state. Motion never blocks input beyond its own duration.
- **Tests:** Vitest for the progress store (complete, reread unchanged, new step relocks, reset on bad data). Playwright for persistence across reload, a fresh context starting empty, the landing first-visit and returning states, and reduced motion.

## UX & Interaction Patterns

- **Course Step (S2):** header "‹ Innhold", "n/N" and a mini stump. One illustration at lg radius with alt text, short body, key values as a big serif number over a meta caption (each number also stated in the body), Source link "Kilde: Publisher Year ›" in moss-deep, then the primary "Ferdig, neste ring" ("Ferdig" on the last step, back to `/kurs`). Reread mode: "Ferdig, tilbake til Innhold" plus "Du leser igjen. Fremgangen din endres ikke." Back from the source returns to the same scroll position.
- **Contents (S1):** rows with serif number, title, dotted leader to "Ring N"; done rows show a moss tick and "Les igjen"; the current row a moss bookmark and the handwritten "du er her"; later rows a padlock. A locked row opens nothing and shows "Ta stegene i rekkefølge." Each row announces number, title and state (ferdig / du er her / låst). Phone: stump on top, list below. Desktop: stump left, list right; hovering or focusing a row highlights its ring. Storage notice and footer link to Kilder.
- **Locked step URL:** LockState with dashed outline, padlock, "Ta stegene i rekkefølge." and "Fortsett: ring N". Never greyed.
- **Stump:** one ring per step; done rings alternate meadow / meadow-deep / path-sand, the current ring ochre with a 2 px ink outline, open rings surface with a dashed bark-light outline; bark is a dashed locked outline, core is bark with a padlock. Status only: not focusable or tappable. Text equivalent such as "7 av 12 ringer er fylt."
- **Landing (S0):** first visit shows the empty stump and "Start kurset". Returning: "Hei igjen.", "Ring N venter.", "N av M ringer er fylt", primary "Fortsett der du slapp: ring N", secondary "Se hele innholdet", no name. Lost progress or a version reset looks like a first visit, with the storage notice explaining why. Phone: stump above text; desktop: text left, stump right.
- **Illustrations:** flat cartoon, 2 px ink outline on foreground figures, none on landscape, no gradients, Kari (green jacket, brown bob, ochre helmet) recurring. Each step uses one camera distance: Figur, Kart or Nærbilde, so steps look different. Still images only, no orange or red, no stock photos.
- **Course motion:** landing → contents: stump zooms in, list slides up. Contents → step: ring brightens, illustration grows out of it. "Ferdig, neste ring": ring fills, next ring turns ochre, tick draws in.
- **Banned:** streaks, points, confetti, auto-advance, swipe, carousels, any control that skips a step.

## Cross-Story Dependencies

- 2.1 comes first: no course text is written before the plan (`docs/kursplan.md`, with ids, order, topics, key values, `sourceIds`, illustration distance and alt idea, plus an FR-1 coverage table) is approved by the owner in the PR. EN standards, Lovdata quotes and the building/road source are already resolved; the training-duty question (#7) is still open, so the plan uses the "applies to employees" wording.
- 2.2 builds the first step (protective equipment), the parser, the validator rules and `components/content`; 2.3 adds the progress store, contents list and LockState; 2.4 adds the Stump and landing states; 2.5 and 2.6 write the remaining content into that pipeline; 2.7 adds motion and the README.
- Builds on Epic 1: tokens, `components/ui` (Button, Notice, IconBadge), `components/layout` (AppShell, Header, TopNav, which gains "Kurs"), the content pipeline and `#kilde-<id>` anchors on `/kilder`.
- For Epic 3: the Stump takes quiz and Field Helper states as props so bark segments, knots and the open core can be added without changing callers; the last step's "Ferdig" later targets `/quiz` (S3); `SourceLink`, `KeyValue`, `Illustration`, `LockState`, `lib/motion` and `quizUnlocked` are reused; quiz `stepIds` reference the step ids defined here.
