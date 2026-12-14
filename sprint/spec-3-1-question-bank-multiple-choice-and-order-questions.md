---
title: 'Story 3.1: Question Bank, multiple-choice and order questions'
type: 'feature'
created: '2026-12-14'
status: 'in-progress'
baseline_revision: 'c374e17'
review_loop_iteration: 0
followup_review_recommended: false
context:
  - '{project-root}/sprint/epic-3-context.md'
  - '{project-root}/docs/kilder.md'
warnings: []
deferred:
  - 'Owner checks every question against its sources and records it in docs/kvalitetssikring.md (needs-owner issue).'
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

## Verification

**Commands:**
- `cd api && uv run ruff check && uv run ruff format --check && uv run pytest`
- `cd web && npm run lint && npm run format:check && npm test`
