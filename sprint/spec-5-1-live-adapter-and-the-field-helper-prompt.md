---
title: 'Story 5.1: Live adapter and the Field Helper prompt'
type: 'feature'
created: '2026-12-15'
status: 'done'
baseline_revision: 'a4689943d2597a82e53ffe37473060c3a3ab897f'
review_loop_iteration: 0
followup_review_recommended: false
context: ['{project-root}/docs/architecture/ARCHITECTURE-SPINE.md', '{project-root}/docs/prd.md']
warnings: []
deferred:
  - summary: >-
      The owner runs one live check with a real key and a test photo, and notes model and outcome in the PR.
    evidence: |-
      Owner-only acceptance: needs a real OpenRouter key. The key is never committed.
---

<intent-contract>

## Intent

**Problem:** Live mode answers every check with `UPSTREAM_ERROR` (placeholder `LiveAdapter`). There is no AI model factory, no Field Helper prompt and no photo validation.

**Approach:** Add `api/app/ai` (one OpenRouter model factory via pydantic-ai), `advisor/openrouter.py` (`OpenRouterAdapter` behind `AdvisorPort`), the prompt `field-helper.v1.md`, and server-side JPEG validation. FR-11 (server), FR-12, FR-15, FR-17, AR6, AR11, AR14, AR16, AR18, AR19, AR23, AR27, NFR1, NFR4, NFR6.

## Boundaries & Constraints

**Always:** Factory sets `zdr: true`, `data_collection: "deny"`, `require_parameters: true` on every request; timeout and `max_tokens` are per call (adapter: 1200 and 40 s). Adapter returns `AdvisorResponse` (facts are observations, never codes). The route stays as is: rules, merge, guard run outside the adapter. Image bytes live in memory for one call, never written or logged. Prompt is Norwegian bokmål, `PROMPT_VERSION = 1`, no threshold number. Tests use pydantic-ai `FunctionModel`/`TestModel`, never the live API.

**Never:** No web code (S8 photo slot is 5.2). No evals (5.3). No thresholds, codes or approval wording in the prompt. No logging of text, image or key. Never read `.env`.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Happy path | form facts, plan, 1 JPEG | structured answer through pipeline | none |
| Timeout | model call exceeds 40 s | 502 `UPSTREAM_TIMEOUT` | envelope |
| Other upstream failure | model raises | 502 `UPSTREAM_ERROR` | envelope |
| Guard hit | reply has forbidden phrase | 502 `UNSAFE_REPLY` | envelope |
| Form Hard Stop | `powerLineInFallZone: true` | stop; adapter never called | none |
| Not JPEG | bytes without `FFD8FF` | 415 `UNSUPPORTED_MEDIA_TYPE` | envelope |
| Exif/XMP | APP1 `Exif\0\0` or XMP | 400 `IMAGE_HAS_METADATA` | envelope |
| Two images | 2 items | 400 `TOO_MANY_IMAGES` | envelope |
| Over 8 MB decoded | big JPEG | 413 `PAYLOAD_TOO_LARGE` | envelope |
| Bad base64 | not base64 | 422 `VALIDATION_FAILED` | envelope |
| No model set | live, empty `OPENROUTER_MODEL` | 502 `UPSTREAM_ERROR` | envelope |

</intent-contract>

## Code Map

- `api/app/advisor/live.py` -- placeholder `LiveAdapter`; delete, replaced by `openrouter.py`.
- `api/app/advisor/port.py` -- `AdvisorPort`, `AdvisorResponse` (output type); reuse.
- `api/app/routes/field_helper.py` -- `get_advisor` returns the live adapter; route order unchanged; add 400/413/415 to documented responses.
- `api/app/core/errors.py` -- `ErrorCode` already holds all needed codes.
- `api/app/core/settings.py` -- `openrouter_api_key`, `openrouter_model`; the factory reads them via settings.
- `api/app/advisor/prompts/__init__.py` -- `PROMPT_VERSION`; add loader for the prompt text.
- `api/tests/test_safety_rules.py:124` -- threshold scan over `prompts/`; must stay green.
- `api/tests/test_field_helper_route.py` -- `FakeAdvisor` pattern and `get_advisor` override.
- `api/pyproject.toml` -- `pydantic-ai-slim[openrouter]` added (2.81.0); `OpenRouterModel`, `OpenRouterProvider`, `OpenRouterModelSettings.openrouter_provider`.

## Tasks & Acceptance

**Execution:**
- `api/app/ai/__init__.py`, `api/app/ai/openrouter.py` -- `build_model(...)` and `request_settings(timeout, max_tokens)` with the three provider flags -- single factory (AR23)
- `api/app/core/images.py` -- `validate_image(base64) -> bytes`: decode, size, JPEG magic, APP1 Exif/XMP scan -- AR16, NFR4
- `api/app/advisor/prompts/field-helper.v1.md` + loader -- the Norwegian prompt -- AR19
- `api/app/advisor/openrouter.py` -- `OpenRouterAdapter` (`check_request` validates image and model; `advise` runs a pydantic-ai Agent, maps timeouts/errors) -- AR14
- `api/app/advisor/live.py` -- delete; `routes/field_helper.py` -- wire adapter
- `api/tests/test_images.py`, `api/tests/test_ai_factory.py`, `api/tests/test_openrouter_adapter.py` -- all edge cases above via FunctionModel and the route

**Acceptance Criteria:**
- Given the factory, when settings are built, then `zdr`, `data_collection: deny`, `require_parameters` are set and timeout/`max_tokens` come from the call.
- Given a check with an image, when it is not JPEG, has Exif/XMP, is a second image or exceeds 8 MB, then the matching error code is returned.
- Given a Hard Stop from the form, when the route runs, then the adapter is not called.
- Given a guard hit in a model reply, then `UNSAFE_REPLY`.
- Given `uv run pytest`, `ruff check`, `ruff format --check`, then all pass and the prompt has no threshold number.

## Spec Change Log

## Review Triage Log

### 2026-12-15 — Review pass
- verdicts: 21 findings (20 from the layers, 1 own check) — high 0, medium 4, low 10, false 7, maybe-false 0
- findings:
  - `[medium]` `[patch]` Model build, prompt load or Agent() outside try gives 500 — moved inside try, maps to `UPSTREAM_ERROR` (test added)
  - `[medium]` `[patch]` Plan text could close `<plan>` early (prompt injection) — tags stripped case-insensitively (test added)
  - `[low]` `[patch]` `_is_timeout` could recurse on a longer exception cycle — `seen` set
  - `[low]` `[patch]` `model_dump()` not JSON mode — `mode="json"`
  - `[medium]` `[patch]` Image decoded and scanned up to three times — `advise` now decodes once
  - `[low]` `[patch]` 422 missing from route responses — added, types regenerated
  - `[low]` `[patch]` `pydantic-ai-slim` not pinned with `==` like the rest — pinned 2.81.0
  - `[medium]` `[patch]` Settings cache leaked from the no-model test — finalizer clears it
  - `[low]` `[patch]` Upstream failures logged nowhere — type and status code logged, never text
  - `[low]` `[patch]` (own check) prompt named `kantvegetasjon`, not in `docs/kilder.md` — removed
  - `[low]` `[reject]` Metadata in APP13/COM/after SOS, resync on junk, trailing data — spec scopes to APP1 Exif/XMP; web re-encodes through canvas (5.2); fix adds a parser
  - `[low]` `[reject]` Whitespace or data-URL base64 — the contract says raw base64
  - `[low]` `[reject]` Retry shares the 40 s budget — by design, ends as `UPSTREAM_TIMEOUT`
  - `[false]` `[reject]` Hardcoded `image/jpeg` — magic bytes checked first in `validate_image`
  - `[false]` `[reject]` Empty API key — live mode only exists with a non-empty key
  - `[false]` `[reject]` Prompt lacks facts field names, no PROMPT_VERSION in response — output schema carries names; `/api/status` shows the version
  - `[false]` `[reject]` Spec status and empty logs, baseline mismatch — workflow state, not code
  - `[false]` `[reject]` Deleted `LiveAdapter` still used — grep finds no remaining use
  - `[false]` `[reject]` No tests for injection, logging, `build_model` path, missing key, README env vars — covered or not in scope; env vars are in Epic 1 docs
  - `[false]` `[reject]` Hard Stop from AI facts still costs a model call — matches the spec and AD-5
  - `[low]` `[reject]` Validation split between route and `core/images` — by design (route counts, module checks one)

## Design Notes

The model is injectable (`OpenRouterAdapter(model=...)`) so tests pass a `FunctionModel`. Timeouts: `asyncio.timeout(40)` around the run plus the model-settings `timeout`; both map to `UPSTREAM_TIMEOUT`.

## Verification

**Commands:**
- `uv --directory api run ruff check && uv --directory api run ruff format --check` -- expected: clean
- `uv --directory api run pytest` -- expected: all pass

## Auto Run Result

Status: done

**Summary:** Live mode now has one OpenRouter model factory, `OpenRouterAdapter` behind `AdvisorPort`, the Norwegian prompt `field-helper.v1.md` and server-side JPEG validation.

**Files changed:** `api/app/ai/openrouter.py` (factory), `api/app/advisor/openrouter.py` (adapter), `api/app/advisor/prompts/{__init__.py,field-helper.v1.md}`, `api/app/core/images.py`, `api/app/routes/field_helper.py`, `api/pyproject.toml` and `uv.lock`, `web/lib/api/*` (regenerated), tests `test_ai_factory.py`, `test_images.py`, `test_openrouter_adapter.py`. `advisor/live.py` deleted.

**Review:** Blind Hunter and Edge Case Hunter ran. 10 patches applied (4 medium, 6 low), 11 rejected with reasons in the log, nothing deferred by review. Errors found in the AI-generated code: build errors outside the try (500 instead of 502), unescaped `</plan>`, triple image decode, unpinned dependency, leaking settings cache, and a legal term in the prompt with no source.

**Follow-up review recommended:** false. Patches by verdict: medium 4, low 6, high 0.

**Verification:** `ruff check`, `ruff format --check`, `pytest` (536 passed); web `lint`, `format:check`, `test` (339 passed).

**Residual risks:** Prompt quality is checked only structurally; Story 5.3 evals test it. The live check with a real key is owner-only (#83).
