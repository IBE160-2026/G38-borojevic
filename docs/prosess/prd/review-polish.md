# Polish pass: structure + prose (2026-12-11)

Lenses: bmad-review `structure`, then `prose`. No decisions, numbers, thresholds, FR/SM/UJ numbering or frontmatter changed. Norwegian quoted strings untouched.

## prd.md (28 edits)

- §0: cross-references sharpened ("listed in addendum §1"; "rejected alternatives (addendum §2)").
- §1, §2.3 UJ-1/UJ-2, §4.1 FR-1/FR-4, §4.3 FR-14, §9 SM-C1: Glossary terms capitalised where they mean the product feature (Course, Course Step, Quiz, Field Helper, Warnings). Introductory descriptions in §1 paragraph 1 left generic.
- UJ-1: "the blocking warning" -> "the Safety Gate" (Glossary term).
- FR-11: "the plan and doubts" -> "the plan and what they are unsure of" (matches §4.3 description).
- §4.3: "Feature-specific NFRs" turned into its own h4 heading "(Field Helper)" so it no longer reads as part of FR-15.
- §5.1: "3 m refuelling distance" -> "3 m distance from the refuelling spot" (matches FR-1 and addendum §5).
- §5.2: "Progress and quiz pass" -> "Course progress and Quiz pass".
- §8.1: "Course deliverable" -> "IBE160 deliverable" (avoids collision with the Glossary term Course).
- FR-18, §10 Q4: "fuelling" -> "refuelling" for consistent terminology.
- §9: SM-C2 title "Fewer warnings" -> "Fewer Warnings".

## addendum.md (6 edits)

- Intro line made plainer and points to `prd.md`.
- §2: "Warning at 20 cm and a Hard Stop at 70 cm" -> "Warning at 20 cm or more and a Hard Stop over 70 cm" (aligns wording with PRD FR-13/FR-14 and the addendum §1 table; same thresholds).
- §4: "course progress and quiz pass" -> "Course progress and Quiz pass".
- §5 heading: "course content" -> "Course content".
- §5: "within two tree lengths" -> "inside the Fall Zone (two tree lengths)", parenthetical split for readability.
- §5: "fuelling spot" -> "refuelling spot".

## Found but not fixed (would change meaning)

- FR-18 says the Test Scenarios cover "every Hard Stop and every Warning in FR-13 and FR-14, including refuelling with the engine running", but refuelling with the engine running is not a Hard Stop or Warning in FR-13/FR-14. Either add it to a table or reword the consequence.
- FR-18 requires coverage of every Hard Stop (incl. hollow oak) while Q4 says hollow-oak and refuelling scenarios are still to be added to the current 10. Expected interim gap; make sure Q4 is closed before FR-18 is treated as met.
- §5.1 "Warnings must stay prominent" is ambiguous: Glossary Warning only, or also Safety Gate and Hard Stop screens?
- FR-4 lists "riparian vegetation" while FR-15 says "watercourses" for the same rule area; pick one term.
- SM-1 validates FR-1 to FR-12, yet its walkthrough includes Field Helper behaviour from FR-13 to FR-15 (covered by SM-2/SM-C1). Confirm the range is intended.
