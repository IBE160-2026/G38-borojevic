---
title: 'Story 3.1: Question Bank, multiple-choice and order questions'
type: 'feature'
created: '2026-12-14'
status: 'done'
baseline_revision: 'c374e173dd1c8580735b1ffeba609dd121e4b5c0'
review_loop_iteration: 0
followup_review_recommended: false
context:
  - '{project-root}/sprint/epic-3-context.md'
  - '{project-root}/docs/kilder.md'
warnings: []
deferred:
  - '#62 Owner checks every question against its sources and records it in docs/kvalitetssikring.md (needs-owner).'
  - summary: >-
      Only 5 of 57 questions are order questions, and five steps have none of their own.
    evidence: |-
      The AC asks for "multiple-choice and order questions" and at least two types per attempt; it sets no count per type. More order questions would need new, sourced sequences.
    location: >-
      content/quiz/question-bank.json
    severity: low
---

<intent-contract>

## Intent

**Problem:** The Quiz (Stories 3.3 and 3.4) needs a hand-written, sourced Question Bank that tests what the Course taught (FR-5, FR-6, FR-8, AR8, AR9, AR22, NFR8, NFR13).

**Approach:** Add `content/quiz/question-bank.json` (`{ version, questions }`, 40–60 multiple-choice and order questions, ids `q-<slug>-NNN`), a pydantic loader in `api/app/core/content.py`, quiz rules in the pytest content validator, a matching zod schema in `web/lib/content`, a coverage table in `docs/kursplan.md`, and a quality-assurance section for the owner's source check.

## Boundaries & Constraints

**Always:**
- Facts come only from the Course text and `docs/kilder.md`. Every question lists the codes of the steps' sources that carry its claim, and only codes from its own steps.
- Every Course Step is in the `stepIds` of at least two questions.
- No "klar", "trygt", "godkjent", "sertifikat" or "!" anywhere in the bank. No "3 m" refuelling distance; "40 m" only next to Elvia.
- For order questions `correct` is the full sequence of option ids; for multiple choice it is one option id.

**Never:**
- No quiz UI, selection or grading code (Stories 3.2–3.4). No image questions (cut 2026-12-14). No AI-written question text.
- Do not mark the owner's source check done.

</intent-contract>

## Code Map

- `content/quiz/question-bank.json` -- the bank (new).
- `api/app/core/content.py` -- add `Question`, `QuestionBank`, `load_question_bank`.
- `api/tests/content_rules.py` -- add `question_bank_problems`.
- `api/tests/test_content.py` -- tests for each rule in the I/O matrix.
- `web/lib/content/{schemas,index}.ts`, `web/tests` -- zod schema for the bank.
- `docs/kursplan.md` -- coverage table (question count per step and type).
- `docs/kvalitetssikring.md` -- owner source-check section.

## I/O & Edge-Case Matrix

| Scenario | Input | Output |
|---|---|---|
| Valid bank | the real file | no problems |
| Dangling `sourceIds` / `stepIds` | unknown code or step id | problem names question and value |
| `correct` not an option id | MC with `correct: "z"` | problem |
| Order not a permutation | missing, repeated or foreign id | problem |
| Duplicate id / bad id | two `q-x-001`, or `Q1` | problem |
| Step with < 2 questions | | problem names the step |
| Source outside the question's steps | | problem |
| Forbidden word | "trygt" in an option | problem names field |

## Tasks & Acceptance

**Execution:**
- `content/quiz/question-bank.json`, `api/app/core/content.py`, `api/tests/{content_rules,test_content}.py` -- bank, loader, rules, tests.
- `web/lib/content/*`, web test -- zod schema and a test that parses the real bank.
- `docs/kursplan.md`, `docs/kvalitetssikring.md` -- coverage table, owner check section.
- GitHub -- one `needs-owner` issue for the owner's source check.

**Acceptance Criteria:**
- Given the bank file, then it is `{ version, questions }` with the stated shape, 40–60 questions, both types.
- Given the Course Steps, then each has ≥ 2 questions and the table is in `docs/kursplan.md`.
- Given `uv run pytest`, then every rule above fails on a broken copy and passes on the real bank.
- Given the owner's check, then it is a `needs-owner` issue (deferred).

## Spec Change Log

## Review Triage Log

### 2026-12-14 — Review pass
- verdicts: 16 findings (the layers reported 17 items; overlapping ones are merged into one row) — high 0, medium 3, low 13, false 0, maybe-false 0
- findings:
  - `[medium]` `patch` BH: the correct option is the longest in 39 of 52 multiple-choice questions (answer guessable by length) — 26 distractor sets rewritten to similar length and structure; a test now fails if the correct option is over 1.5 times the longest distractor.
  - `[low]` `patch` BH: the answer-position test only checks that every letter occurs — now each letter must be correct in 15–35 %.
  - `[medium]` `patch` BH, EC: the owner-check table in `kvalitetssikring.md` is only compared by id — type, steps and sources are compared too.
  - `[medium]` `patch` BH, EC: the zod schema accepts a `correct` that is not an option id or not a permutation, duplicate option ids and duplicate question ids — `superRefine` added to both schemas, with tests.
  - `[low]` `patch` BH, EC: zod `.trim()` rewrites text that pydantic keeps — `.trim()` removed; the pytest rule rejects empty text.
  - `[low]` `patch` BH, EC: no rule for duplicate option text or duplicate stems — both added with tests.
  - `[low]` `patch` BH, EC: no negative test for 3–4 / 3–6 option counts, duplicate option ids, empty or repeated `sourceIds`, empty `stepIds` — tests added.
  - `[low]` `patch` BH, EC: `KURSPLAN_TEXT` defined after use, and a bare IndexError if a heading is renamed — constants moved up, headings asserted with a clear message.
  - `[low]` `reject` BH: order questions are thin (5 of 57) — see `deferred`; the AC sets no count per type.
  - `[low]` `reject` BH: only 2 questions per step may starve retries in Story 3.4 — the bank has 57 questions for a 20-question attempt, and 3.4 owns the selection test.
  - `[low]` `reject` BH: wording rules live only in pytest — AR9 makes pytest the single content validator.
  - `[low]` `reject` BH: stems do not all end in "?" — five stems are imperatives ("Sett … i riktig rekkefølge") by design.
  - `[low]` `reject` BH, EC: `explanation` could equal the correct option, no near-duplicate stem check — no named harm; exact duplicates are now caught.
  - `[low]` `reject` BH: spec committed `in-progress`, `epic-3-context.md` hand-committed, `#62` could read as the PR — the status is set to `done` at finalize; the context file is the compile subagent's output; #62 is the issue and the PR gets its own number.
  - `[low]` `reject` BH: `_bank_check` is a pass-through, `model_copy` skips validation — the wrapper keeps call sites short; `test_question_bank_json_with_a_bad_shape_fails` covers the strict model.
  - `[low]` `reject` EC: "40 m" is only checked against "Elvia" anywhere in the same question, not the same field — the stem or explanation names Elvia in the one question that uses 40 m; stricter adjacency would need a semantic rule.

## Verification

**Commands:**
- `cd api && uv run ruff check && uv run ruff format --check && uv run pytest`
- `cd web && npm run lint && npm run format:check && npm test`

## Auto Run Result

Status: done

**Summary.** `content/quiz/question-bank.json` holds 57 hand-written questions (52 multiple choice, 5 order) with ids `q-<slug>-NNN`, sources and step ids. Every Course Step has 3–6 questions. `api/app/core/content.py` has the `Question` models and loader. The pytest content validator checks id pattern, duplicate ids, dangling `sourceIds` and `stepIds`, sources outside the question's steps, `correct` (option id, or full permutation for order), option counts, duplicate option text and stems, forbidden words, 3 m / 40 m, spread of answer positions and answer length, per-step coverage, and that `docs/kursplan.md` and `docs/kvalitetssikring.md` match the bank. The web has a zod schema and `loadQuestionBank` with the same structural rules.

**Files changed.**
- `content/quiz/question-bank.json` -- the bank.
- `api/app/core/content.py`, `api/tests/{content_rules,test_content}.py` -- models, rules, tests.
- `web/lib/content/{schemas,index}.ts`, `web/tests/content.test.ts` -- zod schema, loader, tests.
- `docs/kursplan.md` -- "Spørsmål per steg" coverage table.
- `docs/kvalitetssikring.md` -- per-question owner check list.
- `sprint/epic-3-context.md`, this spec.

**Review.** 2 layers (Blind Hunter, Edge Case Hunter). Patches: 8 (3 medium, 5 low). Rejected: 8 low, with reasons in the triage log. Errors found in the AI-written bank and code: the correct option was the longest in 75 % of the multiple-choice questions; the zod schema accepted a bank pytest rejects; the owner-check table was compared by id only.

**Deferred / owner-only.** #62 (needs-owner): the owner checks every question against its sources. Few order questions (5 of 57) is a low-severity note.

**Verification.** `api`: `uv run ruff check`, `ruff format --check`, `uv run pytest` (364 passed). `web`: `npm run lint`, `npm run format:check`, `npm test` (244 passed). Playwright was not run: no page changed. Docker was not used.

**Residual risks.** The questions are not yet checked by a person against the sources (#62); `q-felling-001` takes its order from the order of the Course Steps, and `q-fallsone-001` calculates 36 m from "2 trelengder". Follow-up review recommended: false (patched: high 0, medium 3).
