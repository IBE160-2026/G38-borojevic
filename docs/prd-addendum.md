---
title: Felleklar PRD — Addendum
created: 2026-12-11
updated: 2026-12-13
---

# Addendum: Felleklar PRD

Supporting detail for the PRD (`prd.md`) that does not belong in the PRD itself.

## 1. Where the PRD differs from the brief

| Topic | Brief | PRD | Why |
|---|---|---|---|
| Quiz pass mark | about 80 % | 95 % (19/20) | Quiz is the final exam; higher bar before the Field Helper unlocks. |
| Quiz length | open | 20 questions | 95 % of 15 would require 15/15; 20 allows one mistake. |
| Quiz questions | open (fixed vs AI) | Hand-written Question Bank; the app selects, the AI rewords only the question text (changed 2026-12-13, architecture AD-4, #20) | Keeps sources per question and works without an AI key. |
| Question types | assumed multiple choice | Mixed types | Makes the user think more deeply. |
| Read-vs-skip criterion | quiz must separate readers from skippers | Dropped | The Course is mandatory, so skipping is impossible. |
| AI tutor | build step 3 | Dropped | Would clutter the product. |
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

## 3. For UX

- Safety Gate: active confirmation, shown every session; permanent "saw off" reminder.
- Warnings shown visibly apart from the conversation text; several can stack.
- Hard Stop screen with referral text and no further felling advice.
- Quiz result screen linking missed topics to Course Steps.
- Question types beyond multiple choice (choose image, order the steps).
- Course must work on a phone outdoors and a computer indoors.

## 4. For architecture

- Tech stack and AI provider are open (GitHub #11). Provider must take up to 5 images plus text per request, fit a student budget, and ideally not store or train on images.
- Strip EXIF and location data client-side before sending; never persist images.
- Local browser storage for Course progress and Quiz pass.
- Question Bank stored with the app (about 40–60 items with Source Reference, correct answer, type). AI rephrasing must not change the answer key.
- Demo Mode: stored answers for the Test Scenarios; Quiz from the Question Bank directly.
- `.env` / `.env.example`; README covers both run modes.

## 5. Research values the Course content uses

- Felling notch about 70–80°, depth about 20–25 % (one source says at most 20 %; the brief's 20–25 % is kept as decided, although at most 20 % would be the more conservative reading).
- Hinge at least 10 %, preferably not over 15 % of the diameter.
- Two escape routes about 45° diagonally backward.
- No other persons inside the Fall Zone (two tree lengths). The source says one tree length if alone; the app uses the conservative value.
- Protective equipment: EN 381-6 / EN 345-2 boots, EN 381-5 trousers, EN 397 helmet, EN 352 hearing protection, visor or glasses, signal jacket, first aid kit (check revisions, GitHub #9).
- Fuel: follow the saw's manual for the mix (Husqvarna 50:1); stop the engine and let it cool before refuelling; DSB storage limits (10 l in a dwelling, 50 l in a garage or shed).
- Unverified, never stated as fact: 3 m from the refuelling spot before starting; 40 m power-line danger zone; "never fell near buildings or road".
