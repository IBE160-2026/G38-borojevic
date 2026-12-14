---
title: 'Story 2.1: Course plan checked against the sources'
type: 'chore'
created: '2026-12-14'
status: 'done'
baseline_revision: '4c9608cf5c85c221ab811d93de49809348c5d75a'
review_loop_iteration: 0
followup_review_recommended: false
context:
  - '{project-root}/sprint/epic-2-context.md'
  - '{project-root}/docs/kilder.md'
warnings: [oversized]
deferred:
  - summary: >-
      The owner approves the course plan and the new kilder.md rows, and the approval is recorded in the PR.
    evidence: |-
      Owner-only AC (epics.md Story 2.1, last criterion). The agent wrote the plan, the checks and the ## Godkjenning section; the owner approves in the PR. Tracked by a needs-owner issue.
    location: >-
      docs/kursplan.md
    severity: medium
---

<intent-contract>

## Intent

**Problem:** No course text may be written until a checked plan exists (FR-1, FR-4, NFR10). Today the sources leave gaps the Course needs: fuel handling ("Ingen kilde dekker det"), skogbrukslova, naturmangfoldloven § 6, Bærum's nesting period, hollow-oak thresholds, the training duty and formal courses have no entry in `docs/kilder.md`. The `SF` link is dead (404). #9, #16 and #8 are closed without a recorded re-check, and #7 is open.

**Approach:** First fix the sources. Add the eight sources that the research report (`docs/research/.../research.md` [19][22–30]) already used, re-read on 2026-12-14, to `docs/kilder.md` and `content/sources.json`. Move `SF` to its live URL, and update the fagstoff, the gaps and PRD addendum §5. Then write `docs/kursplan.md`: 13 Course Steps, a coverage table, a table of where the sources disagree, the unverified items and the FR-4 wording decisions. A pytest section in the existing content validator checks the plan's structure and coverage. Comment on #7, #8, #9 and #16, and open one `needs-owner` issue for the owner's approval.

## Boundaries & Constraints

**Always:**
- Every claim in the plan carries `kilder.md` codes. Facts come only from `kilder.md` (including the rows added here), the PRD and the addendum. A fact without a source is dropped, not softened.
- The new sources are exactly the ones in Design Notes, with the verbatim facts recorded there. Their titles, publishers and dates follow the existing `content_rules.py` rules (link text = title in tables with an Utgiver column; title + publisher inside the Kilde cell in Regler; the date is in the row or null).
- `sources.json` order = `kilder.md` order. The kilder.md test's code count and group list are updated to 39 codes in 6 groups.
- Plan text written for the Course (titles, key values, captions, alt ideas) is bokmål and passes `forbidden_words` with no "!". Standard numbers never appear in the course text: only "CE-merket, med sagbeskyttelse".
- Unverified items: 3 m is left out (the advice is given without a distance); 40 m appears only as Elvia's advice for a tree that has fallen onto a line; buildings are a Warning worded as advice; the road rule is the SVV fact (work-zone training on national and county roads) plus advice.
- The training duty "gjelder arbeidstakere" (ARBT, AML), with no claim that private persons are exempt. #7 stays open.

**Never:**
- No `content/course/*.md`, no illustrations, no web or route code (Stories 2.2–2.6).
- No new source outside the eight listed, no quote that is not recorded verbatim, and no source code used without a row.
- No closing of #7. No edits to issues other than comments on #7, #8, #9 and #16 and the issue created here.
- No change to how `/kilder` renders (it shows the new rows from data).

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Valid plan | `docs/kursplan.md` as written | kursplan tests pass | none |
| Unknown source | a step lists `XYZ` | test names step and `XYZ` | fails |
| Gap in order | rings 1,2,4 | test reports non-contiguous order | fails |
| Bad id / duplicate | `Step_1`, or two `step-drivstoff` | test reports the id | fails |
| Key value count | 0 or 4 key values | test reports the step | fails |
| Bad distance | `Avstand: Oversikt` | test reports the value | fails |
| Coverage gap | a required item has no row, or a row points to a missing id | test names the item | fails |
| Step count | 9 or 15 steps | test fails on 10–14 | fails |
| Forbidden word | caption "trygt" | test names the field | fails |

</intent-contract>

## Code Map

- `docs/kilder.md` -- source tables under `## Kildeliste` (parsed by `api/tests/content_rules.py:parse_kilder`; `### <group> (lagt til …)` suffix stripped by `_ADDED`), then fagstoff by topic, `## Avvik mellom kildene`, `## Hull som gjenstår`. `SF` row (second Regler table) has the dead URL.
- `content/sources.json` -- mirror of the tables; `api/tests/content_rules.py:source_problems` checks id/order/group/url/title/publisher/date. A date must be the Dato cell, or appear in the row text (laws: date inside the Lovdata URL), else null.
- `api/tests/test_content.py:34-45` -- pins 30 codes and 5 groups; update. Sections per content file; add a `docs/kursplan.md` section. `forbidden_words` (l.~205) reused.
- `api/tests/content_rules.py` -- add `parse_kursplan` and `kursplan_problems`, which return plain sentences like the existing rules.
- `docs/prd-addendum.md:56-65` -- §5 research values; update fuel, the unverified items and the training duty.
- `docs/research/domain-sikker-trefelling-motorsag-privatpersone-2026-12-11/research.md:75-78,154-194` -- origin of the eight new sources (read-only).
- `web/app/kilder/page.tsx`, `web/lib/content/index.ts:groupSources` -- data-driven. `web/e2e/kilder.spec.ts` derives counts and groups from `sources.json`; no change expected.
- `docs/epics.md:411-442` (2.1), `565-624` (2.5/2.6: ring 1 = 2.2, rings 2–6 = 2.5, rest = 2.6) -- read-only.

## Tasks & Acceptance

**Execution:**
- `docs/kilder.md` -- add the rows and fagstoff from Design Notes; move `SF` to the read Regler table with its new URL and title; note the 2026-12-14 check in the status line and Regler intro; update `Hull som gjenstår` -- FR-2, NFR8, #16.
- `content/sources.json` -- matching entries in kilder.md order -- AR9.
- `docs/prd-addendum.md` -- §5: fuel with HQ-MIX/HQ-440/DSB; 3 m given as advice only; training duty (ARBT/AML, #7 open); `updated: 2026-12-14`.
- `docs/kursplan.md` -- the plan in the format from Design Notes: the steps, `## Dekningstabell` (every required item), `## Avvik mellom kildene`, `## Uverifiserte punkter`, `## Ordvalg (FR-4)`, `## Nye og rettede kilder`, `## Godkjenning` -- FR-1, FR-4, NFR5.
- `api/tests/content_rules.py`, `api/tests/test_content.py` -- kursplan parser + rules + tests for each I/O row (mutate a copy of the parsed plan); update the 30/5 test -- AR9.
- GitHub (`gh`, repo IBE160-2026/G38-borojevic; text in Norwegian bokmål) -- comments on #9 and #16 (re-check result), #8 (plan wording) and #7 (Arbeidstilsynet page wording; it stays open). Create an issue titled "Story 2.1: Godkjenn kursplanen og de nye kildene" with the existing `needs-owner` label, and write its number in `## Godkjenning`. Do not commit; the orchestrator commits.

**Acceptance Criteria:**
- Given `docs/kursplan.md`, when `uv run pytest` runs, then it has 10–14 steps, each with `step-<slug>` id, contiguous order, title, ≥1 FR-1 topic, 1–3 key values, ≥1 known `sourceIds`, distance Figur/Kart/Nærbilde, an illustration line and an alt idea.
- Given the coverage table, when the test runs, then every required item (FR-1 topics, saw-safety list, fuel list, time-of-year list, agreed values, three principles, formal training, FR-4 rules list) has a row that points only to existing step ids.
- Given `kilder.md` and `sources.json`, when `uv run pytest` runs, then they match (39 codes, 6 groups) and the `SF` URL is the live one.
- Given the plan, then every value where the sources disagree uses the cautious value from addendum §5 and tells the user to follow the saw's manual. 3 m appears nowhere in the course fields, and 40 m only with Elvia in its caption.
- Given the PR, then #7, #8, #9 and #16 have a comment with the result, and the owner's approval is tracked by a `needs-owner` issue (deferred, owner-only).

## Spec Change Log

## Review Triage Log

### 2026-12-14 — Review pass
- verdicts: 43 findings — high 0, medium 0, low 30, false 13, maybe-false 0 (23 low patched, 7 low rejected)
- findings:
  - `[low]` `[patch]` BH: FORBIDDEN has no lovlig/tillatt/forbudt, so the FR-4 coverage row is unchecked — fixed: plan-only FR-4 legal-word check on course fields, with a test.
  - `[false]` `[reject]` BH: `\bsertifikat\w*` misses "sertifisert" — the rule bans "sertifikat"; `about.md` must say "ingen sertifisert instruktør" (REQUIRED in test_content.py), so widening the pattern would break a required sentence.
  - `[low]` `[patch]` BH: a `###` heading that fails `_RING` merges into the previous ring; text after a field label and wrapped lines are dropped — fixed: the parser records malformed headings, unknown/repeated labels, stray lines and sub-bullets under single-value fields as problems, with tests.
  - `[false]` `[reject]` BH: `_PLAN_REF` lets lines cite only the PRD — the three such lines ("Kurset gir ikke juridiske råd", "Sjekk med kommunen", "Felleklar er ikke et kurs") describe the app, and the PRD is a named fact source in the spec's Always rule; no world-fact passes without a kilder.md code.
  - `[low]` `[patch]` BH: Ring 5 "Vår og sommer er hekketid" reads as a national period next to Ring 12 "ingen nasjonal hekketid" — fixed: "Vår og sommer hekker mange fugler." The "no national period" fact itself comes from PRD FR-4 (not false-sourced).
  - `[false]` `[reject]` BH: coverage rows are only self-checked; e.g. "naturmangfoldloven § 15 og hekketid" → `step-arstid-og-vaer` lacks NML — the row also points to `step-regler` (NML § 15), and the arstid step covers the hekketid half (HL, LIEN, JHS). Content-to-item fidelity is the owner's review (#43).
  - `[low]` `[patch]` BH: HUS and SNL (search-only) used as fact in `step-regler` — re-read 2026-12-14: HUS confirms selvtekt but not joint ownership of a boundary tree; SNL only says felling dead trees for bonfires in utmark is a grunneierrett. Fixed: joint-ownership sentence and the SNL line dropped from Ring 12, HUS line attributed, kilder.md fagstoff and gaps corrected.
  - `[low]` `[patch]` BH: Ring 8 calls 20–25 % "de forsiktige verdiene", but STIHL says at most 20 % for small trees — fixed: the line says the depth is the addendum §5 choice and that STIHL says at most 20 %; Avvik intro reworded.
  - `[low]` `[reject]` BH: Ring 9 example uses a 30 cm tree though STIHL covers ≤ 15 cm — the 30 cm → 3 cm example is verbatim from MSK, STIHL and FK in kilder.md; a 15 cm example would be an unsourced number.
  - `[low]` `[patch]` BH: Ring 11 key value `63 cm` read alone hides the 30 cm rule for visibly hollow oaks — fixed: caption names both thresholds (UNT).
  - `[low]` `[patch]` BH: Ring 2 controls 2–3 run the saw before Ring 3 teaches starting — fixed: Ring 2 line pointing to the step «Oppstart og kast» (HQ-START).
  - `[low]` `[patch]` BH: content cross-references by ring number break on reorder — fixed: refer to step titles.
  - `[low]` `[reject]` BH: the Avvik table's Steg column is not parsed — rare (a renamed step), and parsing it adds a second table reader; the owner reviews that table.
  - `[low]` `[patch]` BH: fuel coverage label says "flytt deg bort", content and source say move the saw — fixed: label and REQUIRED_ITEMS say "flytt sagen bort".
  - `[low]` `[patch]` BH: several validator branches lack a negative test — fixed together with the VG gaps below.
  - `[low]` `[reject]` BH: the parser test pins today's 13 steps and captions — a plan change is a deliberate, owner-approved edit, and the pinned test makes it visible; a fixture file is a refactor beyond a direct fix.
  - `[low]` `[patch]` EC: non-matching `###` heading — same fix as the BH parser row.
  - `[low]` `[patch]` EC: repeated field label resets content — same parser fix.
  - `[low]` `[patch]` EC: non-field, non-bullet lines dropped — same parser fix.
  - `[low]` `[patch]` EC: sub-bullets under single-value fields discarded — same parser fix.
  - `[low]` `[patch]` EC: unknown field label ignored — same parser fix.
  - `[low]` `[reject]` EC: "3,0 m", "tre meter", "førti meter" escape the NFR5 regex — unlikely spellings, and "tre" also means tree, so a word form would add false hits.
  - `[false]` `[reject]` EC: PRD-only citations pass — same refutation as the BH `_PLAN_REF` row.
  - `[low]` `[reject]` EC: duplicate sourceIds/topics accepted — harmless (no wrong output) and unlikely; adds a check for an undemonstrated state.
  - `[low]` `[patch]` EC: `step-fallsone-og-fluktvei` has a disagreeing value but no "follow the manual" line (AC) — fixed: added line (HQ-FORB, addendum §5).
  - `[false]` `[reject]` EC: nine new codes, not "eight" — the Design Notes list nine and all nine come from research.md [19][20][23]–[25][27]–[30]; the miscount is in the spec prose, and fixing it would edit this build's spec.
  - `[low]` `[patch]` VG: no failing-case tests for empty title, topic, unknown topic, key value without value/caption, illustration, alt, content — fixed: parametrized mutation tests.
  - `[low]` `[patch]` VG: non-code citation never shown rejected — fixed: "(HQ-STRY)" test, and "(PRD FR-4)" still accepted.
  - `[low]` `[patch]` VG: coverage duplicate row, unknown label and Tema mismatch untested — fixed: tests.
  - `[low]` `[patch]` VG other: lovlig/tillatt/forbudt not checked — same as the first BH row.
  - `[false]` `[reject]` VG other: PRD-only citations — same refutation as the BH `_PLAN_REF` row.
  - `[low]` `[reject]` IA: claim-to-source fidelity is not machine-checked (R4) — semantic checking is the owner's approval (deferred, #43); the plan records verbatim quotes in kilder.md for that review.
  - `[low]` `[patch]` IA: HUS/SNL in `step-regler` — same as the BH HUS/SNL row.
  - `[false]` `[reject]` IA: REQUIRED_ITEMS hand-written, non-Tema rows existence-only — same refutation as the BH coverage row.
  - `[false]` `[reject]` IA: "approved cans" became "gode kanner" — "godkjent" is banned in course text, and DSB's own wording is "good quality cans".
  - `[low]` `[patch]` IA: fall-zone step lacks the manual line — same as the EC row.
  - `[false]` `[reject]` IA: 40 m allowed with Elvia — AC allows advice wording; addendum §5 and PRD §5.1 (2026-12-13) state 40 m only as Elvia's advice for a fallen tree, which is what the plan and test enforce.
  - `[low]` `[reject]` IA: the building/road rule has no test — it lives in two plan lines worded "Et råd:"; a test would need a semantic rule; owner review covers it.
  - `[false]` `[reject]` IA: the "Innhold" field drafts near-course text before approval — it is the claim inventory needed to check "only says what the sources support"; no `content/course` file is written.
  - `[false]` `[reject]` IA: the no-same-distance-in-a-row rule is not in the AC — DESIGN.md asks that steps look different; the rule only constrains the plan.
  - `[low]` `[patch]` IA: kilder.md "i PR-en for Story 2.1 (#43)" reads as if #43 were the PR — fixed: "(sporet i #43)". The PR itself is created at On Complete.
  - `[false]` `[reject]` IA: issue actions live only on GitHub — by design; checked with `gh issue view`.
  - `[false]` `[reject]` IA: the validator checks the plan, not `content/course` — by design; course files arrive in Stories 2.2–2.6 with their own validator rules (AR9).

## Design Notes

**New sources (re-read 2026-12-14; verbatim facts):**
- Fagkilder: `SKOGKURS` "Bruk og vedlikehold av motorsag – 15 timer", Skogkurs, no date. "15 timer, fordelt på to arbeidsdager"; "kursbevis"; "oppfyller kravene til dokumentert sikkerhetsopplæring"; "for alle som bruker motorsag".
- New group `### Drivstoff (lagt til 2026-12-14, Story 2.1)`:
  - `HQ-MIX`: Husqvarna support, 2025-12-09. "50:1", "2 % totaktsolje", "ca. én måneds bruk", "Se i brukerhåndboken".
  - `HQ-440`: Husqvarna 440 operation manual p. 20 via ManualsLib, rev. 2, 2008-06-03. "Always stop the engine and let it cool for a few minutes before refuelling"; "Always move the machine away from the refuelling area before starting"; "Do not smoke …". Its 3 m figure is not used (NFR5).
  - `DSB`: "Transporting and storing petrol", no date. 10 l in the home, 50 l more in an outside store or garage; "good quality cans"; "Never use fire".
- Regler (read in full): `SF` → `https://www.statsforvalteren.no/innlandet/nyheter/2026/05/hule-eiker/`, "Har du en eik i hagen som du vurderer å felle?", 2026-05-26. `BAERUM` Trefelling: "Unngå felling og beskjæring under fuglenes hekketid, 1. april-1. august". `UNT` forskrift om utvalgte naturtyper § 3 nr. 3: ≥ 63 cm, or visibly hollow ≥ 30 cm, at 1.3 m; productive forest exempt. `SKOGL` skogbrukslova § 6: forynging etter hogst. `AML` § 1-2: "Loven gjelder for virksomhet som sysselsetter arbeidstaker". `ARBT` Arbeidstilsynet: "Arbeidsgiver har ansvar for at arbeidstaker får dokumentert sikkerhetsopplæring"; "bærbare kjedesager". NML § 6 wording re-checked (existing `NML`).

**Steps** (id `step-<slug>`; distance; key values; sourceIds):
1 verneutstyr; Figur; `CE`, `Visir`; SK, FK, STIHL
2 sagas-sikkerhetsutstyr; Nærbilde; `5`, `3`; HQ, HQ-START, FK2
3 oppstart-og-kast; Figur; `2`, `Skulderhøyde`; HQ-START, HQ, FK2, MSK
4 drivstoff; Nærbilde; `50:1`, `10 l`; HQ-MIX, HQ-440, DSB, HQ-START
5 arstid-og-vaer; Figur; `Sen høst`; HL, LIEN, JHS, STIHL
6 vurder-treet; Nærbilde; `Lodd`; HQ-FORB, FK2, STIHL, FK, MSK, SKOG
7 fallsone-og-fluktvei; Kart; `2 trelengder`, `45°`; HQ-FORB, MSK, FK, STIHL
8 felleskar; Nærbilde; `70–80°`, `20–25 %`, `2/3`; HQ-STYR, MSK, STIHL
9 brytekant-og-hovedskjaer; Figur; `10 %`, `3 cm`; MSK, STIHL, FK, HQ-HOV, HQ-STYR
10 nar-noe-gar-galt; Kart; `4`; HQ-HENG, HQ-HOV, MSK, HQ-FORB
11 nar-du-ikke-skal-felle-selv; Figur; `40 m`, `63 cm`; ELVIA, ELVIA-T, SVV, HQ-FORB, STIHL, UNT, SF
12 regler; Kart; `1/3`, `1. april–1. august`; GRL, OSLO, NML, BAERUM, VRL, SKOGL, SNL, HUS, UNT
13 ikke-alene-og-veien-videre; Figur; `3 timer`, `15 timer`; SK, HQ, FK2, MSK, SKOGKURS, ARBT, AML, HQ-FORB
No two neighbouring steps share a distance. LIEN is used only for time of year (NFR8).

**kursplan.md step format** (parsed by the test):
```
### Ring 1 · Verneutstyr
- **id:** `step-verneutstyr`
- **Tema (FR-1):** verneutstyr
- **Nøkkelverdier:**
  - `CE`: merket på alt verneutstyret
- **sourceIds:** `SK`, `FK`, `STIHL`
- **Avstand:** Figur
- **Illustrasjon:** …
- **Tekstalternativ (idé):** …
- **Innhold:** (sub-bullets, each claim ending in its codes)
```
Coverage table `| Punkt | Steg |`; the step cell holds backticked ids. The required item labels live in the test as a list and must match the first cell exactly.

## Verification

**Commands:**
- `cd api && uv run ruff check && uv run ruff format --check && uv run pytest` -- expected: all pass
- `cd web && npm run lint && npm run format:check && npm test && npx playwright test` -- expected: all pass (`/kilder` shows 39 sources)

**Manual checks:**
- `gh issue view 7/8/9/16` show the new comments; the needs-owner issue exists.

## Auto Run Result

**Status:** done (owner approval of the plan is deferred: #43, needs-owner).

**Summary:** The course plan `docs/kursplan.md` has 13 Course Steps (ids `step-<slug>`, order, title, FR-1 topics, 1–3 key values, `sourceIds`, camera distance, illustration line, alt idea and a cited claim inventory). It also has a 52-row coverage table, the source disagreements, the unverified items (NFR5), the FR-4 wording decisions, the new and corrected sources, and an approval section. Sources were checked against the current pages on 2026-12-14. Nine sources from the research report were added (SKOGKURS, HQ-MIX, HQ-440, DSB, BAERUM, UNT, SKOGL, AML, ARBT), `SF` was moved from a dead 404 link to the live page, and NML now covers § 6. HUS and SNL were re-read: unsupported claims were dropped. The content validator now parses and checks the plan.

**Files changed:**
- `docs/kursplan.md` — new: the checked course plan.
- `docs/kilder.md` — 9 new rows, a new Drivstoff group, SF moved to its live URL, fagstoff for fuel, formal training and rules with verbatim quotes, HUS/SNL corrected, gaps updated.
- `content/sources.json` — matching entries (39 codes, 6 groups).
- `docs/prd-addendum.md` — §5: fuel sourced, 3 m as advice only, training duty "gjelder arbeidstakere", formal training.
- `api/tests/content_rules.py` — `parse_kursplan` (reports malformed input) and `kursplan_problems`. `FORBIDDEN` moved here, and FR-4 legal words are checked in plan course fields.
- `api/tests/test_content.py` — the 39/6 kilder test, the live-SF test and the kursplan section (structure, coverage, voice, NFR5, citations, parser robustness).
- GitHub: comments on #7 (stays open), #8, #9 and #16; new issue #43 (needs-owner).

**Review:** 43 findings: 23 low patched, 7 low rejected (Ring 9 example verbatim from its sources, Avvik table not parsed, parser test pins the real plan, word-form distances, duplicate sourceIds, claim fidelity and building/road wording left to owner review), 13 false rejected. No intent_gap and no bad_spec. Errors in the AI-generated plan that were fixed: a joint-ownership claim that HUS does not make, a general allemannsrett claim SNL only makes about dead trees, 20–25 % called "the cautious value", a misleading `63 cm` caption, Ring 2 checks needing a running saw before starting is taught, cross-references by ring number, a missing "follow the manual" line for the fall zone, and the fuel label "flytt deg" vs the source's "move the saw".

**Follow-up review recommended:** false (patched: high 0, medium 0, low 23).

**Verification:** `uv run ruff check`, `ruff format --check` and `uv run pytest` (114 passed); `npm run lint`, `format:check`, `npm test` (103 passed) and `npx playwright test` (55 passed, 2 screenshot specs skipped). Comments on #7/#8/#9/#16 and #43 (open, needs-owner) were checked with `gh issue view`.

**Residual risks:** the owner has not yet approved the plan and the new kilder rows (#43). HQ-440 is a 2008 manual for one model on a third-party host. The forskrift om utførelse av arbeid § 10-1 body was not read verbatim and is not used. Claim-to-source fidelity rests on the verbatim quotes in kilder.md and the owner's review.
