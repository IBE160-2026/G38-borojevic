---
title: 'Story 2.5: Course content, rings 2 to 6'
type: 'feature'
created: '2026-12-14'
status: 'done'
baseline_revision: 'd79577dcbc39e2755c192242fa9cd1031ba2e8e4'
review_loop_iteration: 0
followup_review_recommended: true
context:
  - '{project-root}/sprint/epic-2-context.md'
  - '{project-root}/docs/kursplan.md'
  - '{project-root}/docs/kilder.md'
warnings: [oversized]
deferred:
  - '#52 owner review of rings 2–6 (text against sources, illustrations against DESIGN.md) and the Dato/OK-endret cells in docs/kvalitetssikring.md'
---

<intent-contract>

## Intent

**Problem:** The Course has only ring 1 (`step-verneutstyr`). The approved plan (`docs/kursplan.md`, approved through #43 / PR #44) defines rings 2–6: the saw's safety equipment, start-up and kickback, fuel, time of year and tree assessment. None of them are written yet (FR-1, FR-2, NFR5, NFR8, NFR9, NFR13, UX-DR8).

**Approach:** Write five `content/course/<slug>.md` files and five flat SVG illustrations in `content/images/`, taken line by line from the plan's Ring 2–6 blocks. Add a pytest that checks each new step says what the story's acceptance criteria require. Let the existing pipeline (validator, zod parser, `/kurs` routes, stump) pick them up unchanged. Draft the owner's review record in `docs/kvalitetssikring.md` and open one `needs-owner` issue for the owner's check.

## Boundaries & Constraints

**Always:**
- Files, ids, orders and titles exactly as planned: `sagas-sikkerhetsutstyr.md` (`step-sagas-sikkerhetsutstyr`, 2, "Sagas sikkerhetsutstyr"), `oppstart-og-kast.md` (3, "Oppstart og kast"), `drivstoff.md` (4, "Drivstoff"), `arstid-og-vaer.md` (5, "Årstid og vær"), `vurder-treet.md` (6, "Vurder treet"). Illustration `images/<slug>.svg`.
- Frontmatter in the same shape and quoting as `content/course/verneutstyr.md`. `keyValues` values and captions are copied character for character from the plan, and every value is a quoted YAML string (`"5"`, `"50:1"`, `"10 l"`). `sourceIds` equal the plan's set, in the plan's order.
- `illustrationAlt` is the plan's "Tekstalternativ (idé)" text. It may be tightened so it matches the drawing exactly, but it must not describe anything that is not drawn.
- Body: only the claims on the plan's "Innhold" lines for that ring, in plan order, with the citation codes removed. Short paragraphs, bokmål, "du", no exclamation marks. Sentences may be joined or lightly reworded, but no fact, number or advice is added. Plan lines that are notes to the author and not course text are left out: ring 3's "Kurset gir ingen skadetall." Cross-references to other steps by name (ring 2 → «Oppstart og kast», ring 6 → «Regler») stay as plain text, not links.
- Each body states each of its key values as a word (the validator checks this): 5 and 3 (ring 2), 2 and skulderhøyde (ring 3), 50:1 and 10 l (ring 4), sen høst (ring 5), lodd (ring 6).
- Voice rules from `api/tests/content_rules.py` hold in every field: no "sertifikat", "godkjent"/"godkjente", "klar"/"klare"/"klart", "klarert", "trygg"/"trygt", "OK å felle", no "lovlig"/"tillat…"/"forbud…", no "3 m", and no "40 m".
- Illustrations follow the Design Notes: 640×480 `viewBox`, flat, the 13 palette colors only (no signal, stop, orange or red), 2 px ink outline on foreground figures and objects, none on landscape, no gradients, filters, `<image>`, animation or scripts. Each one shows its planned subject at its planned camera distance (2 Nærbilde, 3 Figur, 4 Nærbilde, 5 Figur, 6 Nærbilde) and looks clearly different from the others and from ring 1.

**Never:**
- No change to `docs/kursplan.md`, `docs/kilder.md`, `content/sources.json`, `content/course/verneutstyr.md`, `content/images/verneutstyr.svg`, the api app code, or any web code under `app/`, `components/`, `features/` or `lib/`. Rings 7–13 belong to Story 2.6, and motion and the README to Story 2.7.
- No claim, number or quote that is not on the plan's Innhold lines. The 3 m refuelling distance stays out: move away from the refuelling spot is advice with no distance. No injury statistics.
- Do not mark the owner's review as done in `docs/kvalitetssikring.md`. Do not close or edit issues this run did not create.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Validator, happy path | 6 course files, orders 1–6 | `uv run pytest` passes: plan match, sources, key values in body, palette, voice | none |
| Key value missing in body | e.g. "Lodd" not in `vurder-treet.md` body | pytest names the file and the value | test fails |
| Course after a reload | step 1 done in `felleklar:v1` | `/` shows "Hei igjen." / "Ring 2 venter.", "1 av 6 ringer er fylt", "Fortsett der du slapp: ring 2" | none |
| Ring-2 and ring-3 e2e tests | `N` = 6 | the Playwright tests that skipped while `N < 2` or `N < 3` now run and pass | fix the test only if it assumed one step; never weaken an assertion |
| Static build | `npm run build` | `/kurs/step-<slug>` for all six ids is prerendered (○ / ●) | none |

</intent-contract>

## Code Map

- `docs/kursplan.md:32-130` -- Ring 2–6 blocks: ids, titles, key values (value: caption), `sourceIds`, distance, illustration line, alt idea, Innhold lines with codes. The single source of the course text.
- `docs/kilder.md:117-166` -- the sourced subject matter behind those lines (saw equipment, checks, start-up, kickback, grip, fuel quotes, weather/season, "Før du starter"). Use it to check wording, never to add claims.
- `content/course/verneutstyr.md` -- the format to copy: frontmatter keys, quoting, flow-style `keyValues`, plain paragraphs.
- `content/images/verneutstyr.svg` -- the style to match: 640×480, header comment, landscape without outline, figures with `stroke="#2b2118" stroke-width="2" stroke-linejoin="round"`, Kari's face/hair/helmet shapes (reuse them for Kari in rings 3 and 5).
- `api/tests/content_rules.py:543-557` -- `ILLUSTRATION_COLORS`, the only colors allowed; `:570-589` banned SVG content; `:690-723` `_plan_problems` (order, title, key values and captions, sourceIds against the plan); `:726-776` `_course_step_problems` (id = `step-<file slug>`, key value as a word in the body, no `(CODE)` in body, Markdown limits, voice); `:200-205` the 3 m / 40 m / legal-word patterns.
- `api/tests/test_content.py:749-790` -- course fixtures (`course`, `ring1`, `_course_check`) and `test_course_has_no_problems`; `:242-288` the `test_about_says` pattern (what, regex) to copy for the new "course says" test.
- `api/app/core/content.py:110` -- `load_course()` reads every `content/course/*.md`; nothing needs registering.
- `web/scripts/copy-content.mjs` -- copies `content/` into `web/public/content/` before dev and build, so the new SVGs reach `/content/images/<slug>.svg` with no web change.
- `web/e2e/stump.spec.ts:188,216,402`, `web/e2e/progress.spec.ts:217,236,264,281`, `web/e2e/landing.spec.ts:430` -- tests skipped while `N < 2` / `N < 3`. They start running with this story and must pass. Branches that switch to the `N > 1` path: `progress.spec.ts:78,123,158-160,323-334,347`, `stump.spec.ts:109,271-278`, `course.spec.ts:270` ("Ferdig, neste ring" as the last Tab stop). `step-verneutstyr` stays order 1, so the hard-coded ring-1 references in `course.spec.ts:37-38,94` and `web/tests/content.test.ts:140-167` stay valid.
- `web/playwright.config.ts` -- starts `npm run dev` (port 3000) and the api, with `reuseExistingServer` outside CI. `copy-content` runs only at `predev`, so stop any dev server that was started before the new files existed. Otherwise it serves one step while the specs read N = 6 from `content/course`.
- `web/e2e/screenshot.spec.ts` -- runs only with `SCREENSHOT=1`. Do not regenerate `docs/skjermbilder/` in this story (Story 2.7 owns the screenshots).
- `docs/kvalitetssikring.md:11-18` -- says the review is kept "i en sjekkliste (steg, kilde, dato, OK/endret)". The checklist does not exist yet.

## Tasks & Acceptance

**Execution:**
- `content/course/{sagas-sikkerhetsutstyr,oppstart-og-kast,drivstoff,arstid-og-vaer,vurder-treet}.md` -- write each from its plan block, per Boundaries.
- `content/images/{sagas-sikkerhetsutstyr,oppstart-og-kast,drivstoff,arstid-og-vaer,vurder-treet}.svg` -- draw each per Design Notes.
- `api/tests/test_content.py` -- add `test_course_step_says(course, step_id, what, pattern)`, parametrized with the AC phrases in Design Notes ("Required statements"), matched case-insensitively on `normalise(step.body)`. Add `test_course_illustrations_are_distinct`: every course file has its own illustration path, and no two SVG files have the same content. Add `test_course_follows_the_plan_order`: the course ids, sorted by order, equal the first N plan ids.
- `web/e2e/*.spec.ts` -- run the full Playwright suite. Where a test that used to be skipped now fails only because it assumed one course step, fix the test. Record each such fix in the Auto Run Result.
- `docs/kvalitetssikring.md` -- add a section "## Gjennomgang av kursstegene" with a table `| Ring | Steg | Kilder | Dato | OK/endret |`. Add one row per ring 1–6. Leave Dato empty, and put "venter på eieren (#NN)" in OK/endret, where #NN is the ring 1 issue #46 for ring 1 and the new issue below for rings 2–6. Add one sentence saying that only the owner fills in Dato and OK/endret.
- GitHub -- create the `needs-owner` issue "Story 2.5: Se over tekst og illustrasjoner i ring 2–6 mot kildene og DESIGN.md", with one checkbox list per ring (each body sentence against its plan line and source codes, the illustration against its plan line and distance, the alt text against the drawing). Include the decisions in Design Notes for the owner to confirm. Add it to `deferred`.

**Acceptance Criteria:**
- Given the approved plan, when rings 2 to 6 are written, then `content/course/` holds six files with orders 1–6 and each new file has one illustration at its planned distance, a non-empty text alternative, its planned 1–3 key values and at least one source. `uv run pytest` passes.
- Given the saw-safety content, when the pytest "says" checks run, then `step-sagas-sikkerhetsutstyr` names the 5 parts and says not to use the saw if one is missing or does not work, and that the chain brake is tested before each use; `step-oppstart-og-kast` says start with the chain brake on, on the ground or between the legs, that the kickback zone is the upper part of the bar tip, never to cut with the tip and never above shoulder height.
- Given the fuel content, when the pytest "says" checks run, then `step-drivstoff` says stop the engine and let it cool before refuelling, use good-quality cans and no open flame, follow the saw's manual for the mix, and move the saw away from the refuelling spot before starting, with no distance.
- Given the time-of-year and tree-assessment content, when the pytest "says" checks run, then `step-arstid-og-vaer` covers late autumn and winter, nesting birds and foliage hiding rot in summer, and that a dangerous tree does not wait; `step-vurder-treet` covers lean, rot, wind and obstacles.
- Given every new illustration, when `uv run pytest` runs, then it passes the palette and SVG rules, no two course illustrations are the same file or content, and each shows its planned subject (checked by the owner in the new issue).
- Given the finished change, when `npm run build` and `npx playwright test` run, then the build passes with all six step pages prerendered, and the ring-2 and ring-3 tests run and pass with none skipped for "needs ring 2/3".
- Given the owner's review, when the run ends, then `docs/kvalitetssikring.md` has the draft checklist rows for rings 1–6 marked as waiting for the owner, and the review itself is in `deferred`.

## Spec Change Log

## Review Triage Log

### 2026-12-14 — Review pass
- verdicts: 40 findings — high 0, medium 6, low 27, false 7, maybe-false 0
- findings:
  - `[low]` `[patch]` Blind: ring 4's tank neck sits where ring 2's tag 5 marks the stop switch — confirmed (`drivstoff.svg` replaced the stop-switch rect at saw (212,176) with the neck). Fixed: stop switch restored at the ring-2 spot, neck moved behind it to saw x 186–206, can moved with it (`translate(232.5 181.8)`).
  - `[low]` `[patch]` Blind: ring 3 does not show the chain brake on, though the comment says so — confirmed (guard drawn as in ring 2). Fixed: front hand guard rotated 14° forward (`rotate(14 346 214)`) with a comment.
  - `[low]` `[patch]` Blind: ring 3 draws Kari kneeling, the spec says crouching, and the sources say nothing about kneeling — confirmed (left knee at ground level, y 420). Fixed: left leg redrawn bent with the boot flat on the ground. The comment now says "crouched".
  - `[low]` `[patch]` Blind: ring 4's rear handle (bark) blends into the bark-brown ground — confirmed (handle y 251–399 over ground from y≈350). Fixed: ground line moved down to y≈420, so the saw stands on it and keeps the bark-brown ground the spec asks for. Pebbles and cap moved onto the new ground.
  - `[false]` `[reject]` Blind: ring 4 alt says "heller drivstoff" but no fuel is drawn — the spout tip ends in the tank neck opening, so the fuel would be inside the tank. Pouring is shown by the tilted can in the neck.
  - `[low]` `[patch]` Blind: ring 4 shadow uses `fill-opacity` and mixes an off-palette tone — confirmed. Fixed as part of the ground move: the shadow is solid ink-secondary.
  - `[low]` `[reject]` Blind: ring 5 grass patches use `fill-opacity="0.6"` — the validator allows opacity on purpose (`test_svg_in_the_palette_passes`), and ring 1 uses it. The pale tint is cosmetic.
  - `[medium]` `[patch]` Blind: the five part names match anywhere, so the AC's list sentence could be deleted and the tests still pass; `kastvern` is never checked — confirmed (every name recurs later in the body). Fixed: new case anchored on the plan's list sentence, `5 sikkerhetsdeler: kastvern med kjedebrems, …, høyrehåndsvern og stoppkontroll`.
  - `[low]` `[patch]` Blind: "før hver bruk" and "kjedebremsen virker" are checked separately, so nothing ties the brake test to each use — confirmed. Fixed: patterns are now `kontroller sagen på 3 måter før hver bruk` and `kontroll 2, kjedebremsen virker`.
  - `[low]` `[patch]` Blind: `vind` matches any word containing it — confirmed. Fixed: word boundaries on the ring-6 patterns (`\bvind\b`, `\bråte\b`, `\bhindringer\b`, `\bhelling`).
  - `[medium]` `[patch]` Blind: "move away, with no distance" has no negative check; only the global 3 m rule exists — confirmed. Fixed: `test_course_step_never_says` with `COURSE_NEVER_SAYS` rejects any number with m/meter, or the word meter, in `step-drivstoff`.
  - `[low]` `[patch]` Blind: nothing guards ring 3 against injury figures or the leaked author note — confirmed. Fixed: `COURSE_NEVER_SAYS` rejects `%`/prosent and "skadetall" in `step-oppstart-og-kast`.
  - `[low]` `[patch]` Blind: `test_course_illustrations_are_distinct` compares raw text over every SVG in `images/` — confirmed. Fixed: it compares the drawing without comments and whitespace (`_svg_drawing`), and only over the course's own illustration paths.
  - `[low]` `[patch]` Blind: the checklist intro does not mention checking the illustration and alt text — confirmed. Fixed: an added sentence says the illustration is checked against the plan line, distance and DESIGN.md, and the alt text against the drawing.
  - `[low]` `[reject]` Blind: no test ties the checklist table to `content/course/` — would need a Markdown-table parser in the tests. Each story that adds rings adds its rows, and the table is the owner's record.
  - `[low]` `[patch]` Blind: the checklist's first line is a sentence fragment — confirmed. Fixed: it is rewritten as a full sentence.
  - `[low]` `[reject]` Blind: `#46` and `#52` are not links — the rest of `kvalitetssikring.md` writes issues the same way (`#14`), and GitHub shows the number.
  - `[low]` `[reject]` Blind: ring 3's quote «den vanligste motorsagulykken» has no speaker — this is the approved plan's wording, and the step page lists its sources. Adding a speaker would add text not on the plan line. The owner checks the text in #52.
  - `[low]` `[patch]` Blind: ring 3's face looks at the viewer while the body is in profile — confirmed (symmetric eyes). Fixed: eyes and mouth moved toward the saw.
  - `[low]` `[patch]` Blind: `<g transform="translate(0 0)">` in ring 2 does nothing — confirmed. Fixed: the transform is removed.
  - `[false]` `[reject]` Blind: the story spec is not in the diff — the spec is kept out of the review diff on purpose (it is the claims file), and it is committed with this change.
  - `[medium]` `[patch]` Edge: a distance could be added to the fuel step and the test labelled "with no distance" would still pass — same root cause as the Blind no-distance finding. Fixed by `COURSE_NEVER_SAYS`.
  - `[low]` `[reject]` Edge: an NFD-encoded course file would fail the å patterns — the files are NFC. Normalizing would guard a state nobody has shown happens here.
  - `[low]` `[patch]` Edge: SVGs in subfolders under `images/` are never compared — confirmed (`glob("*.svg")`). Fixed: the test loops over the course's illustration paths.
  - `[low]` `[patch]` Edge: copies that differ only in whitespace or comments pass the distinct check — same as the Blind finding. Fixed by `_svg_drawing`.
  - `[low]` `[reject]` Edge: the Kilder column can drift from `sourceIds` — same reason as the table-test finding above.
  - `[low]` `[reject]` Edge: ring 6 names step «Regler», which does not exist until ring 12 — the intent keeps that cross-reference as plain text, and Story 2.6 writes ring 12.
  - `[low]` `[patch]` Edge: the before-each-use claim is not linked to the brake test — same as the Blind finding. Fixed by the anchored patterns.
  - `[medium]` `[patch]` Verification gap: illustrations are never parsed as XML, so a malformed SVG passes every check — confirmed (`svg_problems` uses regexes only). Fixed: `svg_problems` parses with `xml.etree.ElementTree` and requires an SVG `<svg>` root. Added `test_svg_that_a_browser_cannot_show_is_reported` (4 cases). `test_svg_in_the_palette_passes` now wraps its snippets in a namespaced root.
  - `[medium]` `[patch]` Verification gap: `_plan_problems` compares `sourceIds` as sets, but the spec requires plan order and the page shows that order — confirmed. Fixed: the order is compared (duplicates are dropped first, since they have their own rule). Added a reordered ring-1 case to `test_course_step_not_in_the_plan_names_the_field`.
  - `[medium]` `[patch]` Intent: the tests check phrases, not meaning (the five parts, before each use, no distance) — same root causes as the Blind test findings, patched there.
  - `[low]` `[reject]` Intent: no automated check that the body adds nothing beyond the plan — a meaning-level check of the text against the plan and its sources is the owner's review (NFR9, #52) by intent.
  - `[low]` `[reject]` Intent: rings 2, 3 and 4 reuse the same saw drawing — the subject, distance and composition differ (numbered tags; Kari starting the saw; can and hand). One consistent saw is deliberate. The owner confirms "clearly different" in #52.
  - `[low]` `[patch]` Intent: ring 4's fuel opening sits where ring 2 labels the stop switch — same as the first Blind finding, patched there.
  - `[false]` `[reject]` Intent: the outline widths are compensated for scale — they render at about 2 px, as required. This is not a defect.
  - `[false]` `[reject]` Intent: ring 6's alt says the string hangs in front of the trunk, but it is beside it — the string is painted over the trunk and crosses the trunk edge at y≈349, so it hangs in front, with the lean read against it.
  - `[low]` `[reject]` Intent: ring 5's alt says "kald høstdag" and "ved" while Kari stands about 260 px away — this is the plan's alt-text idea, the frost marks and bare tree show cold late autumn, and "ved" means near.
  - `[false]` `[reject]` Intent: the app surface (build, e2e) is not exercised by the diff — the verification ran `npm run build` (all six step pages prerendered) and `npx playwright test` (104 passed, 2 opt-in skips), as recorded below.
  - `[false]` `[reject]` Intent: ring 3's "utrygg" versus the "trygg" ban — the validator matches whole words and allows "utrygt" on purpose, and this is the plan's wording.
  - `[false]` `[reject]` Intent: three tests where the Approach says "a pytest", and the distinct test covers every SVG — the Tasks ask for all three tests, and the SVG scope was narrowed by the patch above.

## Auto Run Result

- Summary: rings 2–6 of the Course are written from `docs/kursplan.md` (five `content/course/*.md` files and five flat SVG illustrations), with pytest checks for what each step must and must not say. The validator now also checks that SVGs are well-formed and that `sourceIds` follow the plan's order. A draft owner checklist is in `docs/kvalitetssikring.md`.
- Files changed:
  - `content/course/{sagas-sikkerhetsutstyr,oppstart-og-kast,drivstoff,arstid-og-vaer,vurder-treet}.md` -- rings 2–6, frontmatter and body from the plan.
  - `content/images/{sagas-sikkerhetsutstyr,oppstart-og-kast,drivstoff,arstid-og-vaer,vurder-treet}.svg` -- flat illustrations in the DESIGN.md palette.
  - `api/tests/test_content.py` -- `COURSE_SAYS`/`test_course_step_says`, `COURSE_NEVER_SAYS`/`test_course_step_never_says`, `test_course_illustrations_are_distinct`, `test_course_follows_the_plan_order`, an XML-parse test and a sourceIds-order case.
  - `api/tests/content_rules.py` -- `svg_problems` parses the SVG as XML and requires an `<svg>` root; `_plan_problems` compares `sourceIds` in order.
  - `docs/kvalitetssikring.md` -- section "Gjennomgang av kursstegene" with rows for rings 1–6, waiting for the owner.
- Review: 40 findings. 23 rows patched: high 0, medium 6 (4 root causes: test phrases, no-distance check, XML parse, sourceIds order), low 17. 17 rejected (7 false, 10 low), each with its reason in the triage log. Nothing new deferred. The owner's review stays in `deferred` as #52.
- Errors found in the AI-generated code:
  - Ring 4 put the tank neck on the stop switch's spot.
  - Ring 3 drew Kari kneeling, not crouching, and did not show the chain brake on.
  - Ring 4's saw blended into ground of the same color.
  - The "says" patterns were too loose to catch the AC's regressions.
  - The no-distance and no-injury-figures rules were untested.
  - The distinct-illustration test compared raw text.
- Follow-up review recommended: true. The ring 3 and ring 4 illustrations were redrawn in this pass (Kari's crouch, the tilted chain-brake guard, the moved tank neck, the lowered ground), and the new geometry has not been looked at as a rendered image. Rendering needed an approval that an unattended run cannot get. The risk to check is that the new shapes overlap or read wrongly on the step pages.
- Verification (after the patches):
  - `uv run ruff check`: pass.
  - `uv run ruff format --check`: pass.
  - `uv run pytest`: 266 passed.
  - `npm run lint`: pass.
  - `npm run format:check`: pass.
  - `npm test`: 227 passed.
  - `npm run build`: pass; `/kurs/step-verneutstyr`, `/kurs/step-sagas-sikkerhetsutstyr` and 4 more paths are prerendered (○).
  - `npx playwright test`: 104 passed, 2 skipped (the opt-in `screenshot.spec.ts`).
- Residual risks: the illustrations are checked only by the palette and SVG rules and by reading the coordinates. How they look is the owner's check in #52.
- E2e test fixes: none. The ring-2 and ring-3 tests that skipped while `N < 2` / `N < 3` (`stump.spec.ts:188,216,402`, `progress.spec.ts:217,236,264,281`, `landing.spec.ts:430`) now run and pass unchanged. `npx playwright test`: 104 passed, 2 skipped (the opt-in `screenshot.spec.ts` tests, `SCREENSHOT` unset).
- Owner issue: #52 (`needs-owner`). Checklist rows for rings 1–6 drafted in `docs/kvalitetssikring.md`, all waiting for the owner.

## Design Notes

**Required statements** (pytest `test_course_step_says`, one parametrized case per pattern; each is a regex searched in `normalise(step.body)`; `…` means `[^.]*`, inside one sentence). The patterns follow the plan's wording. If a reworded sentence stops matching, move the wording back toward the plan instead of loosening the pattern.
- `step-sagas-sikkerhetsutstyr`: `kjedebrems`; `gassperre`; `kjedefanger`; `høyrehåndsvern`; `stoppkontroll`; `ikke bruk sagen…mangler eller ikke virker`; `før hver bruk`; `kjedebremsen virker` (check 2 tests the chain brake).
- `step-oppstart-og-kast`: `kjedebremsen på`; `på bakken`; `mellom bena`; `kastsektoren er den øvre delen av sverdspissen`; `aldri sverdspissen`; `aldri over skulderhøyde`.
- `step-drivstoff`: `stopp motoren…kjøle seg`; `kanner av god kvalitet`; `aldri åpen ild`; `følg bruksanvisningen`; `flytt sagen bort…før du starter`.
- `step-arstid-og-vaer`: `sen høst og vinter`; `hekker`; `løvet skjule råte`; `farlig tre…venter ikke`.
- `step-vurder-treet`: `helling`; `råte`; `vind`; `hindringer`.

**Approved cans.** The story's AC says "approved cans". The voice rule bans "godkjent" in all its forms, and DSB says "good quality cans and containers". The plan uses "kanner av god kvalitet", and so does the course. This is noted in the owner issue.

**Kari.** In rings 3 and 5 Kari follows UX-DR8 (moss green jacket, brown bob, ochre helmet). Reuse the head, hair and helmet shapes from `verneutstyr.svg`. In ring 3 she also wears the visor and ear defenders, the dark moss chainsaw trousers and the boots. Ring 1's jacket is ochre because the plan asked for a signal jacket. This is noted in the owner issue.

**Illustrations** (all 640×480; every saw is drawn in moss, bark, ochre and ink, never orange):
- Ring 2, Nærbilde: one large saw seen from the side, filling the frame, on a plain ground background with no horizon. Five small path-sand label tags with ink numerals 1–5 and thin ink leader lines point to the front hand guard (chain brake), the throttle lockout, the chain catcher under the bar root, the right-hand guard on the rear handle, and the stop switch. Tags are rounded rectangles, not circles.
- Ring 3, Figur: Kari seen from the side, crouching, starting the saw on the ground: her right boot in the rear handle, her left arm straight on the front handle, her right hand pulling the starter cord. The upper part of the bar tip has a hatched zone (ink-secondary diagonal hatching on path-sand) marking the kickback zone. Landscape: meadow ground and two distant conifers.
- Ring 4, Nærbilde: a hand (skin, bark-light glove cuff) tilts a moss-deep fuel can with a spout into the saw's tank cap. The saw sits still on bark-brown ground. No flame, no smoke, no running engine.
- Ring 5, Figur: Kari stands beside a large leafless deciduous tree on pale frozen ground (surface / ground tones with a few frost marks) and looks up into the bare crown. A low pale sky. No leaves, no snowfall motion lines.
- Ring 6, Nærbilde: a trunk section fills the frame, leaning a little to one side. A hand holds a string with a nut (bark-light hexagon) hanging straight down in front of the trunk, so the gap between the string and the trunk edge shows the lean.

**Owner review.** The owner's check of the text against the sources and the record in `docs/kvalitetssikring.md` are owner-only (NFR9). The agent drafts the checklist rows and the issue, and does not tick anything.

## Verification

**Commands:**
- `cd api && uv run ruff check && uv run ruff format --check && uv run pytest` -- expected: all pass, including the new course tests
- `cd web && npm run lint && npm run format:check && npm test` -- expected: all pass
- `cd web && npm run build` -- expected: passes; the build output lists the six `/kurs/step-*` pages as prerendered
- `cd web && npx playwright test` -- expected: all pass; no test skipped with "needs ring 2" or "needs ring 3"

**Manual checks (if no CLI):**
- Open each new SVG (for example in a browser) and compare it with its plan line: subject, distance, no orange or red, and different from the other five.
