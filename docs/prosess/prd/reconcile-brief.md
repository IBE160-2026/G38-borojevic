# Input reconciliation: brief + brief addendum vs PRD + PRD addendum

Inputs: `briefs/brief-Felleklar-2026-09-08/brief.md` and `addendum.md`.
Excluded (intentional deviations per PRD addendum §1): quiz 95%/20 questions, question bank, AI tutor dropped, size thresholds 20/70 cm, building/road as Warning, read-vs-skip dropped, 70% target.

Severity: H = could change product behaviour or grading; M = real loss of intent; L = polish.

## G1. Instructor as secondary audience dropped (M)
- Source (brief, "Hvem dette er for"): "Sekundært: en kursinstruktør kan be deltakerne bruke kurset og quizen som forberedelse før oppmøte."
- PRD: only the course participant JTBD (§2.1). The instructor, who recommends the app, appears nowhere (not in §2, §2.2, or the vision).
- Fix: add one line to §2.1 or §2 saying a course instructor is a secondary audience who may recommend the Course and Quiz as pre-course preparation. Optionally make the Course and Quiz usable standalone without the Field Helper (see G5).

## G2. Vision and positioning narrowed (M)
- Source (brief, "Visjon"): if it works, Felleklar becomes "stedet folk henvises til" before a first chainsaw. It is the free Norwegian preparation a landowner sends a neighbour, and a warm-up course providers can recommend. "Appen forblir gratis og ærlig om sine begrensninger."
- Also (brief, Sammendrag): "Felleklar erstatter dem ikke. Appen er en oppfriskning og forberedelse: gratis, alltid tilgjengelig og ærlig om sine begrensninger." Also: "Kurset og quizen alene er et leverbart produkt."
- PRD §1 keeps "free", "honest about its limits" and "fills the gap". It drops the referral and shareable ambition, and the commitment to stay free. §1 and §7 also drop that the Course plus Quiz alone is a deliverable product.
- Fix: add a closing "If it works" sentence to §1 (the page people are sent to; stays free and honest). Add to §8.1 that Course plus Quiz is a standalone deliverable if the Field Helper slips. This also feeds Open Question 8 (fallback).

## G3. Season / time-of-year advice has no home (M)
- Source (brief, "Faglig kvalitetssikring"): commercial tree-felling firms "brukes bare som kilde for når på året det passer å felle". Brief addendum, rules: no national nesting period, Bærum recommends avoiding felling 1 April to 1 August. Oslo plans often protect trees over 90 cm circumference at 1 m height.
- PRD: §5.3 repeats "commercial firms only for the time of year", but no FR or Course Step covers season advice. FR-1 topic list has no season item. FR-4 and FR-15 mention "nesting season" with no content. Per the brief addendum, the Oslo 90 cm and Bærum dates are only examples.
- Fix: add "when in the year to fell (season, nesting)" to the FR-1 topic list. State in FR-4 that there is no national nesting period and that some kommuner advise against 1 April to 1 August, and to check locally. Otherwise the §5.3 clause refers to content that does not exist.

## G4. AI-use documentation deliverable is only an open question (M)
- Source (brief, "Kjøring og personvern"): "Leveranse for emnet: en fungerende applikasjon, pluss dokumentasjon av hvordan KI ble brukt i utvikling, testing og kvalitetssikring." Brief addendum, Åpne spørsmål: confirm what IBE160 requires.
- PRD: only Open Question 9 ("including AI-use documentation"). Nothing in scope (§8.1) or the FRs says the documentation is a deliverable. The brief stated it as a firm part of the deliverable. §0 only calls the project "graded".
- Fix: add to §8.1 as an in-scope deliverable: "documentation of how AI was used in development, testing and quality assurance". Keep Open Question 9 for confirming the exact format.

## G5. Evidence behind the problem statement dropped (M/L)
- Source (brief, "Problemet"): knowledge decays (Swedish study: weak one year after the course, frequent use keeps it up; Häggström & Edlund 2022). Risk is in method, not only the saw (Lindroos & Burström 2010: falling trees and unsafe methods mattered more than equipment). Course participants arrive with little prior knowledge. The "no duty because it applies to employment" framing carries the Forskrift § 10-1 reference.
- PRD: §1 keeps "no training duty" and "no Norwegian statistics". It omits the decay evidence and the method-over-equipment evidence. The principle "mind over muscle" is kept, but the grounding for it and for the refresher design is lost. §4 FR-4 allows Swedish data "with its year" but nothing uses it.
- Fix: add one sentence to §1 (or addendum §5) citing the decay and method findings (Swedish, with years). This justifies why a refresher and a method focus matter, and is consistent with FR-4's rule on Swedish data.

## G6. Qualitative persona outcomes only partly carried (L)
- Source (brief, personas):
  - Upcoming feller: "føler seg forberedt på et lite, greit tre, eller innser at akkurat dette treet trenger en fagperson."
  - Rusty user: "bekrefter rekkefølgen på nytt og fanger opp det hen var i ferd med å gjøre feil."
  - Course participant: "møter opp med begrepene og stegene på plass."
- PRD: JTBDs and UJ-1 resolution cover these in spirit. The "rusty/experienced user" outcome "catches what they were about to do wrong" is not tied to any FR or metric. SM-1 measures loop completion only.
- Fix: optional. Add to UJ-2 resolution or §9 a qualitative check: the walkthrough notes whether the Field Helper surfaced at least one thing the user had not considered.

## G7. Self-review honesty is stated but not made visible in the product (L/M)
- Source (brief, "Faglig kvalitetssikring"): review is by the group; "Dette sier appen åpent" (the app says openly that self-review is weaker than review by a certified instructor). Each claim without a source is removed. Disagreeing sources lead to the most cautious value plus "følg bruksanvisningen". Brief addendum: "Hvis mulig bør noen med reell motorsagerfaring gå gjennom innholdet før prosjektet leveres." Review is tracked in a checklist (`docs/kvalitetssikring.md`).
- PRD: §5.3 says the app "says openly" it is self-review, but no FR or testable consequence puts that statement in the app. The "ask someone with real experience to review before delivery" recommendation is dropped. The review checklist is not referenced.
- Fix: add a testable consequence to FR-2 or FR-1: the app states somewhere visible (for example the Course start or an About page) that content is self-reviewed against sources and not certified-instructor reviewed. Add a recommended (not required) step: an experienced person reviews before delivery. Reference `docs/kvalitetssikring.md` for the review checklist.

## G8. Norwegian terminology not fixed (L)
- Source (brief addendum, Metode): "forankre terminologien i norsk standardpraksis". Terms used: felleskår (also styrekutt), brytekant, hovedskjær, kile, fluktvei, fallsone.
- PRD: glossary and FRs use English terms (felling notch, hinge, back cut). Content is Norwegian, so the mapping is not specified. The Glossary has "kurs" and "felthjelper" only.
- Fix: add the Norwegian terms to §3 Glossary (felling notch = felleskår/styrekutt, hinge = brytekant, back cut = hovedskjær, wedge = kile, escape route = fluktvei, fall zone = fallsone) so Course and quiz content use one vocabulary.

## G9. Safe-distance use of the Field Helper not testable (L)
- Source (brief, Løsningen): Field Helper is "en planleggingssjekk som brukes på trygg avstand fra treet, før kuttet. Den gir aldri veiledning under kuttet".
- PRD: stated in §4.3 description and §7 Non-Goals, but no FR or consequence requires the app to tell the user to stand at a safe distance with the saw off. FR-10 (reminder that saw must be off) is the nearest.
- Fix: add to the Safety Gate content or FR-12 a line telling the user to use the helper at a safe distance from the tree, before the cut.

## G10. Hard Stop wording nuance (L)
- Source (brief addendum, stop table): power line referral says "Kontakt netteier. Faller et tre på ledningen, er det fare innenfor 40 m" (Elvia).
- PRD: FR-13 gives "Contact the grid owner. Never fell yourself." The 40 m is deliberately not stated as fact (§5.1, addendum §5). That is consistent. The note about "tree falling on a line" is lost, so the referral rationale (why it is dangerous) is thinner. No contradiction, only a missed explanation.
- Fix: optional. Keep a short rationale in the referral text (a tree falling on a line is dangerous well beyond the tree itself) without a distance figure.

## Checked, no gap
- Blocking warnings, exact Norwegian phrases, per-session confirmation, forbidden "klarert" wording, and no certification claims are all carried (FR-10, FR-12, §5.1).
- Hard Stops for power line, hung tree, hollow oak, saw running are carried. Building/road and tree size are intentionally changed.
- Privacy (images never stored, EXIF stripped, no photographing people or plates), no accounts, local storage, demo mode, `.env.example`, and 10/10 test scenarios with zero never-contain hits are carried.
- Rules list (grannelova, plans, naturmangfoldloven, hollow oaks, riparian vegetation, skogbrukslova) is carried in FR-4.
- Agreed values for notch, hinge, escape route, and two tree lengths are carried (FR-1, addendum §5).
- Build order and non-goals are carried.
- Open questions on team size, provider, and EN standards are carried. The accounts/tracking revisit and the fallback scope are partly carried (Open Question 8, deferred).
