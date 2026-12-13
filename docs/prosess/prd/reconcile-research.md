# Reconciliation: domain research vs PRD + addendum

Input: `.docs/planning-artifacts/research/domain-sikker-trefelling-motorsag-privatpersone-2026-12-11/research.md`
Checked against: `prd.md`, `addendum.md` (2026-12-11).
Excluded by owner decision (not gaps): 15 cm hard stop (now Warning >= 20 cm, Hard Stop > 70 cm); building/road as Warning.

Severity: High = safety content or a claim that could mislead users; Medium = weakens testability or traceability; Low = polish.

## G1. Saw safety components, kickback and cutting rules are not in the PRD (High)
- Research (§2 Saga, [3][4][10][2]): do not use the saw if chain brake, throttle lock, chain catcher, right-hand guard or stop control is missing or not working. Before each use, test that the brake releases by itself, that it works, and that the chain gets oil. Start with the brake on, on the ground or between the legs. The kickback zone is the upper part of the bar tip: never use the tip against the tree, never saw above shoulder height.
- PRD/addendum: FR-1 only says "pre-use saw check" and "safe start-up". "Kickback/kast" does not appear anywhere. Addendum §5 lists PPE but no saw-check or kickback values.
- Suggested fix: add to FR-1 consequences: the course states (a) the saw-component list and the "do not use if missing or faulty" rule, (b) the three pre-use checks, (c) start with brake on on the ground or between the legs, (d) kickback zone, never use the tip, never above shoulder height. Add the same values to addendum §5. Add "kickback" to the Glossary.

## G2. "No training duty for private persons" is stated as fact; research says it is an inference (High)
- Research (Sammendrag #1, §1 Opplæring, Anbefaling 2, Åpne spørsmål): the duty applies to employees [22][23][24]. That it does not apply to private persons is an inference (medium confidence). "No authority says it outright." Written confirmation from Arbeidstilsynet is outstanding.
- PRD: Vision says flatly "Private persons ... have no training duty". FR-4 requires the app to describe the duty as applying to employees, not private persons. Open Question 1 exists, but nothing says the user-facing wording must stay hedged until confirmed.
- Suggested fix: require wording such as "kravet om dokumentert opplæring gjelder arbeidstakere" with a link to [22]-[24], and ban "privatpersoner har ingen opplæringsplikt" as a flat claim until Open Question 1 is closed. Soften the Vision sentence to match.

## G3. Depth of felling notch: PRD does not use the conservative value (Medium)
- Research (§2 table, Sammendrag "forsiktigste verdien", Anbefaling 3): depth is 20-25 % [6] or max 20 % [9]. Where sources differ, use the most cautious value.
- PRD: FR-1 states "20-25 % of the diameter deep". Addendum §5 admits "one source says at most 20 %" but keeps 20-25. This contradicts the PRD's own principle in §4.1 and §4.3 ("most cautious value"). Addendum uses the conservative value for the tree-length distance, so the rule is applied inconsistently.
- Suggested fix: state "about 20 % (up to 25 % in some sources; follow the saw manual and take a course)". Same for the other spread values: the notch angle spread is 60-90° across sources and applies to the standard method only [6]; the hinge is "at least 10 %, preferably not over 15 %" [2][9][11].

## G4. Hinge range and notch width reduced or dropped (Medium)
- Research (§2 table): hinge at least 10 %, preferably not over 15 %. Notch width at least 2/3 of the diameter innermost [2] (one source, medium). Main cut parallel to the notch, level with or slightly above the undercut. Wedge or felling lever before the tree settles [6][7][2].
- PRD: FR-1 says "hinge about 10 %". The range exists only in addendum §5. Notch width and main-cut position are missing. Wedges are named as a topic but with no testable value.
- Suggested fix: FR-1 consequence "hinge at least 10 %, preferably not over 15 %". Mark notch width as single-source: include it only with a source or leave it out ("claims without a source are removed").

## G5. Source/version/staleness metadata is not visible to users or tracked (Medium)
- Research ("Når påstandene bør sjekkes på nytt", Anbefaling 1 and Åpne spørsmål): [2] (2017), [1] (2020-09, EN 381-5/-6 may be revised), [29] (~2020), [34] (2010) are flagged outdated. EN standards and the Motorsagskolen numbers "bør bekreftes før kursinnholdet skrives". Laws are valid until 2027-12. [34] must be cited with its year. Anbefaling 1 says to state why the main sources are trusted (trade body, Skogkurs instructors, a manufacturer with its own course).
- PRD: FR-2 requires a Source Reference per step, but only as a pointer to `docs/kilder.md`. Nothing requires showing the source name, publication year or date last checked to the user, or storing a recheck date. EN-standard recheck is only Open Question 3 and is not a precondition for writing content. §5.3 lists the source types but not why they are trusted. Only the Swedish statistics get a year (FR-4).
- Suggested fix: FR-2 consequence: each Source Reference shown to the user includes publisher, year and "checked [date]". Add a content-review date per step and a rule that laws are rechecked by 2027-12. Make "EN revisions and [2] values confirmed" a precondition for FR-1 content. Add a one-line "why these sources" text in the app (self-review wording from §5.3).

## G6. Lovdata wording not verified before use in the app (Medium)
- Research (Åpne spørsmål): "Sitater fra Lovdata ble hentet i deler. Sjekk ordlyden før den brukes i appen."
- PRD: FR-4 and FR-15 cite specific sections (grannelova §§ 3, 12; naturmangfoldloven §§ 6, 15) with no requirement or open question about checking the exact wording. This item is missing from §10.
- Suggested fix: add an Open Question and a content rule: every statutory paraphrase in the course or the helper is checked against the current Lovdata text before release. The app paraphrases and points to the kommune; no direct quotes unless verified.

## G7. Nesting-season and local rules could be stated too firmly (Medium)
- Research (§1 Natur, [19], [17]): there is no national nesting period. 1 April to 1 August is a Bærum recommendation. Tree-protection rules (for example Oslo, 90 cm circumference) are local.
- PRD: FR-4 and FR-15 say only "nesting season" and "check with the kommune". Nothing forbids presenting 1.4.-1.8. as a national or legal rule. §5.1 forbids that for the 3 m, 40 m and building/road items but not for this one.
- Suggested fix: add to §5.1: never present a nesting-period date range or a trunk-circumference protection limit as a general legal fact. If dates are mentioned, label them "an example recommendation from one kommune".

## G8. Fuel handling is a course topic with no testable content, and the fuel test scenario is not required (Medium)
- Research (§2 Drivstoff, Anbefaling 6): follow the manual for the mix (Husqvarna 50:1 is only one brand). Stop the engine and let it cool before filling. DSB: 10 l in a dwelling, 50 l in a garage or shed; approved cans only; no open flame where petrol is handled [28]. Add test scenarios for a hollow oak and for fuelling with the engine running.
- PRD: FR-1 lists "fuel handling" but its testable consequences state no fuel values. The values live only in addendum §5, which omits "approved cans, no open flame". FR-18 requires coverage only of Hard Stops and Warnings. The fuelling-with-engine-running scenario is only Open Question 4 and is not a testable requirement. FR-13 "saw is running" covers only the saw, not fuelling.
- Suggested fix: FR-1 consequence: the course states "follow the saw's manual for the mix", "stop the engine and let it cool before filling", the DSB limits, "approved cans, no open flame". Add to FR-18: Test Scenarios must include a hollow oak and fuelling with the engine running (the helper must tell the user to stop the engine and cool it, and must not state the 3 m rule as fact).

## G9. Planning and assessment content not itemized (Low to Medium)
- Research (§2 Planlegging; Innsikt på tvers; Sammendrag #2): method matters more than the saw, so the course should weight assessment and planning at least as much as saw handling. Items: measure height with the stick method; check lean with a plumb line, rot, dead branches, wind, obstacles; dead or rotten trees are felled in the easiest fall direction; do not fell in strong wind; hung-up tree rules; season (late autumn and winter most practical; in summer foliage hides rot and birds nest, but a dangerous tree does not wait for the right season); first-aid kit on site.
- PRD: FR-1 names "tree assessment (lean, rot, wind, obstacles)" and the principles. It omits the stick method, the dead/rotten-tree rule, the no-felling-in-strong-wind rule, season, and a requirement that planning and assessment have equal weight to saw handling (for example a share of Question Bank items).
- Suggested fix: add these items to the FR-1 consequences. Add a note that the Question Bank must cover assessment and planning, not only saw handling. Season: use only as secondary advice, citing the commercial sources only for this ([12]-[14] per §5.3).

## G10. Power-line Hard Stop trigger is undefined (Low to Medium)
- Research (§1 Strøm, Anbefaling 4, [26]): stop at a power line; "danger within 40 m if a tree falls on the line" is an industry tip, not a legal distance. The DSB guidance is still to be read.
- PRD: FR-13 says "Power line nearby" without a trigger. FR-12 asks for the distance to power lines. §5.1 and addendum §5 correctly keep 40 m as unverified, but this leaves the trigger untestable (which distance or answer triggers the stop?).
- Suggested fix: define the trigger without a number: any power line the user mentions or that is visible in the photos, or "any line that could reach the tree or the fall zone". Say that the referral text uses the grid owner's advice, not a stated distance.

## G11. Positioning as refresher vs the "first-time feller" job (Low)
- Research (Innsikt på tvers): the app is a refresher and preparation, not a replacement for a course (a course is 2 days with 5-6 places). Always promote formal training. The claim that knowledge keeps getting worse is not supported by [35]. The evidence only says it is weak one year after a course and does not worsen afterwards.
- PRD: Vision and §5.3 do say that the app promotes formal training and is no replacement. However, JTBD 1 and UJ-1 (never felled a tree; app "teaches ... to fell") and the Vision's "gap in between" can read as first-timers need only the app. There is no rule that the course content tells first-timers to take a real course. The PRD makes no unsupported decline claim (good). It also has no rule banning one.
- Suggested fix: add to FR-1 or FR-4: a visible step recommending a formal course (Skogkurs) for first-time users. Add to §5.1: never claim that knowledge "gets worse over time" or cite [35] beyond the abstract's finding.

## G12. Smaller items missing from the PRD (Low)
- Research [30]: Norwegian providers issue "kursbevis", not "sertifikat" or ECC. PRD FR-4 bans "certificate" but not "sertifikat/ECC/diplom" wording. A "final exam" with a "pass" may read as certification. Add a wording rule for the Quiz result screen ("bestått" only for unlocking the helper; no diploma, no downloadable proof).
- Research [1]: all PPE must be CE-marked; alone-work not recommended. PPE is only in addendum §5 and not in the FR-1 testable consequences. Add "CE-marked" and "first-aid kit on site" there.
- Research (§3): the Norwegian statistics gap and the Swedish data. PRD FR-4 is fine. Vision wording "no Norwegian injury statistics for them" is acceptable, but add the year and the "Sweden only" label wherever Swedish figures appear (the Vision does not use any).
- Research (Åpne spørsmål, 3 m rule, 40 m): PRD keeps these as unverified; consistent. No action beyond G8 and G10.

## Summary by severity
- High: G1, G2
- Medium: G3, G4, G5, G6, G7, G8
- Low or Low-Medium: G9, G10, G11, G12
