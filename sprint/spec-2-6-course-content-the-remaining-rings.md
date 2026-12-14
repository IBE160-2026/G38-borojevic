---
title: 'Story 2.6: Course content, the remaining rings'
type: 'feature'
created: '2026-12-14'
status: 'done'
baseline_revision: '9e93dae576bdd4d085cd2781be027a096e675936'
review_loop_iteration: 0
followup_review_recommended: true
context:
  - '{project-root}/sprint/epic-2-context.md'
  - '{project-root}/docs/kursplan.md'
  - '{project-root}/docs/kilder.md'
warnings: [oversized]
deferred:
  - '#55 owner review of rings 7–13 (text against sources, illustrations against DESIGN.md, the Design Notes wording) and the Dato/OK-endret cells in docs/kvalitetssikring.md'
  - summary: >-
      Ring 10 and the Course never name the emergency number 113 or who to ask for help.
    evidence: |-
      No source in docs/kilder.md, the PRD or the addendum gives an emergency number, so it cannot be added. Owner issue #56.
    location: >-
      content/course/nar-noe-gar-galt.md
    severity: medium
  - summary: >-
      Ring 7's stick method for tree height leaves out that the stick above the hand must equal the eye-to-hand distance.
    evidence: |-
      The wording is the approved plan's and kilder.md:169 (HQ-FORB, STIHL). Adding the step needs a source. Raised in #55.
    location: >-
      content/course/fallsone-og-fluktvei.md
    severity: low
  - summary: >-
      Ring 10 says "arbeid i faresonen under det", but the epic and the PRD Hard Stop table say "do not walk under it".
    evidence: |-
      The step follows HQ-HENG via the approved plan (kilder.md:196). Adding "ikke gå under det" means changing the plan. Raised in #55.
    location: >-
      content/course/nar-noe-gar-galt.md
    severity: low
  - summary: >-
      Ring 13's drawing puts the first-aid kit on the stump, while the text says "Ha førstehjelpsutstyr på deg".
    evidence: |-
      The drawing follows the plan's illustration line, which matches ring 1's "på arbeidsstedet". Raised in #55.
    location: >-
      content/images/ikke-alene-og-veien-videre.svg
    severity: low
  - summary: >-
      Rings 8 and 9 use brytekant, underskjær, hovedskjær and fellespett without defining them.
    evidence: |-
      This is the plan's wording, and definitions would be new claims that need sources. Raised in #55.
    location: >-
      content/course/felleskar.md, content/course/brytekant-og-hovedskjaer.md
    severity: low
---

<intent-contract>

## Intent

**Problem:** The Course has rings 1–6. The approved plan (`docs/kursplan.md`, approved through #43) defines rings 7–13: fall zone and escape routes, the felling notch, hinge and back cut, when something goes wrong, when not to fell yourself, the rules, and working with others and further training. None of them are written, so the coverage table still points to steps that do not exist (FR-1, FR-2, FR-4, NFR4–NFR6, NFR8, NFR9, NFR13, UX-DR8, UX-DR34).

**Approach:** Write seven `content/course/<slug>.md` files and seven flat SVG illustrations in `content/images/`, taken line by line from the plan's Ring 7–13 blocks, exactly as Story 2.5 did for rings 2–6. Extend the pytest "says" and "never says" checks to the story's acceptance criteria, and add a test that the whole plan is now written and every coverage row points to a written step. Draft the owner's review rows in `docs/kvalitetssikring.md` and open one `needs-owner` issue.

## Boundaries & Constraints

**Always:**
- Files, ids, orders and titles exactly as planned: `fallsone-og-fluktvei.md` (7, "Fallsone og fluktvei"), `felleskar.md` (8, "Felleskår"), `brytekant-og-hovedskjaer.md` (9, "Brytekant og hovedskjær"), `nar-noe-gar-galt.md` (10, "Når noe går galt"), `nar-du-ikke-skal-felle-selv.md` (11, "Når du ikke skal felle selv"), `regler.md` (12, "Regler"), `ikke-alene-og-veien-videre.md` (13, "Ikke alene, og veien videre"). Id `step-<slug>`. Illustration `images/<slug>.svg`.
- Frontmatter in the same shape and quoting as `content/course/vurder-treet.md`. `keyValues` values and captions copied character for character from the plan, every value a quoted YAML string. `sourceIds` equal the plan's list in the plan's order.
- `illustrationAlt` is the plan's "Tekstalternativ (idé)". It may be tightened to match the drawing, but never describes anything not drawn.
- Body: only the claims on the plan's "Innhold" lines for that ring, in plan order, citation codes removed. Short paragraphs, bokmål, "du", no exclamation marks. Sentences may be joined or lightly reworded; no fact, number or advice is added. The two planned rewordings are in Design Notes ("Wording"). Cross-references to other steps by name stay plain text.
- Each body states each key value as written (the validator checks this): "2 trelengder", "45°" (7); "70–80°", "20–25 %", "2/3" (8); "10 %", "3 cm" (9); "4" (10); "40 m", "63 cm" (11); "1/3", "1. april–1. august" (12); "3 timer", "15 timer" (13).
- Voice rules from `api/tests/content_rules.py` hold in every field: no "sertifikat", "godkjen…", "klar/klare/klart", "klarert", "trygg/trygge/trygt", "OK å felle", "lovlig/ulovlig", "tillat…", "forbud…", no "3 m", and "40 m" only where the same field names Elvia.
- Illustrations follow Design Notes: 640×480 `viewBox`, flat, only the 13 palette colors in `ILLUSTRATION_COLORS` (no orange, red or safety colors), 2 px ink outline on foreground figures and objects, none on landscape, no gradients, filters, `<image>`, animation or scripts. Each shows its planned subject at its planned distance (7 Kart, 8 Nærbilde, 9 Figur, 10 Kart, 11 Figur, 12 Kart, 13 Figur) and looks clearly different from every other course illustration.

**Never:**
- No change to `docs/kursplan.md`, `docs/kilder.md`, `content/sources.json`, the six existing course files or their SVGs, the api app code, or web code under `app/`, `components/`, `features/` or `lib/`. Motion and the README belong to Story 2.7.
- No claim, number or quote that is not on the plan's Innhold lines. Never describe how to free a hung-up tree. Never say a felling is legal, permitted or forbidden. Never say private persons are exempt from the training duty. No national nesting period, only Bærum as a local example. No Norwegian injury statistics.
- Do not mark the owner's review as done in `docs/kvalitetssikring.md`. Do not close or edit issues this run did not create.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Validator, happy path | 13 course files, orders 1–13 | `uv run pytest` passes: plan match, sources, key values in body, palette, voice, says/never-says, whole plan written | none |
| A plan ring with no course file | e.g. `regler.md` removed | the "whole plan written" test names `step-regler` | test fails |
| Coverage row to an unwritten step | a coverage id with no course file | the coverage test names the row and the id | test fails |
| Key value missing in body | e.g. "3 timer" not in ring 13's body | pytest names the file and the value | test fails |
| Static build | `npm run build` | `/kurs/step-<slug>` for all 13 ids prerendered | none |
| E2E with N = 13 | `npx playwright test` | every test passes; tests that walk all steps finish within their timeouts | fix a test only if it assumed N ≤ 6; never weaken an assertion |

</intent-contract>

## Code Map

- `docs/kursplan.md:132-272` -- Ring 7–13 blocks: id, title, key values (`value`: caption), `sourceIds`, distance, illustration line, alt idea, Innhold lines with codes. The single source of the course text. `:274-331` coverage table.
- `docs/kilder.md:168-254` -- sourced subject matter behind those lines (fall zone, notch, back cut and hinge, hung-up trees, working alone, formal training, when not to do it yourself, rules). Check wording against it; never add from it.
- `content/course/vurder-treet.md` -- the format to copy (frontmatter keys, quoting, flow-style `keyValues`, plain paragraphs).
- `content/images/oppstart-og-kast.svg`, `arstid-og-vaer.svg`, `verneutstyr.svg` -- the style to match: header comment, landscape without outline, figures with `stroke="#2b2118" stroke-width="2" stroke-linejoin="round"`, Kari's head/hair/helmet shapes. `sagas-sikkerhetsutstyr.svg` -- how numerals/labels are drawn with `<text>` (Georgia serif, ink).
- `api/tests/content_rules.py:544-558` `ILLUSTRATION_COLORS`; `:571-632` banned SVG content and XML parse; `:700-735` `_plan_problems`; `:738-788` `_course_step_problems` (id, key value as a word in the body, no `(CODE)` in body, Markdown limits, voice); `:200-206` 3 m / 40 m / legal-word patterns; `:283-360` `parse_kursplan` (gives `plan.coverage`).
- `api/tests/test_content.py:752-778` course fixtures; `:785-853` `COURSE_SAYS` + `test_course_step_says`; `:868-886` `COURSE_NEVER_SAYS` + `test_course_step_never_says`; `:894-910` distinct-illustration and plan-order tests.
- `api/app/core/content.py:110` -- `load_course()` reads every `content/course/*.md`; nothing to register.
- `web/scripts/copy-content.mjs` -- copies `content/` into `web/public/content/` at `predev`/`prebuild`. Stop any dev server started before the new files exist.
- `web/e2e/{progress,stump,landing,course}.spec.ts` -- read `N` from `content/course`; nothing hard-codes 6. Tests that complete every step now walk 13 steps.
- `web/components/stump/Stump.tsx` -- one ring per step, any count; the mini stump already handles sub-pixel rings.
- `docs/kvalitetssikring.md:31-44` -- "Gjennomgang av kursstegene" table with rows 1–6.

## Tasks & Acceptance

**Execution:**
- `content/course/{fallsone-og-fluktvei,felleskar,brytekant-og-hovedskjaer,nar-noe-gar-galt,nar-du-ikke-skal-felle-selv,regler,ikke-alene-og-veien-videre}.md` -- write each from its plan block, per Boundaries and Design Notes "Wording".
- `content/images/<same seven slugs>.svg` -- draw each per Design Notes "Illustrations".
- `api/tests/test_content.py` -- add the Design Notes "Required statements" to `COURSE_SAYS` and "Never says" to `COURSE_NEVER_SAYS`. Add `test_the_whole_plan_is_written` (course ids by order equal all plan ids) and `test_coverage_points_to_written_steps` (every id in `plan.coverage` is a course id; the failure names the row and the id).
- `web/e2e/*.spec.ts` -- run the full Playwright suite; fix only tests that assumed N ≤ 6 and record each fix in the Auto Run Result.
- `docs/kvalitetssikring.md` -- add rows 7–13 to the table (ring, step id, sources in plan order, empty Dato, "venter på eieren (#NN)" with the new issue number).
- GitHub -- create the `needs-owner` issue "Story 2.6: Se over tekst og illustrasjoner i ring 7–13 mot kildene og DESIGN.md", one checklist per ring (body against plan lines and sources, illustration against plan line, distance and DESIGN.md, alt text against the drawing), plus the Design Notes decisions to confirm. Add it to `deferred`.

**Acceptance Criteria:**
- Given the approved plan, when rings 7–13 are written, then `content/course/` holds 13 files with orders 1–13, each new file has one illustration at its planned distance, a non-empty text alternative, its planned 1–3 key values and at least one source, and `uv run pytest` passes.
- Given the fall-direction and cuts content, when the "says" checks run, then ring 7 says two escape routes about 45° diagonally backward and nobody else closer than 2 tree lengths; ring 8 says about 70–80° open, about 20–25 % deep and at least 2/3 wide; ring 9 says hinge at least 10 % and preferably not over 15 %, back cut parallel to the notch, level with or slightly above the notch floor, and wedge or felling lever before the tree settles.
- Given the "when something goes wrong" content, when the checks run, then ring 10 says to mark the area and ask for help, names the four "never" rules (no felling another tree over it, no working in the danger zone under it, no leaving without marking), and the "never says" check finds no freeing technique.
- Given the rules content, when the checks run, then ring 12 names grannelova § 3 and § 12, zoning plans, naturmangfoldloven § 6 and § 15, a local nesting example (Bærum 1 April–1 August) with no national period, riparian vegetation, hollow oaks, skogbrukslova, and "sjekk med kommunen"; ring 13 says the training duty applies to employees and says nothing about private persons being exempt; no new step uses a legal word, "sertifikat" or injury figures.
- Given the whole Course, when the checks run, then ring 13 states *ikke jobb alene*, *tenk smart* and *hode før muskler*, points to a course with "kursbevis", and says Felleklar is not a course.
- Given every new step, when `uv run pytest` runs, then the illustrations pass the palette and SVG rules and are all distinct, every plan ring has a course file, and every coverage row points only to written steps.
- Given the finished change, when `npm run build` and `npx playwright test` run, then the build prerenders all 13 step pages and every e2e test passes.
- Given the owner's review, when the run ends, then `docs/kvalitetssikring.md` has rows 7–13 waiting for the owner, and the review is in `deferred` with its issue.

## Spec Change Log

## Review Triage Log

### 2026-12-14 — Review pass
- verdicts: 39 findings — high 0, medium 9, low 17, false 13, maybe-false 0
- findings:
  - `[low]` `[defer]` Blind: ring 7's stick method leaves out that the stick above the hand must equal the eye-to-hand distance — the sentence is word for word the plan and `kilder.md:169` (HQ-FORB, STIHL), so this was already in the plan (Story 2.1). Adding the step needs a source. Raised for the owner in #55.
  - `[false]` `[reject]` Blind: ring 7 calls the two-tree-length circle "fallsonen" and says to clear scrub in it — the PRD and `kvalitetssikring.md` define the fall zone as two tree lengths ("fallsone = to trelengder"), and the plan's alt idea uses it the same way. The wording is consistent.
  - `[false]` `[reject]` Blind: the ring 9 30 cm example and the ring 8 depth contradict STIHL's 15 cm limit and its "max 20 %" — the plan handles source conflicts this way on purpose (PRD §4.1, addendum §5): it names the difference and says to follow the manual and take a course. The 30 cm example comes from MSK/STIHL/FK (`kilder.md:184`).
  - `[false]` `[reject]` Blind: ring 10's `klatr`/`kapp …` patterns would also block warnings like "aldri klatre" — no such sentence is in the plan or the step. If the owner adds one, the test fails loudly and is updated together with the plan. That is the intended behavior.
  - `[medium]` `[patch]` Blind: only 3 of ring 10's 4 "never" rules are tested; the fourth rule's wording is hard to understand — confirmed for the test. Fixed: a COURSE_SAYS case anchored on the whole four-item list sentence. The wording question was raised in #55.
  - `[medium]` `[patch]` Blind: the never-says nesting and injury patterns are too narrow — confirmed. Fixed as part of the injury/nesting/exemption group: a course-wide `test_course_gives_no_injury_figures` with a broader pattern, and a broader nesting pattern.
  - `[medium]` `[defer]` Blind: ring 10 never names 113 or who to ask for help — real, but no source in `kilder.md`, the PRD or the addendum has an emergency number, so it cannot be added (content-facts rule). Owner issue #56 created.
  - `[low]` `[defer]` Blind: ring 13's text says "Ha førstehjelpsutstyr på deg", but the drawing puts the kit on the stump — the drawing follows the plan's illustration line, which matches ring 1's "på arbeidsstedet". Changing it means changing the plan. Raised in #55.
  - `[low]` `[defer]` Blind: the terms brytekant, underskjær, hovedskjær and fellespett are never defined — this is the plan's wording, and definitions would be new claims that need sources. Raised in #55.
  - `[false]` `[reject]` Blind: ring 11 measures diameter at 1.3 m and ring 12 measures circumference at 1 m, with no link between them — these are two different rules (UNT for oaks, Oslo zoning plans), and each is stated with its own measure and height. Nothing contradicts.
  - `[false]` `[reject]` Blind: ring 12's "Hule eiker er en utvalgt naturtype" covers every hollow oak — "Hule eiker" is the name of the selected habitat type (UNT), and the next sentence points to ring 11 for which oaks it covers.
  - `[false]` `[reject]` Blind: ring 11 shows Kari about one tree length away, inside two tree lengths — the two-tree-length rule applies "når du feller"; nobody is felling in this drawing, and Kari is phoning for help instead.
  - `[low]` `[patch]` Blind: ring 13's "slikt utstyr" has nothing to point back to — confirmed (the plan line has the same gap). Fixed: the sentence now uses the ARBT wording from `kilder.md:210` ("arbeidsutstyr som vanligvis krever særlig forsiktighet ved bruk"). No new claim.
  - `[false]` `[reject]` Blind: rings 7 and 9 have no number labels, unlike rings 8 and 12 — the plan's illustration lines ask for labels only in ring 8 (mål-linjer). Ring 12's "1/3" is the plan's key value. There is no requirement and no defect.
  - `[low]` `[patch]` Blind: ring 12's SVG comment says the circle crosses the house corner, but it crosses the wall — confirmed. Fixed: the comment now describes what is drawn.
  - `[low]` `[patch]` Edge: `talje` matches inside "detaljer"/"detaljert" — confirmed. Fixed: word-start anchors on every freeing-technique alternative.
  - `[low]` `[reject]` Edge: the freeing check misses other wordings ("kapp av stammen", "rull det løs") — a keyword list can never cover every wording, and the plan rules out such text. The meaning check is the owner's review (#55, NFR9). Extra patterns would guard a state nobody has shown happens here.
  - `[medium]` `[patch]` Edge: the injury pattern misses "12 dødsulykker" / "500 personer skades" — same root cause as Verification gap 1. Fixed by the broader course-wide pattern.
  - `[medium]` `[patch]` Edge: rings 7–11 have no injury-figure check — same root cause. Fixed by `test_course_gives_no_injury_figures` over every course step.
  - `[low]` `[patch]` Edge: the nesting pattern misses "hekketiden varer …" and "hele landet" — same group. Fixed: `nasjonal hekketid (?:er|gjelder|varer)|hekketiden (?:er|varer|gjelder)[^.]*\d|hekketid[^.]*hele landet`.
  - `[low]` `[patch]` Edge: the exemption check misses "unntak"/"unntas" — same group. Fixed: `privatperson|unnta\w*|unntak\w*`.
  - `[medium]` `[patch]` Edge: the never-rule patterns do not require the list sentence, and rule 4 is not checked — same as the Blind rule-4 finding. Fixed by the anchored list pattern.
  - `[low]` `[patch]` Edge: the ring 11 "ikke gjøre jobben selv" pattern is not tied to the power line — confirmed. Fixed: `strømledning, skal du ikke gjøre jobben selv\. kontakt netteieren`.
  - `[low]` `[patch]` Edge: `kursbevis` also matches the negative "gir ikke kursbevis" — confirmed. Fixed: `du får kursbevis`.
  - `[medium]` `[patch]` Verification gap: the injury-figure check covers only 2 of the 7 new rings (filed as pre-verified, disposition patch). Fixed: course-wide `test_course_gives_no_injury_figures`; the two per-step rows were removed.
  - `[medium]` `[patch]` Verification gap: ring 10's fourth never rule is not asserted, so "4" can drift from the list (pre-verified, disposition patch). Fixed by the anchored list pattern.
  - `[low]` `[reject]` Intent: no test ties each body sentence to a plan line or code — checking meaning against the sources is the owner's review by intent (NFR9, #55). A sentence-to-plan matcher would be a large new tool for a check the owner already does.
  - `[low]` `[reject]` Intent: the planned camera distance is checked only in SVG comments — distance is a visual property. The owner checks it in #55. A machine check would need a new frontmatter field (public surface).
  - `[low]` `[reject]` Intent: the distinctness test compares strings, and rings 9, 11 and 13 reuse Kari's shapes — reusing Kari is deliberate (UX-DR8, the recurring person). Subject, distance and composition differ. Whether they look different is the owner's check in #55, as in Story 2.5.
  - `[false]` `[reject]` Intent: the owner's check is not recorded — this is owner-only by rule. The rows say "venter på eieren (#55)", and the check is in `deferred`.
  - `[false]` `[reject]` Intent: the diff does not exercise `npm run build` — verification ran it: 13 step pages prerendered.
  - `[low]` `[defer]` Intent: the epic says "do not walk under it", but the step and its test say "arbeid i faresonen under det" — the step uses HQ-HENG's wording from the approved plan (`kilder.md:196`). Adding "ikke gå under det" (PRD Hard Stop table) means changing the plan. Raised in #55.
  - `[low]` `[patch]` Intent: "Er du usikker, rådfør deg med en ekspert" is not tested — confirmed. Fixed: a COURSE_SAYS case for it.
  - `[low]` `[reject]` Intent: the freeing check is a keyword list on ring 10 only — same as the Edge wording finding; rejected for the same reason.
  - `[false]` `[reject]` Intent: the exemption check covers ring 13 only — on purpose. Ring 11 has a legitimate oak exemption ("Eiker i produktiv skog er unntatt"), and the training-duty text is in ring 13.
  - `[medium]` `[patch]` Intent: injury figures are checked only in rings 12 and 13 — same root cause as Verification gap 1. Fixed by the course-wide `test_course_gives_no_injury_figures`.
  - `[false]` `[reject]` Intent: ring 5's nesting text is outside the tests — ring 5 states no national period ("Vår og sommer hekker mange fugler"), so nothing is missed.
  - `[false]` `[reject]` Intent: the coverage test checks every row literally, beyond the FR-1 rows — that is stricter than the AC, not a defect.
  - `[false]` `[reject]` Intent: the principles are pinned on ring 13 only — the AC asks that the Course states them, and ring 13 does.

## Auto Run Result

- Summary: rings 7–13 of the Course are written from `docs/kursplan.md` (seven `content/course/*.md` files and seven flat SVG illustrations), so the Course now has all 13 planned steps. pytest checks what each new step must and must not say, that the whole plan is written, and that every coverage row points to a written step. Draft owner rows 7–13 are in `docs/kvalitetssikring.md`, tracked in #55.
- Files changed:
  - `content/course/{fallsone-og-fluktvei,felleskar,brytekant-og-hovedskjaer,nar-noe-gar-galt,nar-du-ikke-skal-felle-selv,regler,ikke-alene-og-veien-videre}.md` -- rings 7–13, frontmatter and body from the plan, with the two Design Notes rewordings.
  - `content/images/<same seven slugs>.svg` -- flat 640×480 illustrations in the DESIGN.md palette, at the planned distances.
  - `api/tests/test_content.py` -- `COURSE_SAYS` and `COURSE_NEVER_SAYS` extended with the Design Notes patterns (tightened in review). New `test_the_whole_plan_is_written`, `test_coverage_points_to_written_steps`, `test_a_plan_ring_with_no_course_file_is_named` (matrix audit) and the course-wide `test_course_gives_no_injury_figures`.
  - `docs/kvalitetssikring.md` -- rows 7–13, waiting for the owner (#55).
- Review: 39 findings (high 0, medium 9, low 17, false 13). Patched: 2 medium entries and 6 low entries.
  - Medium 1: the never-says patterns were too narrow. Injury figures are now checked course-wide, and the nesting and exemption patterns are broader.
  - Medium 2: ring 10's four "never" rules are now checked as one sentence.
  - Low: word-start anchors on the freeing check; the power-line pattern is tied to "strømledning"; `du får kursbevis`; a test for "rådfør deg med en ekspert"; ring 12's SVG comment; ring 13's "slikt utstyr" sentence reworded from ARBT.
  - Deferred to the owner: five items (113 in #56; the rest in a comment on #55).
  - Rejected: 21, each with its reason in the triage log.
- Errors found in the AI-generated code:
  - The injury-figure check covered 2 of the 7 new rings.
  - Ring 10's fourth "never" rule was untested, so "4 ting" could drift from the list.
  - `talje` matched inside "detaljert".
  - The `kursbevis` and power-line patterns matched sentences they were not meant to.
  - Ring 12's SVG comment did not describe the drawing.
  - Ring 13 copied the plan's dangling "slikt utstyr".
- Follow-up review recommended: true. Two medium entries were patched. The specific unverified risk: the broadened never-says patterns (injury figures over all 13 steps, nesting, exemption) were tested only against today's text and a few hand-made phrases. A follow-up should check that they do not block legitimate wording the owner may add after #55 and #56.
- Alt texts: the plan's ideas, tightened to the drawings in three places (ring 9 "og peker på en kile i hovedskjæret", ring 10 "med telefonen", ring 11 "et høyt tre"). Listed in #55.
- Illustrations were rendered to PNG with the installed Chrome and looked at. Fixed while drawing: ring 9's spruce crown read as a collar on the trunk (redrawn as a full crown); ring 10's felled crown read as a leaf and its butt sat on the stump (redrawn as crown circles, stump moved); ring 12's dashed circle barely reached the neighbour's house and vanished on its dark roof (tree and house moved, roof made path-sand).
- Failure cases checked by hand: with `regler.md` moved away, `test_the_whole_plan_is_written` names `step-regler` and `test_coverage_points_to_written_steps` names each row and `step-regler`; with "3 timer" removed from ring 13, `course_problems` reports `ikke-alene-og-veien-videre.md: key value 1 '3 timer' is not in the body`.
- Verification (after the review patches):
  - `uv run ruff check`: pass.
  - `uv run ruff format --check`: pass.
  - `uv run pytest`: 325 passed.
  - `npm run lint`: pass.
  - `npm run format:check`: pass.
  - `npm test`: 227 passed.
  - `npm run build`: pass; `/kurs/step-verneutstyr`, `/kurs/step-sagas-sikkerhetsutstyr` and 11 more paths are prerendered (○).
  - `npx playwright test`: 104 passed, 2 skipped (the opt-in `screenshot.spec.ts`).
- E2e test fixes: none. No test assumed N ≤ 6; the tests that walk every step now walk 13 and finish within their timeouts.
- Residual risks: whether the text says what the sources say, and whether the drawings read right on a phone, is the owner's check in #55. The dev server logs a Next.js "instant-shell-url-data" warning for `app/kurs/[stepId]/page.tsx:51` during the e2e run; it is in app code this story may not touch and does not fail any test.
- Owner issues: #55 (`needs-owner`, review of rings 7–13, plus the deferred wording points in a comment) and #56 (`needs-owner`, emergency number 113).

## Design Notes

**Wording** (light rewordings, no fact added; listed in the owner issue):
- Ring 8, last plan line: "Dybden 20–25 % er valgt i addendum §5" names an internal document the user cannot see. The body says "Kurset bruker dybden 20–25 %, mens STIHL sier maks 20 % for små trær" instead.
- Ring 13: the plan's "Ha kontakt minst hver 3. time" does not contain the key value "3 timer". The body says "Gå aldri mer enn 3 timer uten kontakt med noen", which says the same (kilder.md: "minst hver tredje time").

**Required statements** (regexes searched in `normalise(step.body)`; `[^.]*` stays inside one sentence; follow the plan, never loosen a pattern to fit):
- `step-fallsone-og-fluktvei`: `to fluktveier, ca\. 45° skrått bakover`; `ingen andre skal være nærmere enn 2 trelengder`; `2 trelengder i alle tilfeller`; `aldri rett bakover`.
- `step-felleskar`: `ca\. 70–80° åpent`; `ca\. 20–25 % av diameteren dypt`; `minst 2/3 av diameteren bredt`.
- `step-brytekant-og-hovedskjaer`: `minst 10 % og helst ikke over 15 % av diameteren`; `hovedskjæret skal være parallelt med felleskåret, i høyde med eller litt over underskjæret`; `kile eller fellespett før treet kan sette seg`.
- `step-nar-noe-gar-galt`: `4 ting du aldri gjør`; `fell et annet tre over det`; `arbeid i faresonen under det`; `uten å merke området`; `merk området og be om hjelp`.
- `step-nar-du-ikke-skal-felle-selv`: `ikke gjøre jobben selv\. kontakt netteieren`; `elvia[^.]*40 m`; `«ikke uten videre»`.
- `step-regler`: `regler kan gjelde[^.]*sjekke med kommunen`; `grannelova § 3`; `grannelova § 12`; `reguleringsplanen`; `naturmangfoldloven § 6`; `naturmangfoldloven § 15: unngå unødig skade på reir`; `ingen nasjonal hekketid`; `bærum[^.]*1\. april–1\. august`; `lokalt eksempel`; `vegetasjonsbelte`; `hule eiker`; `skogbrukslova`; `sjekk med kommunen før du feller`.
- `step-ikke-alene-og-veien-videre`: `ikke jobb alene`; `tenk smart`; `hode før muskler`; `ta kurs`; `kursbevis`; `kravet gjelder arbeidstakere`; `felleklar er ikke et kurs`.

**Never says** (must not match `normalise(step.body)`):
- `step-nar-noe-gar-galt`, a freeing technique: `vendekrok|vendehake|vinsj|talje|klatr|\btau\b|kapp\w* (?:det|stammen|støttetreet)`.
- `step-ikke-alene-og-veien-videre`, private persons exempt: `privatperson|unntatt`.
- `step-regler` and `step-ikke-alene-og-veien-videre`, injury figures: `skadetall|\d+\s*(?:dødsfall|ulykker|skader|skadde|omkom)`.
- `step-regler`, a national nesting period: `nasjonal hekketid er|hekketiden er \d`.

**Illustrations** (all 640×480; Kari per UX-DR8: moss jacket, brown bob, ochre helmet; reuse her shapes from `oppstart-og-kast.svg`; numerals or short labels only with `<text>` in Georgia serif ink, as in ring 2):
- Ring 7, Kart: top-down meadow. A tree crown (moss circles over a bark trunk dot) in the middle-left; a thick moss-deep arrow from the trunk in the fall direction; a dashed ink-secondary circle around the trunk with a radius of two tree lengths (the arrow is one tree length); two path-sand paths leaving the trunk 45° backward, one each side, away from the arrow.
- Ring 8, Nærbilde: a trunk section seen from the side fills the left two thirds, with a wedge notch cut into the right (fall) side: upper sloped cut and level floor meeting at the notch back. Thin ink-secondary dimension lines: an angle arc labelled "70–80°" and a depth line labelled "20–25 %". A small top-down cross-section inset on the right (bark ring, wood face) shows the notch as a chord with a width line labelled "2/3".
- Ring 9, Figur: Kari stands left of a trunk on meadow ground and points at an ochre wedge in the back cut. The notch is on the right side; the back cut comes from the left, level with or slightly above the notch floor; the hinge strip of wood between them is visible. The saw (bark/moss/ink, chain brake guard drawn) lies on the ground. Two distant conifers.
- Ring 10, Kart: top-down forest floor. A felled trunk lies diagonally with its crown caught in the crown of a standing tree; the area under it is enclosed by a dashed line of ochre and ink stripes (warning tape) on small posts. Kari, seen from above (ochre helmet circle, moss shoulders), stands outside the tape holding a phone (ink rectangle).
- Ring 11, Figur: a side view. A tall conifer stands middle-left; a power line on two poles passes beside it; a house and a road lie to the right within one tree length. Kari stands far right, small, facing the tree, with a phone at her ear. Low hills.
- Ring 12, Kart: top-down plot map. The user's house and lawn on the left, a fence line, the neighbour's garden and house on the right, a creek along the bottom with bushy bank vegetation (meadow-deep blobs), a big tree crown near the fence. A dashed circle around the tree with radius one third of the tree height reaches over the neighbour's house corner, with a small label "1/3".
- Ring 13, Figur: Kari and a helper (bark-light helmet, moss-deep jacket, different hair) in protective gear stand by a felled tree lying on the ground. Kari holds a phone. A first-aid kit (surface box, moss cross, never red) sits on the stump.

**Owner review.** Checking the text against the sources and recording it in `docs/kvalitetssikring.md` is owner-only (NFR9). The agent drafts the rows and the issue and ticks nothing.

## Verification

**Commands:**
- `cd api && uv run ruff check && uv run ruff format --check && uv run pytest` -- expected: all pass, including the new course tests
- `cd web && npm run lint && npm run format:check && npm test` -- expected: all pass
- `cd web && npm run build` -- expected: passes; the 13 `/kurs/step-*` pages are prerendered
- `cd web && npx playwright test` -- expected: all pass (only the opt-in screenshot tests skipped)

**Manual checks (if no CLI):**
- Read each new SVG's shapes against its plan line: subject, distance, no orange or red, distinct from the other twelve.
