---
title: 'Story 6.3: README tested on a clean machine, and the repo cleaned up'
type: 'chore'
created: '2026-12-15'
status: 'done'
baseline_revision: '5767ae292c82fd5858d09405596723117f1f6ca7'
review_loop_iteration: 0
followup_review_recommended: false
context: ['{project-root}/README.md', '{project-root}/docs/leveransekrav.md', '{project-root}/docs/epics.md']
warnings: []
deferred:
  - summary: >-
      The clean-machine run of the README, for both run paths without a key, is owner-only.
    evidence: |-
      An agent cannot provide a machine that has never seen the project. A dry run on a fresh clone (no Docker) is recorded in docs/ren-maskin-test.md but is not a substitute. Issue #95.
    location: >-
      docs/ren-maskin-test.md
    severity: medium
  - summary: >-
      `docker compose up --build` and the smoke test were not run (Docker cannot be installed on this machine).
    evidence: |-
      Commented on #29. CI (docker.yml) runs them on every PR.
    location: >-
      README.md "Med Docker"
    severity: medium
  - summary: >-
      Closing or labelling every needs-owner issue depends on the owner's phone tests and the live eval.
    evidence: |-
      Issue #96. The six issues without needs-owner were labelled kjent-etter-levering with a reason.
    location: >-
      GitHub issues
    severity: low
---

<intent-contract>

## Intent

**Problem:** The README is stale (status says Epic 1–4, structure "after Epic 2", no Quiz section, env vars only pointed to), screenshots sit in `docs/skjermbilder/` instead of `docs/screenshots/`, a stray file from another project sits in the root, and open issues are not triaged.

**Approach:** Bring the README to every DR4 section including the Quiz (moved from Story 3.7), move and extend screenshots, scan the tree and history for secrets and artifacts, remove strays, triage open issues, and give the owner a checklist for the clean-machine test that an agent cannot do.

## Boundaries & Constraints

**Always:** Docs in Norwegian bokmål. Every claim in the README is checked against the code or a run. Say plainly what was not tested.

**Never:** Do not claim the README was tested on a clean machine. Do not read `.env`. Do not close issues this run did not create. No force-push.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Secret scan | tree and `git log --all` | no `sk-or-v1-`, `sk-ant-api`, `ghp_` hits, no `.env` ever added except `.env.example` | any hit would be reported, not edited away |
| Tracked artifacts | `git ls-files` | none of node_modules, .next, .venv, __pycache__, .DS_Store, logs | untrack |
| Relative links | README, new docs | every target exists | fix link |

</intent-contract>

## Code Map

- `README.md` -- status, env table, Quiz section, test table, folder structure, docs table.
- `docs/screenshots/` -- renamed from `docs/skjermbilder/`, plus `quiz-sporsmal.png`, `quiz-resultat.png`.
- `web/e2e/screenshot.spec.ts` -- new output path, new Quiz screenshot test.
- `docs/ren-maskin-test.md` -- owner checklist and status.
- `docs/leveransekrav.md` -- rows 6 and 7.
- `.docs/planning-artifacts/architecture/technology.md` -- removed (describes another project's website).

## Tasks & Acceptance

**Execution:**
- README to DR4 and Quiz section -- AC 1
- Screenshots moved, Quiz screenshots generated -- AC 1
- Secret and artifact scan, stray removal -- AC 3
- Issue triage -- AC 4
- Checklist for the clean-machine test, owner issues -- AC 2 (owner-only)

**Acceptance Criteria:**
- Given the README, then it has every DR4 section and the Quiz section with two screenshots.
- Given a clean machine, the owner follows the README (deferred, #95).
- Given the repo, then no secrets, no tracked artifacts, no stray root files, and `.env.example` is still tracked.
- Given the open issues, then each is owner work (`needs-owner`) or labelled `kjent-etter-levering` with a reason.

## Spec Change Log

## Review Triage Log

### 2026-12-15 — Review pass
- verdicts: 17 findings (Blind Hunter 10, Edge Case Hunter 7) — high 0, medium 0, low 9, false 8, maybe-false 0
- findings:
  - `[low]` `patch` EC: README says both web variables go to Compose as build args, but `docker-compose.yml:27` passes only `API_INTERNAL_URL` — README reworded.
  - `[low]` `patch` BH: JSON example shows 2 options while the text says 3–4 — third option added.
  - `[low]` `patch` BH: no example of an `order` answer — `["a", "c", "b"]` added in the text.
  - `[low]` `patch` BH: result table has no versions column — added.
  - `[false]` `reject` BH: status split across three places — the three statements agree (Epic 1–5 built, live model not chosen).
  - `[false]` `reject` BH: env table incomplete — `.env.example` has exactly four variables, all in the table; `API_INTERNAL_URL` is marked "ved bygging".
  - `[false]` `reject` BH: spec is in English — the workflow says spec files stay English; the docs are Norwegian.
  - `[false]` `reject` BH: spec status `in-review` vs `in-progress` — transient, step 4 sets `done`.
  - `[false]` `reject` BH: rename leaves loose ends — `grep` finds `skjermbilder` only in old logs and specs, which record history.
  - `[false]` `reject` EC: stray root files unverified — `git ls-files` outside the known folders lists only `.dockerignore`, `.env.example`, `.github`, `.gitignore`, `CLAUDE.md`, `README.md`, `docker-compose.yml` (and the removed `.docs`).
  - `[false]` `reject` EC: always picking the first option could pass — the same loop is used in `walkthrough.spec.ts`, and the screenshot run showed 5 of 20.
  - `[false]` `reject` EC: `radio.count()` races the next question — the same pattern passes in `walkthrough.spec.ts`, and the screenshot test passed.
  - `[low]` `reject` BH: Quiz numbers (57, 19, 20) can drift — the README names the file for each; a test tying prose to code is more than a correction.
  - `[low]` `reject` BH: `npm ci` vs `npm install` — both work; README is for a first install.
  - `[low]` `reject` BH: no Windows, teardown or port notes in the checklist — README scope is macOS and Linux; beyond this story.
  - `[low]` `reject` BH/EC: screenshot spec regex and fixed 800 ms wait — copied from the existing screenshot tests, which are opt-in.
  - `[low]` `reject` BH: dated test claims go stale — the claims are dated on purpose.

## Verification

**Commands:**
- `npm run lint`, `npm run format:check`, `npm test`, `npm run test:e2e` in `web/` -- all pass (160 passed, 7 skipped).
- `uv run ruff check`, `uv run ruff format --check`, `uv run pytest` in `api/` -- pass (565 passed, 1 xfailed).
- Link check script over README and new docs -- no missing target.
- Secret scan: `git grep` and `git log --all -G` for key patterns -- no hits.

## Auto Run Result

Status: done

**Summary.** The README has every DR4 section, a Quiz section (how it works, how to add a question, two screenshots), an environment variable table, an updated status and folder structure. Screenshots moved to `docs/screenshots/`, and `npm run screenshot` writes the Quiz ones. A foreign file in `.docs/` was removed. The tree and the whole history were searched for key patterns and for `.env` files: no hits. Open issues: six without `needs-owner` were labelled `kjent-etter-levering` with a reason; the rest are owner tasks.

**Not done (owner-only).** The README was not followed on a clean machine (#95; checklist in `docs/ren-maskin-test.md`). Docker was not run (#29). Issue triage of the `needs-owner` issues depends on the owner (#96). A dry run on a fresh clone without Docker worked, but is not a clean machine.

**Files.** `README.md`, `docs/screenshots/*`, `docs/ren-maskin-test.md`, `docs/leveransekrav.md`, `web/e2e/screenshot.spec.ts`, `.docs/...` (removed), this spec.

**Review.** Blind Hunter and Edge Case Hunter ran. Patches: 4 low. Deferred: none. Rejected: 13 (see triage log). Follow-up review recommended: false.

**Verification.** Web lint, format, 368 Vitest tests, 160 Playwright tests (7 skipped), api ruff, format, 565 pytest (1 xfail) all passed. Relative links in README and new docs resolve.

**Residual risks.** The README may have steps that fail on a clean machine; that is what #95 is for.
