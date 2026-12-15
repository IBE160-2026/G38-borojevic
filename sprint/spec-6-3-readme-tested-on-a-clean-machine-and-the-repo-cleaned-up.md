---
title: 'Story 6.3: README tested on a clean machine, and the repo cleaned up'
type: 'chore'
created: '2026-12-15'
status: 'in-review'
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

## Verification

**Commands:**
- `npm run lint`, `npm run format:check`, `npm test`, `npm run test:e2e` in `web/` -- all pass (160 passed, 7 skipped).
- `uv run ruff check`, `uv run ruff format --check`, `uv run pytest` in `api/` -- pass (565 passed, 1 xfailed).
- Link check script over README and new docs -- no missing target.
- Secret scan: `git grep` and `git log --all -G` for key patterns -- no hits.

## Auto Run Result

Status: in-review
