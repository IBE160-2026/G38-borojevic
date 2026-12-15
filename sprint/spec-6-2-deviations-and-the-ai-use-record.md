---
title: 'Story 6.2: Deviations and the AI-use record'
type: 'chore'
created: '2026-12-15'
status: 'done'
baseline_revision: 'c30a7e889b0f426f2bb873148371e134bc56b210'
review_loop_iteration: 0
followup_review_recommended: false
context: ['{project-root}/docs/avvik.md', '{project-root}/docs/prosess/README.md', '{project-root}/docs/prd-addendum.md', '{project-root}/docs/sprint-change-proposal-2026-12-13.md']
warnings: []
deferred: []
---

<intent-contract>

## Intent

**Problem:** `docs/avvik.md` lists only the three cuts of 2026-12-14 and the scope change. The README does not link to it. `docs/prosess/README.md` covers planning only, not how AI was used in development, testing and QA.

**Approach:** Complete `avvik.md` (brief vs PRD, dated PRD/architecture changes, #14 scope change, fallback cuts and the ones not taken, process deviations), link it from the README, extend `prosess/README.md` with the AI-use record and build examples, then close #22 with a comment. NFR17, DR5 (deviations), DR7; updates #15.

## Boundaries & Constraints

**Always:** Docs in Norwegian bokmål like the existing files. Every deviation has a date, a reason and an issue or PR number that exists. Every link points to a file or log that exists. Examples come from real PR comments, spec triage logs and session logs.

**Never:** No invented sources, PR numbers or findings. Do not claim an eval report exists (`docs/ai-eval/` has none yet; the run is owner issue #87). No code changes. Do not edit the existing table rows of `prosess/README.md`, only extend.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Deviation row | any row in avvik.md | date, change, reason, source (#issue or PR) | row left out if no source can be named |
| Link | any relative link in the two docs | target file exists | link fixed or removed |
| Eval reports | `docs/ai-eval/` | linked as folder with how-to; says no report yet if none | never cites a report that is absent |

</intent-contract>

## Code Map

- `docs/avvik.md` -- 3 rows today; extend per the AC.
- `docs/prd-addendum.md` §1, `docs/prd.md` lines 139–161 -- brief-vs-PRD differences and dated change notes (#20, #14).
- `docs/architecture/ARCHITECTURE-SPINE.md` lines 79, 179 -- dated `keyValues` and AR27 changes.
- `docs/sprint-change-proposal-2026-12-13.md` §6 -- fallback cuts; cuts 1–3 taken, 4 (Epic 5) and 5 (course content) not taken.
- `docs/prosess/README.md` -- extend; table of corrections at the end of "Eksempler".
- `README.md` line ~262 -- docs table; add avvik row.
- PR comments with code review: #66 (3.3), #75 (4.3), #86 (5.2). Process PRs: #59 (two review layers), #33 (loop), #89 (Docker verified in CI, #29).

## Tasks & Acceptance

**Execution:**
- `docs/avvik.md` -- add rows and intro, split into sections -- AC 1
- `README.md` -- add link to `docs/avvik.md` in the docs table -- AC 1
- `docs/prosess/README.md` -- add sections for development, testing, QA and build examples with links -- AC 2
- `docs/leveransekrav.md` -- point row 2 to the finished avvik.md -- consistency
- GitHub #22 -- comment where each point ended up, close; comment on #15 -- AC 3

**Acceptance Criteria:**
- Given the brief, PRD addendum §1, the dated PRD/architecture changes and #14, when avvik.md is read, then each deviation has date, reason and issue or PR, and it records the 2026-12-13 scope change and every fallback cut with its date.
- Given the README, when the docs table is read, then it links to avvik.md.
- Given `docs/prosess/README.md`, then it covers development, testing and QA with links to session logs, PR comments and `docs/ai-eval/`, and the corrections table has build examples.
- Given #22, then it is closed with a comment listing where each point went.

## Spec Change Log

## Review Triage Log

### 2026-12-15 — Review pass
- verdicts: 15 rows from 23 reported findings (Blind Hunter 8, Edge Case Hunter 15; duplicates merged into one row) — high 0, medium 0, low 9, false 6, maybe-false 0
- findings:
  - `[low]` `patch` BH+EC: cuts 4–5 had an empty date and weak source — set "ikke tatt", added proposal §6 as source, noted cut 4 depends on #87.
  - `[low]` `patch` BH: "lint and tests before every push" unbacked by CI — reworded as a local rule and added a process deviation row in avvik.md §5.
  - `[low]` `patch` EC: Story 5.2 row said "three fixes" but named one — all three now named.
  - `[low]` `patch` EC: Story 3.3 counts did not add up — verdict split from the triage log added.
  - `[low]` `patch` BH: question bank called "håndskrevet" — now says AI drafted and owner checks against sources (#62).
  - `[false]` `reject` BH: "31 stories" vs "9 of 30" inconsistent — both quoted from their sources (proposal §1, log 977) at different dates.
  - `[false]` `reject` BH+EC: owner approval of #59 unverifiable — PR #59 body states it.
  - `[false]` `reject` EC: spec status lags (`in-progress`) — transient commit state, fixed by step 4.
  - `[false]` `reject` EC: relative links unchecked — all cited logs, scripts and docs verified to exist with `ls`.
  - `[false]` `reject` EC: xfail claim — `api/tests/test_evals.py:236` has `pytest.xfail`.
  - `[false]` `reject` EC/BH: "only workflow is docker.yml" unverified — `ls .github/workflows` shows only docker.yml.
  - `[low]` `reject` BH: README heading says "etter Epic 2", other leveransekrav rows stale, no prompt excerpts or model names — README and leveransekrav rework belong to Story 6.3, outside this story's AC.
  - `[low]` `reject` BH: AI-use account misses the planning phase — it is already covered by the existing "Slik ble hvert dokument laget" and overview sections.
  - `[low]` `reject` EC: eval and cut 4 text goes stale if #87 runs — recorded as dated state; the owner updates it with the report.
  - `[low]` `reject` EC: 4.3 row should list each Hard Stop test — detail is in PR #75 and spec 4.3.

## Verification

**Commands:**
- `npx --yes markdown-link-check` is not required; instead a script checks that every relative link in `docs/avvik.md`, `docs/prosess/README.md` and the README row resolves -- expected: no missing file.
- `gh pr view <n>` for each PR number cited -- expected: exists.

## Auto Run Result

Status: done

**Summary.** `docs/avvik.md` is complete in five sections (brief vs PRD, dated PRD/architecture changes, the #14 scope change, fallback cuts 1–5 with dates and which were not taken, process deviations). The README and `docs/leveransekrav.md` link to it. `docs/prosess/README.md` keeps its rows and adds five build examples plus sections on AI in development, testing and QA with links to logs, PR comments and `docs/ai-eval/`. #22 was closed with a comment and #15 got a comment.

**Files.** `docs/avvik.md`, `docs/prosess/README.md`, `README.md`, `docs/leveransekrav.md`, this spec.

**Review.** Blind Hunter and Edge Case Hunter ran. Patches: 5 low. Deferred: none. Rejected: 10 (see triage log). Follow-up review recommended: false.

**Verification.** Cited files exist (`ls`), cited PR and issue numbers exist (checked by the implementer with `gh`), `xfail` claim and the single workflow checked in the repo. No code changed, so lint and tests were not affected.

**Residual risks.** `docs/ai-eval/` has no report yet (#87), so the eval claims are marked as not run. The "not taken" status of cut 4 depends on #87. The README heading "etter Epic 2" and other stale README rows belong to Story 6.3.
