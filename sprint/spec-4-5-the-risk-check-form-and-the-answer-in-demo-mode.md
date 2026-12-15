---
title: 'Story 4.5: The risk-check form and the answer in Demo Mode'
type: 'feature'
created: '2026-12-15'
status: 'done'
baseline_revision: 'c0cf7691134510c42d72a3df5ec9d0eef714da52'
review_loop_iteration: 0
followup_review_recommended: false
context: ['{project-root}/docs/ux/EXPERIENCE.md', '{project-root}/sprint/epic-4-context.md']
warnings: ['oversized']
deferred:
  - summary: >-
      Scenario photos are not in the repo, so the photo slot shows a text note and the image path is untested.
    evidence: |-
      Owner-only: the owner collects the photos (existing issue #69, needs-owner). Every scenario.json has images: [].
    location: >-
      content/test-scenarios/*/scenario.json
    severity: low
---

<intent-contract>

## Intent

**Problem:** After the Safety Gate the Field Helper shows only "Økta er startet." There is no Test Scenario chooser, no Risk-Check Form and no answer, so the assessor cannot see the Field Helper work without a key.

**Approach:** After the gate, Demo Mode shows S12 (scenario chooser), then S8 (the form, pre-filled and read-only, from the scenario) and S9 (the one answer) by calling `POST /api/field-helper/check` through `lib/api`. The form component takes an `editable` flag for Story 5.2. FR-11 (form), FR-12, FR-15, FR-16, AR15, AR17, AR23, AR25, UX-DR19 (form), 22, 23, 26, 27, DR3. Warnings and Hard Stops get only a plain interim list here; their real design is Story 4.6.

## Boundaries & Constraints

**Always:** Mode comes from `/api/status` only; a failed call shows the error state, never Demo Mode (AD-12). Every session starts at the gate; "Ny økt" and "Avslutt økta" both give a new `sessionId` and S7. Form questions, choices and help text come from `content/safety/risk-check-form.json` (zod in `web`, pytest checks its fields against `ScenarioFacts`). Safety texts come from `content/safety/{hard-stops,warnings}.json` by code, never from the answer. Slow notice at 30 s, abort at 55 s; any api error gives "Felthjelperen svarte ikke. Ingen bilder er lagret." with "Prøv igjen" and no AI text. No motion on screen change; the three-dot pulse is quiet and stops under reduced motion. Copy in bokmål, code in English. `web` calls api only in `lib/api`. Feature folders do not import each other. Hand edits of `schema.d.ts` are forbidden.

**Never:** No live mode, no photo upload or photo send (Story 5.2), no privacy notice (5.2), no full Warning card or Hard Stop screen (4.6). Demo requests send `images: []`. No input on S9.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Demo chooser | gate confirmed, mode demo | S12 lists all scenarios "N · title"; header DEMO | Mode not yet known: nothing shown |
| Status fails | `/api/status` down | error state with "Prøv igjen" (reload), no chooser | never Demo Mode |
| Pick scenario | tap ts-05 | new `sessionId`; header "DEMO · testscenario 5"; S8 read-only, photo slot, plan text, "Send" | no image file: slot says so, text alternative still present |
| Scenario without diameter | ts-09 form `{}` | "Send" still enabled (read-only demo) | editable mode disables Send until diameter |
| Send | scenario form as `knownFacts` | waiting bubble, then S9: plan bubble, "FELTHJELPER · EN MASKIN" + DEMO, questions, recap | |
| Hard Stop answer | `hardStops` non-empty | interim stop box with title and referral per code, no answer text | text from `hard-stops.json` |
| Warning answer | `warnings` non-empty | interim list above the answer | text from `warnings.json`, `{diameterCm}` filled |
| Slow | no reply after 30 s | "Dette tar lengre tid enn vanlig." and "Prøv igjen" | |
| Timeout or error | 55 s abort or any api error | "Felthjelperen svarte ikke. Ingen bilder er lagret." + "Prøv igjen" | no partial text |
| End | "Ny økt" / "Avslutt økta" | S7, new session, header back to plain DEMO | |

</intent-contract>

## Code Map

- `web/features/field-helper/FieldHelper.tsx` -- `Session` owns `confirmed`; `SessionStarted` is the placeholder to replace. Add `onNewSession` (new `sessionId`).
- `web/lib/api/index.ts` -- only api caller; add `checkField(body, signal)` using `apiRequest`. Types from `schema.d.ts` (`CheckRequest`, `CheckResponse`, `ScenarioFacts`).
- `web/lib/api/mode.ts` -- `knownMode` is `undefined` while loading, `null` when down; expose `useRunModeResult()` (undefined | null | mode) and keep `useRunMode`.
- `web/components/layout/DemoBadge.tsx` -- add scenario label from new `demo-scenario.ts` store (`useSyncExternalStore`).
- `web/lib/content/{schemas,index}.ts` -- add `riskCheckFormSchema`, `scenarioSchema` (loose: id, number, title, form, planText, images), `safetyTextsSchema`; loaders `loadRiskCheckForm`, `loadScenarios`, `loadSafetyTexts`. `copy-content.mjs` already copies content and images.
- `web/app/felthjelper/page.tsx` -- load the three and pass as props.
- `content/safety/risk-check-form.json` -- new. `api/app/core/content.py` `ScenarioFacts` is the field list; `api/tests/test_safety_text.py` is the pattern for the validator.
- `content/test-scenarios/ts-NN-*/scenario.json` -- `images` is empty everywhere (owner photos, #69); form keys are `ScenarioFacts` names.
- `web/components/ui/{Button,LiveRegion}.tsx` -- reuse. Tests render to a string (no jsdom).

## Tasks & Acceptance

**Execution:**
- `content/safety/risk-check-form.json`, `web/lib/content/*`, `api/tests/test_risk_check_form.py` -- form content, loaders, validator against `ScenarioFacts` -- UX-DR19, AR17.
- `web/lib/api/{index,mode}.ts`, `web/components/layout/{demo-scenario.ts,DemoBadge.tsx}` -- `checkField`, load state, scenario label -- AR17, UX-DR26.
- `web/features/field-helper/{RiskCheckForm,ScenarioChooser,AnswerView,useCheckRun,checkRun}.ts*`, `FieldHelper.tsx`, `web/app/felthjelper/page.tsx` -- S12, S8, S9, waiting, timeouts, new session -- FR-11, FR-12, AR23, AR25.
- `web/tests/risk-check.test.tsx`, `web/e2e/risk-check.spec.ts` -- request build, form markup, answer states, full demo flow on the real api -- AC.

**Acceptance Criteria:**
- Given Demo Mode and a confirmed gate, then S12 lists every scenario with number and title and the header shows DEMO.
- Given I pick a scenario, then a new `sessionId` starts, the header says "DEMO · testscenario N", and S8 shows the read-only form, its photo slot with a text alternative, its plan text and "Send".
- Given "Send", then the request carries the form as `knownFacts`, the waiting bubble shows, then S9 shows the plan bubble, the labelled answer, questions and the recap card, with only "Ny økt" and "Avslutt økta".
- Given 30 s or 55 s or an api error, then the slow notice or the error text with "Prøv igjen" shows and no AI text.
- Given `/api/status` fails, then the error state shows, not Demo Mode.
- Given keyboard or screen reader, then the answer is in a polite live region, each value is read with its question, and "Send", "Ny økt" and "Avslutt økta" are tabbable.
- Given `npm run lint`, `format:check`, `npm test` in `web/` and ruff and pytest in `api/`, then all pass.

## Spec Change Log

## Review Triage Log

### 2026-12-15 — Review pass
- verdicts: 36 findings (Blind Hunter 14, Edge Case Hunter 22) — high 0, medium 2, low 29, false 5, maybe-false 0; 4 patched, 32 rejected (the lows as unlikely, fixed by the spec, or a fix that adds branches)
- findings:
  - `[medium]` `[patch]` A 200 body with missing parts was cast to `CheckResponse` and could crash `AnswerView` (both layers) — `checkField` now throws on an incomplete body via `isCheckResponse`, so it ends in the one error state; unit tests added.
  - `[medium]` `[patch]` A code without a content text showed the bare code with no referral, and `texts["constructor"]` was truthy (both layers) — `safetyLines` uses `Object.hasOwn` and a generic referral; unit test added.
  - `[low]` `[patch]` The error view had no way out except "Prøv igjen" (Edge Case Hunter) — added "Avslutt økta".
  - `[low]` `[patch]` Nothing showed while `/api/status` loaded after the gate, so the pinned strip was missing (both layers) — the strip renders while loading.
  - `[false]` `[reject]` "Duplicate announcements of the slow notice" — only the live region and a non-live paragraph carry it; the paragraph is not a live region.
  - `[false]` `[reject]` "Hidden `sawRunning` in the form gives a stop with no visible cause" — no scenario form holds `sawRunning`; scenario 9 gets its stop from the plan text, which is shown.
  - `[false]` `[reject]` "Diameter in warning text can differ from the form" — `merge` keeps the form diameter (AD-5).
  - `[false]` `[reject]` "Retry with the same `sessionId` is rejected" — api is stateless and does not track ids.
  - `[false]` `[reject]` "Demo-scenario store cleanup can clear a newer number" — the old session's cleanup runs before the new one's effect; the e2e test checks the header after "Ny økt".
  - `[low]` `[reject]` Focus goes to the one h1, no "choose another scenario", `Ny økt` equals `Avslutt økta`, status "Prøv igjen" reloads the page, image `onError`, editable-only details (min 1, unanswered radio, `aria-describedby`), duplicate list keys, empty reply, scenario number duplicates (api pytest checks them), hard-coded 15 in a unit test, inline env var in the Playwright command, flaky timing — the spec fixes these behaviours (both session buttons return to S7, reload is the retry), the editable form is not used until Story 5.2, or the fix adds branches for a case content cannot reach today.

## Auto Run Result

Status: done

**Summary:** After the Safety Gate, Demo Mode shows S12 (scenario chooser), S8 (the form, pre-filled and read-only, with the photo slot and plan text) and S9 (plan bubble, labelled answer, questions, plan recap) from `POST /api/field-helper/check`. The form takes an `editable` flag for Story 5.2. A failed `/api/status` shows the error state; waiting, 30 s notice, 55 s abort and the error text follow the spec. Warnings and Hard Stops use a plain interim list from content (Story 4.6 gives them their design). The header shows "DEMO · testscenario N".

**Files changed:**
- `content/safety/risk-check-form.json`, `api/tests/test_risk_check_form.py` — form content and validator against `ScenarioFacts`.
- `web/lib/content/*`, `web/lib/api/{index,mode}.ts` — loaders, `checkField`, `isCheckResponse`, load state of the mode.
- `web/components/layout/{demo-scenario.ts,DemoBadge.tsx}` — scenario label in the header.
- `web/features/field-helper/*`, `web/app/felthjelper/page.tsx` — chooser, form, answer, check run, session flow.
- `web/tests/risk-check.test.tsx`, `web/e2e/risk-check.spec.ts`, `web/playwright.config.ts` — tests; the api server starts with an empty `OPENROUTER_API_KEY` so e2e always runs in Demo Mode.

**Review:** Blind Hunter and Edge Case Hunter ran (the other two layers are off for time). Patches applied: 4 (2 medium, 2 low). Deferred: 0 (photos are owner-only, below). Rejected: see the triage log. Errors found in the AI-generated code: an incomplete api body was trusted and could crash the answer; a code without text showed as a bare code; the error view had no exit; the strip was missing while the mode loaded.

**Follow-up review recommended:** false.

**Verification:** `web/`: `npm run lint`, `format:check`, `tsc --noEmit`, `npm test` (326 passed), `npx playwright test e2e/risk-check.spec.ts e2e/field-helper.spec.ts` (23 passed; the subagent's full run before the patches passed 147). `api/`: `uv run ruff check`, `ruff format --check`, `uv run pytest` (507 passed, run before the web-only patches).

**Residual risks:** every scenario has `images: []`, so the photo slot shows a text note and the image branch is untested (owner photos, #69). Not checked on a real phone. Live mode shows a plain note until Story 5.2. "Prøv igjen" on the status error reloads the page, so the gate must be held again.

## Design Notes

Read-only mode is `<dl>`: each question is a `dt` and its value the `dd`, so a screen reader reads question and value together. Editable mode (used by 5.2) uses `fieldset`/`legend` radio groups and a labelled number field. Species is the `isOak` field with the choices Eik, Ikke eik, Vet ikke. In read-only Demo "Send" ignores the missing-diameter rule because scenarios 9 and 14 must reach their stop. A form value `null` or missing reads "Vet ikke" (diameter: "Ikke oppgitt") and is sent as stored.

## Verification

**Commands:**
- `uv run ruff check && uv run ruff format --check && uv run pytest` (in `api/`) -- expected: all green
- `npm run lint && npm run format:check && npm test` (in `web/`) -- expected: all green
- `npx playwright test e2e/risk-check.spec.ts` (in `web/`) -- expected: all green
