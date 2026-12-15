---
title: 'Story 6.2: Deviations and the AI-use record'
type: 'chore'
created: '2026-12-15'
status: 'in-progress'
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

## Verification

**Commands:**
- `npx --yes markdown-link-check` is not required; instead a script checks that every relative link in `docs/avvik.md`, `docs/prosess/README.md` and the README row resolves -- expected: no missing file.
- `gh pr view <n>` for each PR number cited -- expected: exists.
