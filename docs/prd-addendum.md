---
title: Felleklar PRD — Addendum
created: 2026-12-11
updated: 2026-12-14
---

# Addendum: Felleklar PRD

Supporting detail for the PRD (`prd.md`) that does not belong in the PRD itself.

## 1. Where the PRD differs from the brief

| Topic | Brief | PRD | Why |
|---|---|---|---|
| Quiz pass mark | about 80 % | 95 % (19/20) | Quiz is the final exam; higher bar before the Field Helper unlocks. |
| Quiz length | open | 20 questions | 95 % of 15 would require 15/15; 20 allows one mistake. |
| Quiz questions | open (fixed vs AI) | Hand-written Question Bank, shown word for word; the app selects (architecture AD-4, #20). AI rewording dropped 2026-12-13 (#14) | Keeps sources per question and works without an AI key. Rewording was cut for time. |
| Question types | assumed multiple choice | Mixed types | Makes the user think more deeply. |
| Read-vs-skip criterion | quiz must separate readers from skippers | Dropped | The Course is mandatory, so skipping is impossible. |
| AI tutor | build step 3 | Dropped | Would clutter the product. |
| Field Helper input | up to 5 photos and a free dialogue | A fixed Risk-Check Form, one photo and one AI answer per session (2026-12-13, #14) | Time before delivery; the teacher's feedback names this as the fallback. Safety rules, Warnings and Hard Stops are unchanged. |
| Tree size | Hard Stop, limit to be set (research: about 15 cm) | Warning at ≥ 20 cm, Hard Stop at > 70 cm | Product owner's decision. |
| Tree near building or road | Hard Stop | Warning | Product owner's decision; the source was weak anyway. |
| Success metrics | "most" first-time users | 70 % design target, no real-user testing | Study project, not deployed. |
| "Near" a power line, building or road | not defined | Inside the Fall Zone (two tree lengths) | Makes the Hard Stop and Warning triggers testable. |

The brief also recommends having someone with real chainsaw experience review the content before delivery, if possible. The PRD keeps self-review as the requirement; an outside review stays a recommendation.

## 2. Rejected alternatives

- **15 cm Hard Stop (STIHL).** The research suggested a Hard Stop at about 15 cm, based on a STIHL guide whose technique covers trees up to 15 cm. Rejected: too restrictive for the intended users. Replaced by a Warning at 20 cm or more and a Hard Stop over 70 cm. **These thresholds are a product decision and are not backed by a source.**
- **Fully AI-generated quiz questions.** Rejected because it breaks the no-key requirement and cannot guarantee a Source Reference per question.
- **AI as a live guide during the cut** (from the brief). Rejected for safety (wrong advice next to a running saw can cause an accident), practicality (hands on the saw, protective equipment on) and honesty (implies reliability the system cannot have).
- **AI tutor in the Course.** Dropped to keep the product focused.
- **No runtime AI (Field Helper in Demo Mode only).** Considered 2026-12-13 when time ran short. Rejected: the app would have no AI at runtime, the eval against the Test Scenarios would disappear, and the teacher's feedback ranks the Field Helper with photo analysis as what lifts the project. The teacher's own fallback (one photo, fixed questions, one answer) was chosen instead (`docs/sprint-change-proposal-2026-12-13.md`).

## 3. For UX

- Safety Gate: active confirmation, shown every session; permanent "saw off" reminder.
- Warnings shown visibly above and apart from the answer text; several can stack.
- Hard Stop screen with referral text and no further felling advice.
- Quiz result screen linking missed topics to Course Steps.
- Question types beyond multiple choice (choose image, order the steps).
- Course must work on a phone outdoors and a computer indoors.
- Field Helper (2026-12-13): Risk-Check Form, one photo and one answer, no chat. Demo Mode shows the same form, pre-filled and read-only.

## 4. For architecture

- Tech stack and AI provider are open (GitHub #11). Provider must take one image plus text per request, fit a student budget, and ideally not store or train on images.
- Strip EXIF and location data client-side before sending; never persist images.
- Local browser storage for Course progress and Quiz pass.
- Question Bank stored with the app (about 40–60 items with Source Reference, correct answer, type). Question text is shown as written (no AI rewording since 2026-12-13).
- Demo Mode: stored answers for the Test Scenarios; Quiz from the Question Bank directly.
- `.env` / `.env.example`; README covers both run modes.

## 5. Research values the Course content uses

- Felling notch about 70–80°, depth about 20–25 % (one source says at most 20 %; the brief's 20–25 % is kept as decided, although at most 20 % would be the more conservative reading).
- Hinge at least 10 %, preferably not over 15 % of the diameter.
- Two escape routes about 45° diagonally backward.
- No other persons inside the Fall Zone (two tree lengths). The source says one tree length if alone; the app uses the conservative value.
- Protective equipment: boots with chainsaw protection (EN 345-2 is withdrawn; today EN ISO 17249), trousers with chainsaw protection (EN 381-5 is replaced by EN ISO 11393-2), EN 397 helmet, EN 352 hearing protection, visor or glasses, signal jacket, first aid kit. The Course names no standard numbers, only "CE-marked, with chainsaw protection" (checked 2026-12-13, #9).
- Fuel (sourced 2026-12-14, `kilder.md` HQ-MIX, HQ-440, DSB): follow the saw's manual for the mix (Husqvarna 50:1, 2 % two-stroke oil, mix about one month's use); stop the engine and let it cool for a few minutes before refuelling; move the saw away from the refuelling spot before starting; no smoking; DSB storage limits (10 l in the home, 50 l more in an outside store or garage), good quality cans and never fire where petrol is stored or handled.
- Power line: the 40 m danger zone is now sourced, but only for a tree that has fallen onto the line (Elvia, `kilder.md` ELVIA). Road: work on a national or county road needs work-zone warning training (Statens vegvesen, SVV). Building: no authority source; stays a Warning worded as advice (#8, 2026-12-13).
- Unverified, never stated as fact: the 3 m distance from the refuelling spot (only the Husqvarna 440 manual, HQ-440, gives it; the Course gives the advice without a distance); "never fell near buildings".
- Training duty: Arbeidstilsynet says the employer must give the employee documented safety training, with portable chainsaws as an example (ARBT); the Working Environment Act applies to undertakings that employ workers (AML § 1-2). The Course says the duty "gjelder arbeidstakere" and never that private persons are exempt. #7 stays open until Arbeidstilsynet answers.
- Formal training: Skogkurs' course "Bruk og vedlikehold av motorsag" is 15 hours over two working days and gives a kursbevis (SKOGKURS).
- The checked course plan is `docs/kursplan.md` (Story 2.1, 2026-12-14).
