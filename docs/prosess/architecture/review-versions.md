# Review — versions and reality check

- **Spine:** `ARCHITECTURE-SPINE.md` (Felleklar, 2026-12-13)
- **Lens:** Was each committed decision checked against the web, the registries or the current starter, or was it asserted from memory?
- **Reviewer date:** 2026-12-13
- **Not redone:** the author's own registry lookups (next 16.5.1, react 19.3.1, tailwindcss 4.3.5, zod 4.6.7, vitest 5.1.2, @playwright/test 1.66.0, openapi-typescript 7.13.0, fastapi 0.168.0, pydantic-ai-slim 2.81.0, pydantic 2.14.4, uvicorn 0.56.0, pytest 9.2.0, typescript latest 7.0.2).

## Verdict

The core technology choices hold up. pydantic-ai's OpenRouter model takes images and supports `zdr` and `data_collection`. OpenRouter documents both parameters. Next 16.5.1 still has external rewrites and `output: 'standalone'`. Every Python package supports 3.12.

But a direct scaffold-and-install with the stack as written **fails or misbehaves in three places**:

1. The `@types/node` that create-next-app writes conflicts with Vitest 5.1.2, and npm stops with ERESOLVE. I reproduced this.
2. Turbopack will not resolve `../content` from `web/`.
3. `uv run fastapi dev` and `uv run felleklar-eval` need packaging extras and settings that the spine leaves out.

There is also one **privacy gap**. On a self-serve account, `zdr: true` still allows "Safety Retention" endpoints that keep prompts, and those prompts include the user's photos. Some version labels are stale or wrong: pydantic-settings, uv, Node LTS phase and the Tailwind pin.

## Findings

### H1 — create-next-app's `@types/node ^20` conflicts with Vitest 5.1.2, so `npm install` fails [high]

**Evidence.**

- `npm pack create-next-app@16.5.1` puts this in the generated `package.json` (from `dist/index.js`): `typescript:"^5","@types/node":"^20","@types/react":"^19","@types/react-dom":"^19"`.
- `npm view vitest@5.1.2 peerDependencies` gives `'@types/node': '^22.0.0 || >=24.0.0'`. It is marked optional, but npm still checks an optional peer that is present.
- Reproduced with `{"@types/node":"^20","vitest":"5.1.2","typescript":"^5","openapi-typescript":"7.13.0"}` and `npm install --package-lock-only`:
  ```
  npm error Conflicting peer dependency: @types/node@26.6.12
  npm error   peerOptional @types/node@"^22.0.0 || >=24.0.0" from vitest@5.1.2
  ```
- With `@types/node ^24` the install resolves cleanly to vite 8.4.2 (installed automatically as a peer), @types/node 24.19.5 and typescript 5.9.3.

**Also on TypeScript.** "As pinned by create-next-app" means `^5`, which resolves to 5.9.3, not the 7.0.2 the author found as `latest`. That is the right outcome and should be stated explicitly:

- `openapi-typescript@7.13.0` peers `typescript: ^5.x`. Installing TS 7.0.2 with it gives `ERESOLVE ... peer typescript@"^5.x" from openapi-typescript@7.13.0`.
- TS 7's package exports only `./lib/version.cjs` and `./unstable/*`. The classic compiler API is gone, and tools that use the TS API depend on it.

**Fix to spine (Stack).**

- Replace the TypeScript row with `TypeScript | 5.9.x (^5, from create-next-app 16.5.1; not 7.x: openapi-typescript 7.13 peers ^5)`.
- Add a row `@types/node | ^24 (override create-next-app's ^20; Vitest 5.1.2 needs ^22 or >=24)`.

### H2 — Turbopack cannot import `content/` from `web/` as laid out [high]

**Evidence.** The Next docs for `turbopack.root` (lastUpdated 2026-12-04, https://nextjs.org/docs/app/api-reference/config/next-config-js/turbopack) say: "Files outside of the project root are not resolved." The root is detected from the nearest lockfile, which here is `web/package-lock.json`. Turbopack is the default bundler in create-next-app 16.5.1: the template skips `postcss.config.mjs` and uses `@tailwindcss/turbopack` when the bundler is Turbopack.

AD-3 and the structural seed put `content/` next to `web/` and say "`web` reads them at build time". `import bank from '../../content/quiz/question-bank.json'` will fail. Reading with `fs` at build time avoids the bundler, but `output: 'standalone'` tracing and the Docker build context must still include `content/`.

**Fix to spine.** Add a Structural Seed note or a sub-rule under AD-3. Pick one approach and state it:

- **(a) Bundle from the repo root:**
  - set `turbopack.root` and `outputFileTracingRoot` to `path.join(__dirname, '..')`;
  - the web Dockerfile's build context is the repo root;
  - the standalone server is then at `.next/standalone/web/server.js`.
- **(b) Copy at build time:** a `prebuild` and `predev` script copies `../content` into `web/.content/`, which is git-ignored, and code imports from there.

Either way, say that `docker-compose.yml` builds `web` with `context: .` so `content/` is visible.

### H3 — `zdr: true` alone does not stop retention on a self-serve OpenRouter account [high, privacy]

**Evidence.**

- From https://openrouter.ai/docs/features/zdr: a `zdr: true` request "will only be routed to ZDR endpoints, plus Safety Retention endpoints if your settings allow them".
- "Safety Retention" endpoints "may retain prompts and responses from any request, whether flagged or not".
- "If you haven't chosen, self-serve accounts allow Safety Retention." Strict ZDR-only is set in https://openrouter.ai/settings/privacy, separately for Google models and for all other models, or through Guardrails (`allow_safety_retention_google/other`).
- The same page says an upcoming change will "screen all inference requests, including ZDR traffic" for CSAM. Flagged content may be retained.

So with the spine as written, user photos can be kept by a provider. That contradicts PRD §5.2 and AD-1's intent.

**What is verified and correct.**

- `provider.zdr` (boolean) and `provider.data_collection: "allow" | "deny"` (default `"allow"`) are current request parameters (https://openrouter.ai/docs/features/provider-routing).
- pydantic-ai-slim 2.81.0 defines `OpenRouterProviderConfig` with `zdr: bool`, `data_collection: Literal['allow','deny']`, `require_parameters`, `only`, `order`, `allow_fallbacks` and `ignore`. They are passed as `OpenRouterModelSettings(openrouter_provider={...})` and copied into `extra_body['provider']`. Source: `pydantic_ai/models/openrouter.py` lines 314–333 and 829–830 in the wheel.
- Images: `BinaryContent(data=..., media_type='image/jpeg')` is supported. `OpenRouterModel` subclasses `OpenAIChatModel` and only overrides video, so images become an OpenAI `image_url` data URI. The docs page (https://pydantic.dev/docs/ai/models/openrouter/) says OpenRouter rejects images sent to text-only models, and pydantic-ai sets `supports_image_input` from a bundled snapshot of OpenRouter's model list.

**Fix to spine (AD-10).**

- State the concrete settings: `OpenRouterModelSettings(openrouter_provider={"zdr": True, "data_collection": "deny", "require_parameters": True})`. `require_parameters` stops routing to an endpoint that lacks tool calling or structured output, which the typed `facts` in AD-5 need.
- Add: "The OpenRouter account's privacy setting is **ZDR only** for both Google and other models. The README and `.env.example` document this as a precondition for live mode."
- Add: "The eval in AD-11 runs with the same provider settings, so the chosen model is one that actually has a ZDR endpoint." Otherwise a model can pass the eval and then return "no endpoints match your data policy" in live use.

### M1 — Next's rewrite proxy times out after 30 s, and the destination is fixed at build [medium]

**Evidence.**

- In `next@16.5.1`, `dist/server/lib/router-utils/proxy-request.js` has `proxyTimeout: proxyTimeout === null ? undefined : proxyTimeout || 30000` ("we limit proxy requests to 30s by default"). It can be changed with `experimental.proxyTimeout` (`config-shared.d.ts:606`).
- A vision call with up to 5 images and structured output can go past 30 s on a slow or reasoning model. The user would then get a socket hang-up instead of the api's `{error:{code,message}}`.
- Rewrites are compiled into `routes-manifest.json` at `next build`. So `destination: process.env.API_ORIGIN + '/api/:path*'` is fixed when the image is built, not when the container runs. This is commonly reported (https://github.com/vercel/next.js/issues/36551 and the related standalone env threads). I did not find an official doc stating it for 16.5, so treat it as likely and verify it during the scaffold story.
- External rewrites are confirmed in the current docs (https://nextjs.org/docs/app/api-reference/config/next-config-js/rewrites). `output: 'standalone'` still exists (`config-shared.d.ts:1830`).

**Fix to spine (Structural Seed or Config row).**

- "`next.config.ts` rewrites `/api/:path*` to `${API_ORIGIN}/api/:path*`. `API_ORIGIN` is a build arg: `http://api:8000` in compose, and `http://localhost:8000` by default for `npm run dev`."
- "`experimental.proxyTimeout` = 90 000 ms. `api` caps its OpenRouter call below that (for example 60 s) and returns a typed timeout error, which maps to S9."

### M2 — `uv run fastapi dev` and `uv run felleklar-eval` need extras and packaging that are not in the spine [medium]

**Evidence.**

- PyPI `fastapi 0.168.0` `requires_dist`: `fastapi-cli` comes only with the `standard`, `standard-no-fastapi-cloud-cli` or `all` extras. Bare `fastapi` has no `fastapi` command.
- The `standard` extra also pulls in `fastapi-cloud-cli` and the OpenTelemetry SDK and OTLP exporter. `standard-no-fastapi-cloud-cli` avoids the cloud CLI.
- uv docs (https://docs.astral.sh/uv/concepts/projects/config/): "Using the entry point tables requires a build system to be defined", and "If a build system is not defined, uv will not attempt to build or install the project itself". A plain `uv init` app has no build system, so a `[project.scripts] felleklar-eval = ...` entry will not be installed.

**Fix to spine (Stack and Structural Seed).**

- Change the row to `FastAPI | fastapi[standard-no-fastapi-cloud-cli] 0.168.0`. It includes uvicorn[standard] and pydantic-settings, so the Uvicorn row can say "via fastapi[standard]".
- Change "`api/` # uv project" to "uv project created with `uv init --package` (has `[build-system]`, so `felleklar-eval` is a console script)". Alternatively use `[tool.uv] package = true`.
- Docker CMD: `fastapi run app/main.py --port 8000` or `uvicorn app.main:app --host 0.0.0.0 --port 8000`.

### M3 — The pydantic-settings version is wrong [medium]

**Evidence.** `curl https://pypi.org/pypi/pydantic-settings/json` gives version **2.16.4** (requires_python >=3.11, requires `pydantic>=2.7.0`). The spine's shared row "Pydantic / pydantic-settings | 2.14.4" only fits pydantic. pydantic-ai-slim 2.81.0 requires `pydantic>=2.12`, which 2.14.4 meets.

**Fix to spine.** Split the row: `Pydantic | 2.14.4` and `pydantic-settings | 2.16.4`.

**Related.** `OpenRouterProvider` reads `OPENROUTER_API_KEY` from `os.environ` when it gets no `api_key`. pydantic-settings reading `.env` does **not** export to `os.environ`. AD-9 should say the adapter is built with `OpenRouterProvider(api_key=settings.openrouter_api_key)`, so mode selection and the key come from the same place.

### M4 — "Vitest for … image re-encode" cannot run in Vitest's default Node environment [medium]

**Evidence.** Canvas `toBlob`/`convertToBlob` and `createImageBitmap` do not exist in Node. jsdom does not encode canvases unless the native `canvas` package is installed. Vitest 5.1.2 lists `@vitest/browser-playwright` 5.1.2 as an optional peer, so browser mode is available. Source: `npm view vitest@5.1.2 peerDependencies`.

**Fix to spine (Tests row).** "Vitest (node) for the pure parts of `web/lib/images` (size maths, limits). The real canvas re-encode, including a check that the output has no EXIF/GPS segment, runs in Vitest browser mode (`@vitest/browser-playwright` 5.1.2) or in Playwright."

### L1 — Node 24 is now Maintenance LTS; Node 26 is Active LTS [low]

**Evidence.** https://endoflife.date/api/nodejs.json:

- v24: lts 2025-10-28, active support ended **2026-10-20**, EOL 2028-04-30, latest 24.24.0.
- v26: LTS "Lithium" since **2026-10-28**, EOL 2029-04-30, latest 26.15.0.

Next 16.5.1 needs `node >=20.9.0`. Vitest 5.1.2 needs `^22.12 || ^24 || >=26`. Both versions work.

**Fix.** Either write "Node.js | 24 (Maintenance LTS, EOL 2028-04)" or move to "26 (Active LTS)". If you move to 26, use `@types/node ^26` (see H1). Pin the Docker base image to match, for example `node:24-slim`.

### L2 — Python 3.12 gets security fixes only; 3.14 is the current bugfix line [low]

**Evidence.**

- https://endoflife.date/api/python.json: 3.12 has had security fixes only since 2025-04-02, EOL 2028-10-31, latest 3.12.16.
- 3.13 bugfix support ended 2026-10-01. 3.14 has bugfix support until 2027-10-01. 3.15.3 is current.
- PyPI classifiers for fastapi 0.168.0, pydantic-ai-slim 2.81.0, pydantic-settings 2.16.4 and fastapi-cli: `requires_python >=3.11`, with classifiers 3.11–3.15. So 3.12 is supported.

**Fix.** Keep 3.12 with a reason, or change to `Python | 3.14`. Either way, commit `api/.python-version`. Without it, uv may pick the newest interpreter it finds (3.15) on one machine and something else in Docker.

### L3 — uv version is stale [low]

**Evidence.** `curl https://pypi.org/pypi/uv/json` gives **0.13.15**. The spine says 0.12.

**Fix.** `uv | 0.13` (Docker: `COPY --from=ghcr.io/astral-sh/uv:0.13 /uv /bin/`).

### L4 — The Tailwind row differs from what create-next-app pins [low]

**Evidence.** create-next-app 16.5.1 pins `tailwindcss: "4.3.3"` and `@tailwindcss/turbopack: "4.3.3"` exactly. With Turbopack, the default, it uses no PostCSS config. npm latest for both is 4.3.5. `@theme` is verified: the scaffold's `app/globals.css` uses `@import "tailwindcss"; @theme inline { ... }`.

**Fix.** Either "Tailwind CSS | 4.3.5 (bump the scaffold's 4.3.3 pin, including `@tailwindcss/turbopack`)" or "as scaffolded (4.3.3)".

### L5 — The scaffold's default layout breaks "System fonts only" and needs network at build [low]

**Evidence.** The template `app/layout.tsx` imports `Geist, Geist_Mono` from `next/font/google`. That fetches from Google at build time and conflicts with the Styling convention.

**Fix.** Add to the Styling row: "Remove the `next/font/google` Geist setup from the create-next-app scaffold."

### L6 — The image re-encode claim is right but leaves out orientation and HEIC [low]

**Evidence.** Canvas re-encoding writes a fresh JPEG with no EXIF, XMP or IPTC. A WHATWG proposal to carry EXIF through `toBlob` was closed WONTFIX (https://lists.whatwg.org/pipermail/whatwg-whatwg.org/2013-June/082008.html). So "drops all metadata" holds.

Orientation is a separate matter. `createImageBitmap` has had EXIF-orientation bugs in Safari (https://bugs.webkit.org/show_bug.cgi?id=237895). Once EXIF is stripped, a photo that was not rotated before drawing stays sideways, and the model sees a rotated tree. HEIC decoding outside Safari was not confirmed.

**Fix (AD-8).**

- "Decode with `createImageBitmap(file, { imageOrientation: 'from-image' })`, falling back to an `<img>` element, which applies EXIF orientation by default, before drawing."
- "If the browser cannot decode a file, for example HEIC on non-Safari browsers, show an error. Never send the raw file."
- Add a Playwright fixture with a rotated, GPS-tagged JPEG.

### L7 — Libraries the spine needs but does not list [low]

The following are implied by the ADs but have no checked version:

- a Markdown + frontmatter parser for `content/course/*.md` (AD-3), for example `gray-matter` plus a Markdown renderer;
- `vite`, an auto-installed peer of Vitest that resolved to 8.4.2;
- `@vitest/browser-playwright` if M4's fix is chosen.

**Fix.** Add the chosen packages to the Stack table, or move them to the first web story as "pick and pin".

### L8 — The meaning of the 8 MB image limit is unclear [low]

**Evidence.** AD-8 says "payloads over 8 MB in total". If images travel as base64 in JSON, which AD-7's `images[]` suggests, 8 MB of JPEG becomes about 10.7 MB on the wire. Next's `proxyClientMaxBodySize` (default 10 MB, `config-shared.d.ts:1477`) applies only when a `proxy.ts` is configured, so plain rewrites are not capped. Uvicorn and FastAPI set no body limit by default.

**Fix.** "8 MB of decoded image bytes in total; the request body is capped at 12 MB by an explicit check in `api`." In practice, 5 images at 1600 px and q0.8 come to about 2 MB.

## Verified and fine (no change needed)

- pydantic-ai `OpenRouterModel`, `OpenRouterProvider` and `OpenRouterModelSettings` exist in 2.81.0. The `openrouter` extra pulls in `openai>=3.50,<4`.
- `BinaryContent` image input works through `OpenAIChatModel` (data-URI `image_url`).
- OpenRouter `provider.zdr` and `provider.data_collection` are current parameters. See H3 for the account-level caveat.
- Next 16.5.1 has external rewrites and `output: 'standalone'`. Next 16 is the current major (endoflife.date: Next 16 EOL 2027-10-22). No 17.x is published; canary is 16.6.
- Tailwind v4 `@theme` is confirmed by the live scaffold template.
- `pydantic.alias_generators.to_camel` exists in Pydantic 2.x.

## Commands and sources used

- `npm pack create-next-app@16.5.1` (dist/index.js and templates/app-tw/ts/*), `npm pack next@16.5.1` (config-shared, proxy-request.js)
- `npm view vitest@5.1.2 peerDependencies peerDependenciesMeta engines`, `npm view typescript dist-tags`, `npm view typescript@7.0.2 exports`, `npm view openapi-typescript@7.13.0 peerDependencies`, `npm view @tailwindcss/turbopack version`
- `npm install --package-lock-only` reproductions (H1)
- `curl https://pypi.org/pypi/{fastapi,fastapi-cli,pydantic-settings,pydantic-ai-slim,uv}/json`; pydantic-ai-slim 2.81.0 wheel `pydantic_ai/models/openrouter.py`
- https://endoflife.date/api/{nodejs,python,nextjs}.json, https://nodejs.org/dist/index.json
- https://pydantic.dev/docs/ai/models/openrouter/
- https://openrouter.ai/docs/features/provider-routing, https://openrouter.ai/docs/features/zdr
- https://nextjs.org/docs/app/api-reference/config/next-config-js/rewrites, https://nextjs.org/docs/app/api-reference/config/next-config-js/turbopack
- https://docs.astral.sh/uv/concepts/projects/config/
