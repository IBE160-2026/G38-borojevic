# Epic 3 Context: Quiz as the final exam

<!-- Generated from planning artifacts. Regenerate with compile-epic-context if planning docs change. -->

## Goal

When the last Course ring is filled, the user opens the "bark" and takes a 20-question Quiz chosen by the app from a hand-written, sourced Question Bank. A fail shows knots that lead back to the missed Course Steps and a retry swaps about half the questions; a pass at 19/20 opens the core (unlocking the Field Helper in Epic 4) and states what a pass is not. Question text is always the bank text, never AI-written. This is the gate between Course and Field Helper.

## Stories

- Story 3.1: Question Bank, multiple-choice and order questions
- Story 3.2: Course complete opens the bark
- Story 3.3: Take a quiz attempt
- Story 3.4: Quiz result: pass, knots and retry
- (Story 3.5 image questions and Story 3.7 quiz motion/drag/README were cut 2026-12-14 and must not be built; 3.6 was removed earlier. Image question type is out; the README part moved to Story 6.3.)

## Requirements & Constraints

- Every attempt has exactly 20 questions and at least two types (multiple choice, order). Every question shows or links to its Source Reference.
- The app selects questions by a fixed rule; text, options, correct answer, explanation come only from the bank. No AI, no network: the Quiz works with the api stopped or in demo mode.
- Pass at 19/20 or better (18 fails). Retries unlimited; consecutive attempts share about half their questions. A pass is stored locally in the browser.
- After a fail the user sees missed topics; each missed question maps to at least one Course Step, openable from the result.
- The Quiz cannot open until every Course Step is complete; there is no skip path. A step added later relocks it.
- Bank: about 40-60 questions, every Course Step covered by at least two questions, 100 % with sources; stems apply a rule to a situation or order a sequence rather than recall a phrase. Owner checks questions against sources and records it in the quality-assurance doc; a question-count-per-step/type coverage table goes in the course plan doc.
- Wording: never "klar", "klarert", "trygt", "godkjent", "sertifikat"; a pass is "ikke et kursbevis og ingen godkjenning". No exclamation marks, no "Dessverre"/"Du feilet", no timers, points, streaks, auto-advance.
- Accessibility floor on every UI story: keyboard reach, 48 px targets, text alternatives, feedback never by color alone (tick/cross plus word), polite announcements, focus moves to the new heading, visible focus, 200 % text reflow.

## Technical Decisions

- Quiz engine lives in `web/lib/quiz`: pure, seedable selection (20 questions, 2+ types, about half from `lastAttemptQuestionIds`, rest new) plus grading and missed-question to `stepIds` mapping. Vitest covers exactly 20, 2+ types, overlap within a stated tolerance, 18 fails/19 passes, same seed gives same attempt.
- Progress store (`web/lib/progress`) is the only owner of browser storage, key `felleklar:v1` with `{ version, completedStepIds[], quizPassedAt | null, lastAttemptQuestionIds[] }`. `lastAttemptQuestionIds` is written only when an attempt is graded. `quizPassedAt` is set on first pass, never cleared by a later fail. Unlocks are store selectors only (`quizUnlocked`, `fieldHelperUnlocked`); unfinished attempts are never persisted; the result is held in memory only.
- Question shape: `{ id, type: "multiple-choice" | "order", stem, options[{ id, text }], correct, explanation, sourceIds[≥1], stepIds[≥1] }` in `content/quiz/question-bank.json` as `{ version, questions }`. Ids `q-<slug>-NNN`. For order, `options` are the items and `correct` is the full sequence of option ids. Code references content by id, never inlines it; `web` prebuild copies `content/` into `web/.content/` (gitignored); `web` zod-parses at build.
- `api` pytest is the single content validator: fail on dangling `sourceIds`/`stepIds`, `correct` not an option id (order: not a full permutation), duplicate ids, ids not matching the pattern.
- Shared code rules: feature folders (`web/features/quiz`) never import another feature; code used by two features goes to `components/`, `lib/` (ESLint `no-restricted-imports`). This epic adds `web/components/ui/ConfirmDialog` and gives the Stump bark segments and knots via props without changing Epic 2 callers.
- Routes: `/quiz` (S3 when open and idle, locked state otherwise, attempt, S5 result). Course reread opened from a knot must return to the result.
- Lint, format and tests (Vitest, pytest) pass before push; Quiz copy in bokmål, code in English.

## UX & Interaction Patterns

- S3 (course complete): full stump, last ring filled, bark's dashed outline closed into segments, sentence that the Course is complete and Quiz open, primary "Start quizen". Last step's "Ferdig" now goes to `/quiz`. Reload on `/quiz` shows the same screen.
- Lock state: padlock, dashed outline, "Låst til ring N er fylt.", button "Fortsett: ring M"; top nav "Quiz" and contents row "Barken: quizen" are locked but clickable.
- Multiple choice: full-width rows with A-D letters, changeable until "Svar"; after commit options lock, correct is moss + tick, user's wrong pick is bark border + cross, explanation with Source link and "Neste spørsmål". Wrong is bark, never orange/red.
- Order: numbered cards with grip and ▲/▼ buttons (▲/▼ only, no drag); "Svar" commits; feedback shows correct order beside the user's.
- "‹ Avslutt" opens ConfirmDialog "Avslutte forsøket? Svarene dine lagres ikke."; confirm discards and returns to `/kurs`; reopening starts a new attempt. Committing an answer fills a bark segment (moss) or drops a knot; no animation work (quiz screens swap instantly).
- Result (S5): big serif "N av 20", mini Stump with knots on missed rings, one Knot row per missed topic ("Ring 4 · Drivstoff · Spørsmål 5 ›") opening the step in reread mode with "Tilbake til resultatet". Fail: "Ikke bestått. Kravet er 19 av 20.", "Prøv igjen" (meta "Ca. halvparten av spørsmålene byttes ut."), "Les ring N først". Pass: "Quiz bestått.", core turns ochre with tick, the not-a-certificate line, knots as optional reread, primary "Tilbake til Innhold" ("Gå til Felthjelperen" arrives in Epic 4). Knots are never color alone.
- Color rules: moss is the only action color; signal/stop red-orange never used in quiz feedback; bark-light never text.

## Cross-Story Dependencies

- 3.1 (bank) is required by 3.3 and 3.4; 3.2 (open bark, lock state, `/quiz` route, nav) precedes 3.3; 3.3 grading/store writes feed 3.4; 3.4 extends the Stump built in Epic 2.
- Depends on Epic 2: all Course Steps and their ids, the progress store, Stump, SourceLink, reread mode, the Story 2.3 "last step" target (replaced here), `/kurs` overview and top nav.
- Feeds Epic 4: `quizPassedAt` / `fieldHelperUnlocked` unlocks the Field Helper; Epic 4 adds the "Gå til Felthjelperen" button to the pass result.
- Cuts recorded in `docs/avvik.md`; Epic 3 README section moved to Story 6.3.
