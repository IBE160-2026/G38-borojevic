---
title: 'Story 1.4: Content pipeline and the Kilder / Om innholdet page'
type: 'feature'
created: '2026-12-13'
status: 'done'
baseline_revision: '8c04d3924318d013f199f2b23a5c2af468a4ff4a'
review_loop_iteration: 0
followup_review_recommended: false
context:
  - '{project-root}/sprint/epic-1-context.md'
  - '{project-root}/docs/kilder.md'
warnings: [oversized]
deferred:
  - summary: >-
      The npm run build and Docker content path (prebuild copy, COPY content/, static /kilder, build stop on bad content) has no automated test.
    evidence: |-
      VG and IA review rows: removing prebuild, the Dockerfile COPY or making the page dynamic would pass every suite. The build stop is tested only through the loader. A manual broken-build check ran in this pass; the Docker build is owner-only (no Docker on this machine), recorded as a comment on issue #29.
    location: >-
      web/package.json, web/Dockerfile
    severity: medium
  - summary: >-
      /kilder has not been tested with a real screen reader.
    evidence: |-
      Owner-only. Playwright checks accessible names, list roles and Tab order. Issue #39 (needs-owner) and Story 6.1.
    location: >-
      web/app/kilder/page.tsx
    severity: low
  - summary: >-
      The owner checks the sources.json title/publisher splits, the law dates and the about.md text against docs/kilder.md.
    evidence: |-
      Owner content review against sources (self-review, NFR9) cannot be done by an agent. Issue #38 (needs-owner).
    location: >-
      content/sources.json, content/about.md
    severity: low
---

<intent-contract>

## Intent

**Problem:** Felleklar has no content pipeline and `/kilder` 404s, so a user cannot see where the advice comes from or that the content is self-reviewed (FR-2, NFR8, NFR9, AR8, AR9, UX-DR31, DR3). An interrupted run left unreviewed WIP on `origin/wip/1.4-content-pipeline` (`68e88e8`, issue #25); its `sources.json` misses 6 of the 30 codes now in `kilder.md` and its about text has unsourced claims.

**Approach:** Reuse the WIP where it holds (copy script, zod parse, pydantic loader) and fix it: one `sources.json` entry per `kilder.md` code in `kilder.md` order, with a `group` field equal to the `kilder.md` section heading; a rewritten `about.md`; a pytest validator that checks every entry against its `kilder.md` row; a static `/kilder` page; and the #36 e2e test for the DemoBadge cache.

## Boundaries & Constraints

**Always:**
- Every value in `sources.json` is traceable to `docs/kilder.md`: `url` = the first link in the code's row; `title` = the link text (rows with an Utgiver column) or a case-insensitive substring of the Kilde cell (other rows, where the "Publisher: " prefix is moved to `publisher`); `publisher` = the Utgiver cell, or a substring of the Kilde cell; `date` = the Dato cell (`YYYY` or `YYYY-MM-DD`), `null` for "uten dato…", and for rows without a Dato column either `null` or a date string that appears in the row (the Lovdata law dates in the URLs). `group` = the `###` heading with a trailing "(lagt til …)" removed.
- `about.md` is plain paragraphs in bokmål: content checked by the project owner against the sources (self-review), not by a certified instructor; a passed quiz is not a kursbevis; Felleklar does not replace a chainsaw course, take a course such as Skogkurs even with experience (MSK, HQ). Never "sertifikat", "godkjent", "klar", "klarert", "trygt", "OK å felle". Study-project facts only from PRD §1 (IBE160, Høgskolen i Molde, one person).
- `web/lib/content` reads only `web/.content/` (and a dir passed in by tests), parses with zod, and throws `ContentError` with `Innholdsfeil i content/<file>, felt "<path>": <problem>`.
- `/kilder` renders without `api` (no api call except the shell's badge), with one h1, h2 "Om innholdet" (`#om-innholdet`) then one h2 per group; each entry `li#kilde-<id>` has the title as a link (accessible name = title + " (åpner kildens nettsted)"), publisher and year ("uten dato" if null). Every link is ≥ 48 × 48 px.

**Never:**
- No new runtime or dev dependencies, no markdown renderer, no `features/` folder, no SourceLink component (Epic 2).
- No env override for the content dir in `api`; only `settings.py` reads env. No change to `api` routes or the api Dockerfile.
- No fact, date or quote not in `kilder.md` / the PRD. No edits to `docs/kilder.md`.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Valid content | repo `content/` | pytest content suite passes; Vitest parses 30 sources and ≥ 1 about paragraph | none |
| Source missing a field | entry without `publisher` | pytest loader raises ValidationError; zod throws `felt "0.publisher"` | build stops with that message |
| Unknown id | `id: "XYZ"` | validator reports "XYZ is not a code in kilder.md" | test fails |
| Code without entry / duplicate / wrong order / wrong group / wrong url / date not in row | edited fixture | validator reports each problem | test fails |
| Bad JSON / bad url / bad date shape | fixture | `ContentError` naming file and field | build stops |
| about.md with a heading or list line | fixture | `ContentError` naming `about.md` and `avsnitt N` | build stops |
| api down | `/api/status` aborted | `/kilder` renders fully, no badge, no page error | none |
| Client navigation | `/` → click TopNav "Kilder" (desktop) | exactly one `/api/status` request, badge visible on both pages | none |

</intent-contract>

## Code Map

- `origin/wip/1.4-content-pipeline` (`68e88e8`) -- WIP to reuse via `git checkout origin/wip/1.4-content-pipeline -- <path>`: `web/scripts/copy-content.mjs` (drop the `FELLEKLAR_CONTENT_DIR` env), `web/lib/content/{parse,schemas,index}.ts`, `api/app/core/content.py` (drop env + `KILDER_MD`), `content/{sources.json,about.md}` (rewrite), `web/package.json` scripts `copy-content`/`predev`/`prebuild`.
- `docs/kilder.md:7-69` -- 30 codes in 5 `###` groups; tables differ: Utgiver+Dato (fag, årstid, strøm og vei), "Hva den viser" (standarder), Kilde only (regler, two tables). STD-17249 row has two links (DIN first).
- `web/components/layout/nav.ts:9` -- Kilder `/kilder`, Om innholdet `/kilder#om-innholdet`; `Footer.tsx` links `/kilder`. Reuse as is.
- `web/components/layout/DemoBadge.tsx:10` -- module-level status cache that #36 asks to test.
- `web/app/page.tsx`, `web/app/not-found.tsx` -- page pattern: `<AppShell>` + `max-w-reading` column. `web/tests/conventions.test.ts` enforces AppShell on every `page.tsx` and bans dropped Tailwind defaults.
- `web/next.config.ts:9` -- `cacheComponents: true`: no `export const dynamic`; sync `readFileSync` in a server component prerenders statically.
- `web/Dockerfile:15` -- builder copies only `web/`; prebuild needs `../content` → add `COPY content/ /content/`.
- `web/e2e/shell.spec.ts:12-38` -- `mockStatus`/`openPage` helpers and 48 px / Tab-order patterns to copy.
- `api/tests/conftest.py` -- autouse demo env; content tests need no app client.
- `README.md:54-68` -- test table ("ingen enhetstester ennå") to update; add a content note.

## Tasks & Acceptance

**Execution:**
- `content/sources.json` -- 30 entries `{ id, title, publisher, date, url, group }` in `kilder.md` order, values per the Always rules -- FR-2, AR8.
- `content/about.md` -- rewrite per the Always rules -- FR-2, NFR9.
- `api/app/core/content.py` -- `CONTENT_DIR` (repo `content/`), pydantic `Source` (extra forbid, date pattern, http(s) url as str), `load_sources(dir)`, `load_text(name, dir)` -- AR9 shared loader.
- `api/tests/content_rules.py` -- parse `kilder.md` rows (code, group, cells, links, row text) and `source_problems(sources, rows) -> list[str]` for every Always rule plus duplicates, missing codes and order -- AR9.
- `api/tests/test_content.py` -- real content has no problems; one fixture test per matrix row; about.md forbidden words (word-boundary `klar`) and required statements -- AR9, extensible sections for later rules.
- `web/scripts/copy-content.mjs`, `web/package.json` -- copy `../content` → `.content/`, images → `public/content/`, run as `predev`/`prebuild` -- AR8.
- `web/lib/content/{schemas,parse,index}.ts` -- zod `sourceSchema`, `aboutSchema` (paragraphs, no `#`/list/quote lines), `ContentError`, `loadSources(dir?)`, `loadAbout(dir?)`, `groupSources`, `sourceYear`, `sourceAnchor(id)` -- AR8.
- `web/tests/content.test.ts` -- real content parses (30 sources); broken fixtures in a tmp dir give the file+field message; grouping and year helpers.
- `web/app/kilder/page.tsx` -- static page per the Always rules, `metadata.title` "Kilder og om innholdet – Felleklar", `target:` highlight on entries -- UX-DR31, DR3.
- `web/e2e/kilder.spec.ts` -- headings order, 30 entries with `#kilde-<id>`, link names, publisher+year text, api down, nav/footer reach `#om-innholdet`, Tab reaches every main link, 48 px targets, 200 % reflow at 360 px, #36 navigation test.
- `web/.prettierignore`, `web/Dockerfile`, `README.md` -- ignore copies; copy `content/` in builder; document restart after content change and new tests.

**Acceptance Criteria:**
- Given the repo, when `uv run pytest` runs, then the content suite passes, and each broken fixture (missing field, unknown id, missing code, wrong url/group/order/date) makes its rule report a problem.
- Given `npm run dev` or `npm run build`, when the pre-script runs, then `web/.content/sources.json` and `about.md` exist; with a field removed from `content/sources.json`, `npm run build` stops with `Innholdsfeil i content/sources.json, felt "<n>.<field>"`.
- Given `/kilder` with api stopped or mocked, when Playwright loads it, then the headings, anchors, link names, publisher/year and keyboard criteria hold, and TopNav "Om innholdet" and the footer lead to the page with `#om-innholdet` present.
- Given the start page on desktop with status mocked to demo, when the user clicks TopNav "Kilder", then `/api/status` is requested exactly once and the badge stays visible (#36).

## Spec Change Log

## Review Triage Log

### 2026-12-13 — Review pass
- verdicts: 39 findings — high 0, medium 2, low 33, false 4, maybe-false 0
- findings:
  - `[low]` `[patch]` BH: about.md says content is checked against the sources, but six Regler sources are only from search results (kilder.md:60) — fixed: about.md now says some Regler sources are only found in search and not read in full.
  - `[low]` `[reject]` BH: standards entries drop the "Hva den viser" caveat (withdrawn standard) — the page is a source list, not advice; the course never names standard numbers (kilder.md:95); showing the caveat needs a new field.
  - `[low]` `[reject]` BH: notes sit in `publisher`, and "godkjent" shows on /kilder (SK: "Skogkurs, godkjent av Skogbrukets HMS-utvalg") — a verbatim kilder.md attribution that FR-2 traceability requires; it describes the PDF's endorsement, not the user, a tree or a quiz result, which UX-DR34 guards; changing it means loosening the traceability rule. Raised in the owner content-review issue.
  - `[low]` `[reject]` BH: laws show "Lovdata · 1961" and access dates are dropped — the enactment year is the standard law citation year and is in the kilder.md URL; FR-2 asks for publisher and year, not access date; owner checks the law dates in the content-review issue.
  - `[low]` `[patch]` BH: forbidden-word check misses inflections (trygg, klart, klare) — fixed: word-boundary regexes with inflections, whitespace normalised, tests for caught and allowed words.
  - `[low]` `[patch]` BH: title/publisher substring check accepts truncations ("Grannel") — fixed: word-boundary match plus a test.
  - `[low]` `[reject]` BH: BLOCK_LINE rejects wrapped lines like "15. juni" and does not reject inline markdown — about.md is a short single-owner text with one line per paragraph; a false stop names the paragraph; raw inline markup is visible at once; more rules add complexity.
  - `[low]` `[patch]` BH: tests hard-code 30 sources and the five group names — fixed: Vitest and e2e derive count and groups from sources.json; the pytest kilder.md parser pin stays as a deliberate check of the doc.
  - `[low]` `[reject]` BH: pydantic and zod schemas can drift (url regex vs z.url, empty list, calendar dates) — every current value is tied to its kilder.md row by pytest, and the zod parse still stops the build loudly; no drifting value shown.
  - `[low]` `[reject]` BH: api `CONTENT_DIR` resolves to /content inside the api container — no runtime caller exists in this story (spec: no api Dockerfile change); the first story that reads content at runtime must add the COPY. Residual risk.
  - `[low]` `[reject]` BH: `parse_kilder` raises a bare ValueError on a malformed row — fails loudly in a test helper with a traceback to the line; a guard for an undemonstrated state.
  - `[low]` `[patch]` BH: `<ul>` with list-style none loses list semantics in Safari/VoiceOver — fixed: `role="list"`.
  - `[low]` `[patch]` BH: `key={paragraph}` collides on identical paragraphs — fixed: key by index.
  - `[low]` `[reject]` BH: spec names a needs-owner issue without a number — fix edits this build's spec; the issue number is recorded under Auto Run Result.
  - `[low]` `[patch]` BH: README calls pytest "den eneste innholdsvalidatoren" next to the build-time zod stop — fixed: reworded (pytest checks against kilder.md, web zod-parses the shape).
  - `[low]` `[patch]` BH: about.md "Ta et kurs, for eksempel hos Skogkurs" softens "Ta Skogkurs" — fixed: "Ta et motorsagkurs hos Skogkurs, også om du har erfaring."
  - `[low]` `[reject]` EC: kilder.md row with a different cell count crashes `zip(strict=True)` — same root and reason as the parse_kilder row.
  - `[low]` `[reject]` EC: a pipe inside a kilder.md cell shifts cells — no cell has one; loud failure; same root as the parse_kilder row.
  - `[low]` `[patch]` EC: date-in-row rule accepts any 4-digit run in a URL (STD-11393 "3815") — fixed: boundary-aware match plus a test.
  - `[low]` `[reject]` EC: duplicate code in kilder.md makes the order zip raise — loud failure for an undemonstrated state.
  - `[low]` `[reject]` EC: pydantic/zod drift on Unicode digits and URL casing — same as the BH schema-drift row.
  - `[low]` `[patch]` EC: forbidden or required phrase wrapped across a line break — same fix as the BH inflection row (whitespace normalised).
  - `[low]` `[patch]` EC: substring check flags "utrygt" — same fix as the BH inflection row (word boundaries), with a test.
  - `[low]` `[reject]` EC: BLOCK_LINE rejects a wrapped line starting with "2026." — same as the BH BLOCK_LINE row.
  - `[low]` `[reject]` EC: setext underline, code fence, bold, links or HTML pass about.md — same as the BH BLOCK_LINE row.
  - `[low]` `[patch]` EC: duplicate React keys for identical paragraphs — same fix as the BH key row.
  - `[low]` `[reject]` EC: zod has no id uniqueness check — AR9 makes pytest the single validator and web only parses shape; pytest reports duplicates.
  - `[low]` `[reject]` EC: `groupSources` merges a repeated, non-adjacent group heading — kilder.md headings are unique topics; not demonstrated.
  - `[false]` `[reject]` EC: standalone runner lacks `.content`, so a runtime render throws — `/kilder` is prerendered static (`next build` shows ○); no runtime render reads `.content`.
  - `[low]` `[patch]` EC: .gif/.avif images are not copied to public/content — fixed: added to the image regex.
  - `[medium]` `[defer]` VG: `npm run build` / Docker content path is only checked by hand (prebuild dropped, COPY removed or page made dynamic would pass all suites) — deferred with #29; the manual broken-build check ran in this pass.
  - `[low]` `[patch]` IA: `group` changes the AR8/AD-3 five-field shape — fixed: ARCHITECTURE-SPINE AD-3 documents `group` as a dated change.
  - `[low]` `[reject]` IA: banned word "godkjent" rendered on /kilder — same as the BH notes-in-publisher row.
  - `[medium]` `[defer]` IA: the build-stop promise is tested only through the loader, not `npm run build` — same root as the VG row; deferred with #29.
  - `[false]` `[reject]` IA: api-down is tested only by aborting the browser call — `/kilder` has no server-side api call (static); the browser status call is the only api use, and shell.spec covers the 500 case.
  - `[low]` `[patch]` IA: README does not mention the Compose service after a content change — fixed: README says to run `docker compose up --build`.
  - `[false]` `[reject]` IA: extra h2 "Om innholdet" before the groups — the AC makes Om innholdet a section; heading levels stay in order (one h1, then h2s).
  - `[low]` `[defer]` IA: real screen-reader use is not tested — owner-only; Playwright checks accessible names, list roles and Tab order; needs-owner issue and Story 6.1.
  - `[false]` `[reject]` IA: #36 test, `:target` highlight, 48 px targets and reflow are beyond the story — all trace to DR3/UX-DR33 and issue #36, which is assigned to this story.

## Design Notes

- `group` is an extra field beyond AR8's five; it keeps the grouping in content (AD-3) instead of a heading list in code, and pytest ties it to `kilder.md`.
- Om innholdet comes first on the page, so the footer link and the TopNav "Kilder" link both show the self-review statement without scrolling.
- External links open in the same tab; the sr-only suffix plus a visible aria-hidden "↗" tells the user they leave Felleklar.
- STD-17249 keeps only the DIN link (one url per entry); the BSI link stays in `kilder.md`.
- Owner-only: the owner checks the `sources.json` title/publisher splits, the law dates and the about text against `kilder.md` (needs-owner issue). Real screen-reader testing is Story 6.1. The Docker build with `content/` goes to #29.

## Verification

**Commands:**
- `cd api && uv run ruff check && uv run ruff format --check && uv run pytest` -- expected: all pass
- `cd web && npm run lint && npm run format:check && npm test && npx playwright test` -- expected: all pass
- `cd web && npm run build` -- expected: `/kilder` prerendered static; a temporarily broken `content/sources.json` stops the build with the file+field message (reverted after)

## Auto Run Result

**Summary:** Content pipeline and the static `/kilder` page. `content/sources.json` has one entry per `docs/kilder.md` code (30, in five groups, in `kilder.md` order). `content/about.md` holds the self-review statement. `web` copies `content/` before dev/build and parses it with zod; a broken file stops the build with `Innholdsfeil i content/<file>, felt "<path>"`. `api` has the pydantic loader, and pytest ties every source to its `kilder.md` row and checks the wording in about.md. `/kilder` shows Om innholdet first, then one section per group with title links, publisher and year. The #36 e2e test checks that client navigation makes exactly one `/api/status` call.

**Resumed run:** the first run wrote the triage log below and was interrupted before every logged patch landed. On resume, five of the logged patches were missing and were applied: `role="list"` and keys by index in `page.tsx`, gif/avif in `copy-content.mjs`, the README rewording (pytest checks against `kilder.md`, zod checks the shape) plus the `docker compose up --build` note, and `group` documented under AD-3 in ARCHITECTURE-SPINE. The other logged patches were already in the tree and were checked against their rows. The deferred list was then filled in from the defer rows.

**Files changed:**
- `content/sources.json`: 30 sources `{ id, title, publisher, date, url, group }`, traced to `kilder.md`.
- `content/about.md`: Om innholdet (self-review, not a kursbevis, take Skogkurs, study project).
- `api/app/core/content.py`: `Source` model, `load_sources`, `load_text`, `CONTENT_DIR`.
- `api/tests/content_rules.py`: `kilder.md` parser and `source_problems` rules.
- `api/tests/test_content.py`: content suite, fixture tests per rule, about.md wording checks.
- `web/scripts/copy-content.mjs`, `web/package.json`: copy `content/` before dev/build.
- `web/lib/content/{schemas,parse,index}.ts`: zod schemas, `ContentError`, loaders and helpers.
- `web/tests/content.test.ts`: Vitest for real content, broken fixtures and helpers.
- `web/app/kilder/page.tsx`: the static `/kilder` page.
- `web/e2e/kilder.spec.ts`: Playwright for the page, api down, navigation, #36, keyboard, 48 px, reflow.
- `web/Dockerfile`, `web/.prettierignore`: copy `content/` in the builder; ignore the copies.
- `README.md`: status, test table, content section.
- `docs/architecture/ARCHITECTURE-SPINE.md`: AD-3 documents `group`.

**Review findings:** 39 findings in total. Patches: 15 rows, all `low`, grouped into 12 fixes, all applied. Defers: 3 rows (VG/IA build-path rows at `medium`, the screen-reader row at `low`), recorded in `deferred`. Rejects: 21 rows (4 `false`, 17 `low`); the reason for each is in the triage log above. No intent_gap and no bad_spec.

**Follow-up review recommendation:** `false`. Patched by verdict: high 0, medium 0, low 15.

**Verification (2026-12-14):**
- `api`: `uv run ruff check` passed; `uv run ruff format --check` passed (15 files); `uv run pytest` gave 55 passed.
- `web`: `npm run lint` passed; `npm run format:check` passed; `npm test` gave 103 passed (6 files); `npx playwright test` gave 35 passed.
- `npm run build`: `/kilder` is prerendered as static (○). With `publisher` removed from entry 2, the build stopped with `Innholdsfeil i content/sources.json, felt "2.publisher"`; the file was then restored.

**Owner-only / deferred:** Docker build and compose checks are recorded as a comment on #29. Content review against `kilder.md` is #38 (needs-owner). The screen-reader test is #39 (needs-owner).

**Residual risks:** `api` `CONTENT_DIR` resolves to `/content`, which does not exist in the api container, so the first story that reads content at runtime in `api` must add a COPY. The build/Docker content path has no automated guard (deferred).
