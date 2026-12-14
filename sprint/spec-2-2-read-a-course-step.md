---
title: 'Story 2.2: Read a Course Step'
type: 'feature'
created: '2026-12-14'
status: 'done'
baseline_revision: 'e828a864d581bbf7e8fc9c559b84f34c7be3bde7'
review_loop_iteration: 0
followup_review_recommended: false
context:
  - '{project-root}/sprint/epic-2-context.md'
  - '{project-root}/docs/kursplan.md'
warnings: [oversized]
deferred:
  - '#45 Story 2.2: Test kurssteget med skjermleser (needs-owner)'
  - '#46 Story 2.2: Se over tekst og illustrasjon i steg 1 mot DESIGN.md og kildene (needs-owner)'
  - summary: >-
      Ring 1 body has two sentences beyond the plan's Innhold lines, and "Merket står på plagget." follows "Alt verneutstyret skal være CE-merket", so it also reads as covering the helmet.
    evidence: |-
      kilder.md:109 backs "si at merkingen står på plagget" for CE-marked trousers and boots. Checking text against the sources is owner-only; the suggestion to move the sentence right after the vernebukse/vernestøvler sentence was added to #46.
    location: >-
      content/course/verneutstyr.md:17
    severity: low
---

<intent-contract>

## Intent

**Problem:** The Course has no step yet. There is no `content/course/` file, no parser for Markdown with frontmatter, no `/kurs` routes, no shared content components, and the content validator does not know the course file shape (AD-3, AR8, AR9, AR26).

**Approach:** Write ring 1 (`content/course/verneutstyr.md`, from the plan's Ring 1) and its SVG illustration. Add a course loader with pydantic and pytest rules in `api`, and a loader with zod (`yaml` + `react-markdown`) in `web/lib/content/`. Build `SourceLink`, `KeyValue` and `Illustration` in `web/components/content/`, the step view in `web/features/course/`, and the routes `/kurs` (plain ordered links) and `/kurs/[stepId]` (static, one page per course file).

## Boundaries & Constraints

**Always:**
- The frontmatter is exactly `{ id, order, title, illustration, illustrationAlt, sourceIds, keyValues: [{ value, caption }] }`. Every key value `value` is a quoted YAML string. `illustration` is a path relative to `content/` under `images/` (for example `images/verneutstyr.svg`).
- Ring count N = the number of `content/course/*.md` files, read at build time. N is never hard-coded (today N = 1, so the header reads "1/1").
- The course text comes only from the plan's Ring 1 `Innhold` lines and their sources (SK, FK, STIHL). Bokmål, "du", no "!", none of the words in `FORBIDDEN` and no legal words. No citation codes appear in the body.
- Each key value `value` appears in the body (case-insensitive).
- Illustration: flat SVG, 2 px ink (`#2b2118`) outline on foreground figures, Kari, Figur distance, still. Fill and stroke colors come only from the DESIGN.md palette without the safety colors (see Design Notes). No gradient, `<animate*>`, `<set>`, `<script>`, CSS animation or raster image.
- Pages compose `AppShell` and have one h1, which is the step title. They are static and render with `api` stopped.
- Pin new dependencies exactly: web `yaml@2.9.1` and `react-markdown@10.1.0`; api `pyyaml==6.0.4` (already locked through uvicorn). Write the parser choice into the PR text.
- Tailwind classes come from the theme tokens only (`tests/conventions.test.ts`).

**Never:**
- No "Ferdig, neste ring" button, progress store, LockState, "Kurs" TopNav item or contents-list styling (Story 2.3). No Stump or mini stump (Story 2.4). No motion (Story 2.7). Rings 2–13 are not written (Stories 2.5/2.6).
- No raw HTML from Markdown: no `dangerouslySetInnerHTML` and no `rehype-raw`.
- Do not change `docs/kursplan.md`, `docs/kilder.md` or `content/sources.json`.
- `features/course` imports no other feature.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Valid ring 1 | `verneutstyr.md` as written | pytest passes; `/kurs/step-verneutstyr` renders | none |
| Unknown source | `sourceIds: [SK, XYZ]` | validator names the file and `XYZ` | fails |
| Missing image | `illustration: images/nope.svg` | validator names the file and path | fails |
| Image outside images/ | `../x.svg` or `x.svg` | validator rejects the path | fails |
| Empty alt | `illustrationAlt: "  "` | validator reports it | fails |
| Order | duplicate, gap, or not starting at 1 | validator reports the order list | fails |
| Bad id | `Step_1`, `step-`, or id ≠ `step-<file slug>` | validator reports the id | fails |
| Key value count | 0 or 4 | validator reports the count | fails |
| Value not in body | value `CE` missing from the body | validator names the value | fails |
| Not in plan | id, order, title, values or sourceIds differ from `kursplan.md` | validator names the field | fails |
| Unquoted `50:1` | YAML 1.1 gives an int | pydantic rejects a non-string value | fails |
| Extra or missing key | `foo: 1` / no `title` | pydantic error (api); `ContentError` naming file and field (web) | fails / build stops |
| Bad color | `fill="#c4461a"` or a gradient | validator names the file and color | fails |
| Unknown step URL | `/kurs/step-nope` | 404 (not-found page) | notFound() |

</intent-contract>

## Code Map

- `api/app/core/content.py` -- `CONTENT_DIR`, `load_text`, `Source`. Add `KeyValue`/`CourseStep` (pydantic, `extra="forbid"`, camelCase field names as in the frontmatter, plus `slug` and `body` set by the loader), `parse_course_file(path)` (splits `---` frontmatter, `yaml.safe_load`) and `load_course(content_dir)` (every `course/*.md`, sorted by name).
- `api/tests/content_rules.py` -- reuse `_STEP_ID`, `forbidden_words`, `normalise`, `_LEGAL_WORDS`, `_THREE_M`, `_FORTY_M`, `PlanStep`. Add `course_problems(steps, codes, content_dir, plan)` returning sentences, and `svg_problems(text)`.
- `api/tests/test_content.py` -- add a `content/course` section: the real files have no problems, plus one mutation test per I/O row (use `model_copy`/`dataclasses.replace`, and `tmp_path` for files). Pattern: the kursplan tests at l.~346–530.
- `web/lib/content/{schemas,parse,index}.ts` -- `ContentError(file, field, problem)`, `parseContent`. Add `courseStepSchema` (strictObject; `keyValues` min 1 max 3; `sourceIds` min 1), a frontmatter splitter (throws `ContentError` on a missing block or bad YAML), `loadCourse(dir)` (sorted by `order`) and `loadCourseStep(id, dir)`.
- `web/scripts/copy-content.mjs` -- already copies `content/images/*.svg` to `public/content/images/`; the URL is `/content/<illustration>`. No change.
- `web/components/layout/{AppShell,BackLink}.tsx` -- `AppShell backLink` slot; `BackLink href="/kurs" label="Innhold"`.
- `web/app/kilder/page.tsx` -- static page pattern; anchors `kilde-<id>` via `sourceAnchor`; `sourceYear` gives "uten dato" for null.
- `web/tests/ui.test.tsx` -- `renderToStaticMarkup` pattern for component tests (no jsdom).
- `web/e2e/kilder.spec.ts`, `landing.spec.ts` -- `mockStatus`/`openPage` (api "down" = route abort), the 200 % reflow test at l.~371.
- `web/node_modules/next/dist/docs/app/api-reference/functions/generate-static-params.md` -- Next 16.5 with `cacheComponents`: `params` is a Promise. `dynamicParams` is unavailable, so call `notFound()` for an unknown id.

## Tasks & Acceptance

**Execution:**
- `content/course/verneutstyr.md` -- ring 1 frontmatter + body from Design Notes -- AR8, FR-1, FR-2.
- `content/images/verneutstyr.svg` -- Kari in full protective equipment, Figur, 4:3 viewBox (`0 0 640 480`), DESIGN.md style -- UX-DR8.
- `api/pyproject.toml`, `api/uv.lock` -- `uv add pyyaml==6.0.4`.
- `api/app/core/content.py` -- course models + loader.
- `api/tests/content_rules.py`, `api/tests/test_content.py` -- `course_problems` + `svg_problems` and the tests for every I/O row -- AR9.
- `web/package.json`, `web/package-lock.json` -- `npm install --save-exact yaml@2.9.1 react-markdown@10.1.0` -- AR26.
- `web/lib/content/schemas.ts`, `parse.ts`, `index.ts` -- course schema, frontmatter parse, loaders. Also `courseCount`, or use `loadCourse().length`.
- `web/components/content/{SourceLink,KeyValue,Illustration,index}.tsx` -- shared components for reuse by the Quiz -- UX-DR9.
- `web/features/course/{CourseStep,StepHeading}.tsx` -- the step view. `StepHeading` is a client component: the h1 with `tabIndex={-1}`, focused on mount with `{ preventScroll: true }`.
- `web/app/kurs/page.tsx` -- h1 "Innhold", `<ol>` of links to each step in order -- so "‹ Innhold" has a target.
- `web/app/kurs/[stepId]/page.tsx` -- `generateStaticParams` from `loadCourse()`, `generateMetadata` ("<title> – Felleklar"), `notFound()` for an unknown id, `AppShell` with backLink = BackLink + "n/N".
- `web/tests/content.test.ts`, `web/tests/ui.test.tsx` -- Vitest: the real course loads; a missing frontmatter block, an extra key, 0/4 keyValues and an empty sourceIds throw `ContentError` naming file and field; the components' markup (SourceLink text/href, KeyValue serif number + caption, Illustration alt + `rounded-lg`).
- `web/e2e/course.spec.ts` -- Playwright for the step-page ACs below. N is read from `content/course/` with `fs`.
- GitHub -- create two `needs-owner` issues: "Story 2.2: Test kurssteget med skjermleser" and "Story 2.2: Se over tekst og illustrasjon i steg 1 mot DESIGN.md og kildene". Add them to `deferred`.

**Acceptance Criteria:**
- Given `/kurs/step-verneutstyr` with api down, when it loads, then there is one h1 = "Verneutstyr" and it has focus; the header has a "‹ Innhold" link to `/kurs` and "1/N" (N = file count) with the screen-reader text "Steg 1 av N"; the illustration has alt = `illustrationAlt`, its image loads (200) and its frame is `rounded-lg`; each key value shows its value in the serif number style over its caption, and its text is in the body; there is one "Kilde: <publisher> <year> ›" link per sourceId, to `/kilder#kilde-<id>`.
- Given the step page scrolled down, when I open a source link and go back, then the URL is the step and `scrollY` is the same (±2 px).
- Given the course files, when I open `/kurs`, then it lists the steps in `order` as links inside an `<ol>`, and each link opens its step.
- Given a 360 px viewport and 200 % text, when the step page loads, then it has no sideways scroll.
- Given the step page, when I Tab from the top, then the skip link, "‹ Innhold" and the source links are reached in reading order with visible focus.
- Given the finished change, when the full checks and `npm run build` run, then all pass and `/kurs/step-verneutstyr` is prerendered.

## Spec Change Log

- SourceLink stays on `next/link`: the Playwright test "back from a source link keeps the scroll position" passes with client navigation, so no switch to a plain `<a>` was needed.
- `parseContent` now names an extra key itself as the field (`felt "foo"`, `felt "0.note"`) instead of its parent, so the "extra key" row names the field. The existing sources.json test was updated to match.
- The pure source helpers (`sourceYear`, `sourceAnchor`, `groupSources`) moved to `web/lib/content/format.ts` (still re-exported from `@/lib/content`), so `components/content` does not import `node:fs` and can be used from client components later.

## Review Triage Log

### 2026-12-14 — Review pass
- verdicts: 32 findings — high 0, medium 3, low 24, false 5, maybe-false 0
- review diff: all changes since baseline except the generated `web/package-lock.json` and the spec itself (the spec goes to the edge-case layer alone as claims file).
- findings:
  - **Blind Hunter**
  - `[low]` `[patch]` `test_course_loader_reads_ring_1` indexes `course[0]`, but `load_course` sorts by file name, so ring 2 (`sagas-…`) breaks it — fixed: ring 1 is found by id.
  - `[low]` `[defer]` Body has sentences not in the plan's Innhold lines ("fra topp til tå", "Merket står på plagget.") and two repeats; "plagget" read after "Alt verneutstyret" also covers the helmet — kilder.md:109 backs "si at merkingen står på plagget" for the trousers and boots, and the repeats mirror two plan lines (SK, STIHL). Text against sources is owner-only: carried to #46 with the suggestion to put "Merket står på plagget." right after the vernebukse/vernestøvler sentence.
  - `[low]` `[patch]` Captions (and body coverage) never compared to kursplan.md — fixed: `_plan_problems` compares captions in order; body coverage is fuzzy text matching and stays with the owner review (#46).
  - `[low]` `[patch]` Duplicate `sourceIds` pass the set comparison and give two identical links with one React key — fixed: duplicate sourceId reported (group "duplicate sourceIds").
  - `[low]` `[patch]` Python illustration regex uses Unicode `\w`, web regex is ASCII — fixed: ASCII file-name class (group "path regex").
  - `[low]` `[patch]` The two YAML/frontmatter parsers disagree: indented `---` accepted in Python; duplicate keys last-wins in PyYAML vs error in `yaml` — fixed the delimiter (column-0 `---` only); duplicate keys already stop the web build loudly, a custom PyYAML loader is more than a direct fix (group "delimiters").
  - `[medium]` `[patch]` Markdown beyond p/strong/em/lists is silently flattened and no rule rejects it — fixed: body Markdown rule in pytest + CourseStep render test (group "body Markdown").
  - `[low]` `[patch]` `svg_problems` misses event handlers, `javascript:`, foreignObject, filters, external href; opacity can blend colors — fixed the banned list; opacity stays allowed (spec reading: literal fill/stroke values are checked, visor uses ink-secondary at 0.12) (group "svg banned").
  - `[low]` `[patch]` No test for h1 focus after in-app navigation — fixed: `toBeFocused()` after the click from /kurs.
  - `[low]` `[patch]` `loadCourseStep` unused by the app; no 4:3 viewBox check — fixed: `generateMetadata` uses `loadCourseStep`; a viewBox rule is new complexity for a case no file has yet, not taken.
  - `[false]` `[reject]` "The patch leaves out the spec and package-lock" — excluded by design: the spec is the claims file for the edge-case layer only, and the lockfile is generated by `npm install --save-exact`.
  - **Edge Case Hunter**
  - `[low]` `[patch]` `slug:`/`body:` in frontmatter silently overwritten by the Python loader, rejected by zod — fixed: `CourseFileError`.
  - `[low]` `[patch]` Indented `---` inside a block scalar ends the Python frontmatter early — fixed (group "delimiters").
  - `[low]` `[patch]` Duplicate sourceIds — fixed (group "duplicate sourceIds").
  - `[low]` `[patch]` Illustration name differing only in case passes on macOS, 404 on Linux — fixed: exact name must be in the directory listing.
  - `[low]` `[patch]` Non-ASCII illustration name — fixed (group "path regex").
  - `[low]` `[patch]` `animation-name:` / `transition:` not caught — fixed (group "svg banned").
  - `[low]` `[patch]` `<feImage>` / external `<use href>` not caught — fixed (group "svg banned").
  - `[low]` `[patch]` Citations with `;` or `og` not detected — fixed: split on `,`, `;` and `og`.
  - `[medium]` `[patch]` Raw HTML, links, images, headings, `---` in the body — fixed (group "body Markdown").
  - **Verification Gap**
  - `[medium]` `[patch]` No test renders `CourseStep`, so the Markdown allow-list can regress — fixed: `describe("CourseStep")` in `ui.test.tsx` (group "body Markdown").
  - `[low]` `[patch]` `ILLUSTRATION_COLORS` is a hand copy with nothing tying it to DESIGN.md (filed `defer`, but caused by this change and cheap) — fixed: pytest compares it to DESIGN.md's `colors:` minus the four safety colors.
  - `[low]` `[patch]` Other: non-ASCII illustration names — fixed (group "path regex").
  - `[low]` `[patch]` Other: indented `---` delimiters — fixed (group "delimiters").
  - **Intent Alignment**
  - `[low]` `[defer]` R1: body adds two sentences beyond the Innhold lines and drops "Kurset nevner ingen standardnumre." — the dropped line is an author note, not course text; the rest is the same item as the Blind Hunter body finding, carried to #46.
  - `[low]` `[reject]` R8: "static / api stopped" and the 404 are tested only against `next dev` — checked by hand: `npm run build` lists `/kurs/step-verneutstyr` as ○; `next start` serves it 200 with the svg 200; `/kurs/step-nope` shows "Fant ikke siden" with `noindex` but HTTP 200, the documented Cache Components behavior (node_modules/next/dist/docs/app/api-reference/file-conventions/loading.md:126). A real 404 needs a Proxy check, more than a direct fix, and users see the same not-found page. Residual risk.
  - `[false]` `[reject]` Matrix rows are tested on `model_copy` objects, not files — the Code Map prescribes it; `course_problems` is the validator, and file parsing has its own on-disk tests.
  - `[false]` `[reject]` Web YAML 1.2 accepts unquoted `50:1` as a string — pytest (AR9, the single validator) rejects it; the web loader only stops malformed builds. The sources.json message change is in the Spec Change Log.
  - `[low]` `[reject]` Key value in body: whole-word in api vs substring in web tests — the web checks are tests on the real content, not validators; both agree today; no harm.
  - `[false]` `[reject]` Header `n` is the index, not `order` — pytest enforces orders 1..N, so index + 1 = order.
  - `[low]` `[reject]` Outline width, Kari's look, Figur distance, sentence-to-source mapping are not automated — owner-only, already deferred as #45/#46.
  - `[false]` `[reject]` "Parser choice in PR text" cannot be seen in the diff — it is written in the PR description.

## Design Notes

**`content/course/verneutstyr.md`** (from kursplan Ring 1; body sentences map to SK, FK and STIHL, and kilder.md l.103–115):
```
---
id: step-verneutstyr
order: 1
title: Verneutstyr
illustration: images/verneutstyr.svg
illustrationAlt: "Kari står i fullt verneutstyr: hjelm med hørselvern og visir, signaljakke, hansker, vernebukse og vernestøvler. Ved føttene står et førstehjelpsskrin."
sourceIds: [SK, FK, STIHL]
keyValues:
  - { value: "CE", caption: "merket på alt verneutstyret" }
  - { value: "Visir", caption: "eller vernebriller, alltid" }
---
Når du bruker motorsag, har du på deg verneutstyr fra topp til tå.

Bruk hjelm med hørselvern, og visir eller vernebriller. Visir eller vernebriller skal du alltid bruke. Med batterisag kan du droppe hørselvernet.

Vernebukse og vernestøvler skal være CE-merket, med sagbeskyttelse. Alt verneutstyret skal være CE-merket. Merket står på plagget.

Bruk hansker med godt grep og en signalfarget jakke.

Ha enkeltmannspakke eller førstehjelpsskrin på arbeidsstedet.
```

**Allowed illustration colors** (DESIGN.md tokens, compared case-insensitively; `none` and `transparent` are also allowed): ground `#f6f1e4`, surface `#fcf9f1`, ink `#2b2118`, ink-secondary `#5a4636`, moss `#4f6b3a`, moss-deep `#34482a`, meadow `#c9d6a3`, meadow-deep `#afc385`, path-sand `#f1dca6`, ochre `#e2a93b`, bark `#6b4a2f`, bark-light `#a57c55`, skin `#e7be96`. Signal, signal-tint, signal-text and stop are banned. The plan asks for a yellow signal jacket that is not orange: use ochre with path-sand reflective bands. The helmet is ochre too, kept apart by the ink outline. The rule reads every `fill=`, `stroke=`, `stop-color=` and `style` color, including 3-digit hex and `rgb()`.

**Plan match:** `course_problems` takes `parse_kursplan()`. It finds the plan step by id, and requires order = ring number, title equal, the key value `value`s in the same order, and the same `sourceIds` set.

**Header:** `backLink={<><BackLink …/><span><span aria-hidden="true">1/N</span><span className="sr-only">Steg 1 av N</span></span></>}`.

**SourceLink:** `next/link` to `/kilder#kilde-<id>`, `text-meta text-moss-deep`, text "Kilde: {publisher} {sourceYear} ›" with the "›" `aria-hidden`. If client navigation does not restore scroll on back (check with the Playwright test), switch to a plain `<a>` and record that in the spec.

**Illustration:** `next/image` with `unoptimized` (SVG), `src="/content/" + illustration`, width 640 and height 480, `className="h-auto w-full"`, inside a `rounded-lg overflow-hidden` frame.

## Verification

**Commands:**
- `cd api && uv run ruff check && uv run ruff format --check && uv run pytest` -- expected: all pass
- `cd web && npm run lint && npm run format:check && npm test && npm run build && npx playwright test` -- expected: all pass; the build output lists `/kurs/step-verneutstyr` as prerendered

## Auto Run Result

Status: done

**Summary:** Ring 1 (Verneutstyr) is the first Course Step. `content/course/verneutstyr.md` and its SVG illustration are validated by pytest (`course_problems`, `svg_problems`) against kilder.md, kursplan.md and the DESIGN.md palette. The web side loads course files with `yaml` 2.9.1 + zod and renders the body with `react-markdown` 10.1.0 (no raw HTML). `/kurs` lists the steps in an `<ol>`, and `/kurs/[stepId]` is a static page per course file with "‹ Innhold", "n/N", the illustration, the body, the key values and one source link per sourceId.

**Files changed:**
- `content/course/verneutstyr.md` — ring 1 frontmatter and body.
- `content/images/verneutstyr.svg` — Kari in full protective equipment, DESIGN.md palette, still.
- `api/pyproject.toml`, `api/uv.lock` — `pyyaml==6.0.4`.
- `api/app/core/content.py` — `KeyValue`, `CourseStep`, `CourseFileError`, `parse_course_file`, `load_course`.
- `api/tests/content_rules.py` — `course_problems`, `svg_problems`, the body-Markdown and citation rules, shared `_text_problems`.
- `api/tests/test_content.py` — the course section: one test or row per matrix row and per review fix, plus the DESIGN.md palette tie.
- `web/package.json`, `web/package-lock.json` — `yaml@2.9.1`, `react-markdown@10.1.0` (exact).
- `web/lib/content/{schemas,parse,index,format}.ts` — course schema, `parseFrontmatter`, `loadCourse`/`loadCourseStep`, pure source helpers moved to `format.ts`.
- `web/components/content/{SourceLink,KeyValue,Illustration,index}` — shared content components.
- `web/features/course/{CourseStep,StepHeading}.tsx` — the step view; the h1 takes focus without scrolling.
- `web/app/kurs/page.tsx`, `web/app/kurs/[stepId]/page.tsx` — the routes.
- `web/tests/content.test.ts`, `web/tests/ui.test.tsx`, `web/e2e/course.spec.ts` — Vitest and Playwright.

**Review findings:** 32 findings from 4 layers (blind hunter 11, edge case hunter 9, verification gap 4, intent alignment 8): high 0, medium 3, low 24, false 5.
- Patched (13 fixes, sent to the implementation subagent): 1 medium entry (body Markdown beyond p/strong/em/lists: pytest rule + CourseStep render test) and 12 low entries (ring 1 found by id in the loader test; captions compared with the plan; duplicate sourceIds; ASCII illustration file names; column-0 `---` delimiters; `slug`/`body` keys rejected; more banned SVG content; citations split on `;` and `og`; exact-case illustration file name; palette tied to DESIGN.md; h1 focus after in-app navigation; `generateMetadata` uses `loadCourseStep`).
- Deferred: 1 (ring 1 body wording against the sources, owner-only, added to #46).
- Rejected: the "patch leaves out spec/lockfile" claim (excluded by design); the soft 404 in production (see residual risks); matrix rows on `model_copy` (as the Code Map prescribes); web YAML 1.2 accepting unquoted `50:1` (pytest is the validator); different key-value-in-body predicates in tests (no harm); `n` = index (orders are enforced 1..N); unautomated illustration/text quality (owner issues #45/#46); parser choice in PR text (written in the PR); duplicate YAML keys in PyYAML and a 4:3 viewBox rule (more than a direct fix for a case no file has).

**Follow-up review recommended:** false — patched entries: high 0, medium 1, low 12.

**Verification:**
- `cd api && uv run ruff check && uv run ruff format --check && uv run pytest` — all pass, 228 passed.
- `cd web && npm run lint && npm run format:check && npm test` — all pass, 130 tests.
- `npm run build` — passes; `/kurs/step-verneutstyr` is listed as ○ (prerendered static).
- `npx playwright test` — 68 passed, 2 skipped (the opt-in screenshot spec).
- By hand with `next start`: `/kurs/step-verneutstyr` 200, `/content/images/verneutstyr.svg` 200, `/kurs/step-nope` shows "Fant ikke siden".

**Residual risks:**
- In the production build `/kurs/step-nope` shows the not-found page with `noindex` but HTTP status 200 (Cache Components streams the shell first; node_modules/next/dist/docs/app/api-reference/file-conventions/loading.md:126). The e2e 404 test runs against `next dev`. A true 404 needs a Proxy check on the step id.
- The SK source link reads "Kilde: Skogkurs, godkjent av Skogbrukets HMS-utvalg 2020 ›". The publisher name comes from `sources.json`, but "godkjent" is a word the course text avoids. Raised in #46.
- The helmet and the jacket are both ochre, kept apart by the ink outline. The owner judges it in #46.
- Owner-only: screen reader test (#45), text and illustration against DESIGN.md and the sources (#46).
