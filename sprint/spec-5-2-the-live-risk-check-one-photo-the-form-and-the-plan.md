---
title: 'Story 5.2: The live risk check: one photo, the form and the plan'
type: 'feature'
created: '2026-12-15'
status: 'in-progress'
baseline_revision: '90bab5f4ba276899481f9db72e2857ff7158afc3'
review_loop_iteration: 0
followup_review_recommended: false
context: ['{project-root}/docs/ux/EXPERIENCE.md', '{project-root}/docs/prd.md']
warnings: []
deferred:
  - summary: >-
      Phone check: the camera/library picker opens on a real phone, and the phone keyboard never hides "Send" or the saw-off strip.
    evidence: |-
      Owner-only acceptance (needs a real phone). Tracked as a needs-owner issue.
---

<intent-contract>

## Intent

**Problem:** In live mode, after the Safety Gate, `/felthjelper` shows only "Live-modus er ikke koblet til ennå." The user cannot send a form, a photo and a plan to the live api.

**Approach:** Add the live S8 (privacy notice, editable Risk-Check Form, one photo slot, plan field, "Send") and `web/lib/images/` (browser re-encode to JPEG, no EXIF), then send through `lib/api` and show S9/S10 with the existing screens. FR-11, FR-12, NFR1, NFR2, AR16 (browser), UX-DR19, UX-DR20, UX-DR22, DR3.

## Boundaries & Constraints

**Always:** Photo is decoded with `createImageBitmap(file, { imageOrientation: "from-image" })` and re-encoded through a canvas to JPEG, max 1600 px long edge, quality 0.8. A failed re-encode refuses the photo with a message; the raw file is never kept or sent. One photo; a new one replaces the old; the photo is dropped after the response. "Send" is disabled until the diameter is a number. Form answers become `knownFacts`; `scenarioId` is null. Reuse `RiskCheckForm` (editable), `useCheckRun`, `AnswerView`, `HardStopScreen`, `Notice`. Feature folders do not import each other; only `lib/api` calls the api. UI copy is Norwegian bokmål, no "klarert/trygt/godkjent".

**Never:** No api change, no eval, no README work (5.3). No photo bytes in storage, logs or URLs beyond an in-memory preview URL that is revoked. No raw-file fallback.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Send without diameter | diameter empty | "Send" disabled, hint shown | none |
| Add photo | JPEG/PNG file | thumbnail with "Fjern bildet <navn>" | none |
| Second photo | new file chosen | replaces the first | none |
| Re-encode fails | undecodable file | photo refused, message announced, slot stays empty | alert text |
| Send | form + plan + photo | request `images` has 1 item, `knownFacts` = form, `scenarioId` null | none |
| Answer | complete response | S9 with "Ny økt" / "Avslutt økta"; photo gone | none |
| Hard Stop | `hardStops` non-empty | S10, no AI text | none |
| Api error / abort | any failure | the one error state with "Prøv igjen" | existing error view |
| Live mode, no photo | form + plan only | request `images: []` | none |

</intent-contract>

## Code Map

- `web/features/field-helper/FieldHelper.tsx:153` -- `AfterGate` renders a placeholder Notice for live; replace with `LiveSession`.
- `web/features/field-helper/DemoSession.tsx` -- pattern to follow (heading focus, states idle/waiting/error/answer, S10).
- `web/features/field-helper/RiskCheckForm.tsx` -- has `editable`, `onChange`, `diameterMissing`; the photo slot and plan are scenario-bound, so add `photo`/`plan` slot overrides.
- `web/features/field-helper/useCheckRun.ts`, `checkRun.ts` -- reuse; `buildRequest` is demo-only, add `buildLiveRequest`.
- `web/lib/api/index.ts` -- `checkField`, `CheckRequest`; unchanged.
- `web/lib/content/{schemas,index}.ts`, `web/app/felthjelper/page.tsx` -- add `privacyNoticeSchema` + `loadPrivacyNotice`, pass to `FieldHelper`.
- `content/safety/privacy-notice.json` -- new (does not exist yet).
- `web/tests/feature-boundaries.test.ts`, `conventions.test.ts` -- must stay green (`lib/images` imports nothing from features).
- `web/e2e/risk-check.spec.ts` -- mocking pattern (`page.route`, localStorage unlock).

## Tasks & Acceptance

**Execution:**
- `content/safety/privacy-notice.json`, `web/lib/content/{schemas,index}.ts` -- notice text (photo goes to an external AI service for one answer, not stored by Felleklar, no people or licence plates) + loader -- UX-DR20
- `web/lib/images/{reencode,index}.ts` -- `fitWithin`, `reencodeImage(file)` -> `{ dataBase64, previewUrl }`, throws `ImageError` -- AR16
- `web/features/field-helper/PhotoSlot` (in `LivePhotoSlot.tsx`) -- one photo, labelled picker `accept="image/*"`, remove button naming the file, announced errors -- FR-11
- `web/features/field-helper/RiskCheckForm.tsx` -- accept `photo`/`plan` slot overrides, keep demo output identical
- `web/features/field-helper/LiveSession.tsx`, `FieldHelper.tsx`, `checkRun.ts`, `web/app/felthjelper/page.tsx` -- live flow, `buildLiveRequest`
- `web/tests/*.test.ts(x)` -- Vitest: `fitWithin`, request builder, live form (disabled Send, replace photo, remove label, error announced)
- `web/e2e/live-risk-check.spec.ts` + `web/e2e/fixtures/exif-rotated.jpg` -- Playwright: re-encode fixture (no APP1, upright, <=1600 px); mocked check route (Send disabled without diameter, second photo replaces first, request carries `knownFacts`)

**Acceptance Criteria:**
- Given live mode and a confirmed gate, when S8 shows, then it has the privacy notice, the editable form, the photo slot, a labelled plan field and "Send" disabled until the diameter is filled.
- Given a photo, when added, then the sent JPEG is re-encoded, upright, <= 1600 px, with no APP1 segment.
- Given a sent check, then S9 shows the answer with only "Ny økt" and "Avslutt økta", and the photo is gone.
- Given a keyboard or screen reader, then every control has a visible label, the remove button names its photo and errors are announced.
- Given `npm run lint`, `format:check`, `npm test`, `npx playwright test`, then all pass.

## Spec Change Log

## Review Triage Log

## Design Notes

A Hard Stop from the form is decided by the api before any model call, so the photo is never forwarded to the provider; the browser cannot know thresholds, so the request still carries the photo. Pointing the phone check at the owner is recorded in `deferred`.

## Verification

**Commands:**
- `npm run lint && npm run format:check && npm test` (in `web/`) -- expected: pass
- `npx playwright test` (in `web/`) -- expected: pass
- `uv --directory api run pytest` -- expected: pass (content files unchanged for api)
