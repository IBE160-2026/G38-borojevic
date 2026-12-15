# Story 4.5: risikoskjemaet og svaret i Demo Mode

## 2026-12-15 kl. 05:17 — markob03

### Oppgave
Kjøre `bmad-build-auto` for Story 4.5 uten tilsyn: etter Safety Gate skal Demo Mode vise scenariovelgeren (S12), risikoskjemaet ferdig utfylt og skrivebeskyttet (S8) og det ene svaret (S9) fra `POST /api/field-helper/check`, slik at sensor kan se Felthjelperen uten KI-nøkkel.

### Plan
- Spec: `sprint/spec-4-5-the-risk-check-form-and-the-answer-in-demo-mode.md` (FR-11 skjema, FR-12, FR-15, FR-16, AR15, AR17, AR23, AR25, UX-DR19, 22, 23, 26, 27, DR3).
- Innhold: `content/safety/risk-check-form.json` med spørsmål, valg og hjelpetekst; zod-skjema og lastere i `web`, pytest-validator mot `ScenarioFacts`.
- Web: `checkField` i `lib/api`, `useRunModeResult`, scenario-etikett i headeren, `ScenarioChooser`, `RiskCheckForm` (med `editable`-flagg for Story 5.2), `AnswerView`, `useCheckRun` (30 s varsel, 55 s avbrudd).
- Advarsler og Hard Stops vises som enkel foreløpig liste fra innholdsfilene; ferdig design kommer i Story 4.6.
- Kodegjennomgang med Blind Hunter og Edge Case Hunter.

### Prompts og KI-styring
> Run the bmad-build-auto skill for Story 4.5: The risk-check form and the answer in Demo Mode (sprint key 4-5-the-risk-check-form-and-the-answer-in-demo-mode in sprint/sprint-status.yaml, story text in docs/epics.md).

- Spec-valg under planlegging: «Send» er aktiv i skrivebeskyttet demo selv uten diameter, fordi scenario 9 og 14 må nå sin stopp; kravet om diameter gjelder bare i redigerbar modus.
- Gjennomgangen rettet KI-koden: et ufullstendig svar fra api ble kastet til `CheckResponse` og kunne krasje svarvisningen (nå feiltilstand via `isCheckResponse`); en kode uten tekst ble vist som kode uten henvisning, og `texts["constructor"]` var sann (nå `Object.hasOwn` og en generell henvisning); feilvisningen manglet «Avslutt økta»; saga-stripa manglet mens modus lastet.
- Underagenten satte `OPENROUTER_API_KEY=` tom for api-serveren i `web/playwright.config.ts`, fordi `.env` på denne maskinen har en nøkkel som ga live-modus i e2e. Beholdt.

### Resultat
- Commits på `story/4.5-risk-check-form-demo`: start, spec, implementasjon, rettinger etter gjennomgang.
- Nye og endrede filer: `content/safety/risk-check-form.json`, `api/tests/test_risk_check_form.py`, `web/lib/content/*`, `web/lib/api/{index,mode}.ts`, `web/components/layout/{demo-scenario.ts,DemoBadge.tsx}`, `web/features/field-helper/*`, `web/app/felthjelper/page.tsx`, `web/tests/risk-check.test.tsx`, `web/e2e/risk-check.spec.ts`, `web/playwright.config.ts`.
- Kontroller: `web/` lint, format:check, `tsc --noEmit`, `npm test` (326 bestått), hele Playwright-suiten (147 bestått). `api/` ruff check, ruff format --check, pytest (507 bestått).
- Gjennomgang: 36 funn, 4 rettet (2 middels, 2 lave), resten avvist med begrunnelse i spec-ens triage-logg.
- Ikke sjekket på en ekte telefon. Live-modus viser en kort merknad til Story 5.2.

### Åpne punkter
- Scenariobildene mangler (`images: []` i alle scenarioer), så bilderuta viser en tekstmerknad og bildestien er ikke testet. Eies av `needs-owner`-issue #69 (finnes fra før, ingen nye issues i denne kjøringen).
- «Prøv igjen» ved feilet `/api/status` laster siden på nytt, så porten må holdes inne igjen. Akseptert i spec-en.
