# Story 4.3: Felthjelper-sjekken i demomodus

## 2026-12-15 kl. 03:58 — markob03

### Oppgave
Kjør `bmad-build-auto` for Story 4.3: hver demosjekk går gjennom samme sikkerhetsløype som en ekte sjekk (FR-12 til FR-16, AR6, AR14, AR15, AR17, AR21).

### Plan
- Spec: `sprint/spec-4-3-the-field-helper-check-in-demo-mode.md`.
- Skjemaer (`CheckRequest`, `CheckResponse`, `JpegImage`), `AdvisorPort` og `DemoAdapter`, ruta `POST /api/field-helper/check` med fast rekkefølge, `demo.json` for alle 15 scenarioer, replay-test, `TURN_LIMIT` fjernet, web-typer regenerert.
- Fra #25: farefelt der `true` vinner. `isOak` ble avgjort her (utsatt fra 4.2): AI-en sin `true` vinner over skjemaets `false`.

### Prompts og KI-styring
> Run the bmad-build-auto skill for Story 4.3: The Field Helper check in Demo Mode (sprint key 4-3-the-field-helper-check-in-demo-mode …)

- Implementeringsagenten lot et Hard Stop-svar ha `warnings: []`, i tråd med scenariotabellen. Beholdt og nevnt i spec.
- Fire `mustContain`-regexer (ts-07, 09, 11, 14) ble utvidet fordi Hard Stop-teksten fra 4.2 har annen ordlyd («Merk av området», «Slå av motorsagen», «fagperson»).
- Kodegjennomgangen (Blind Hunter og Edge Case Hunter) ga tre patch-funn, alle rettet: adaptersjekken lå før Hard Stop (ga 422 i stedet for stopp), `scenarioId` i `demo.json` ble ikke sjekket mot mappa, og kodelista i testen var hardkodet. Resten ble avvist med begrunnelse i spec.
- Commit-attribusjon: de to første commitene har Opus 5.5 slik workflowen sier. Senere commits nevner Claude Sonnet 5.5, den faktiske modellen.

### Resultat
- Commits: 43ae83a (spec), 4e7abb4 (implementasjon), 60da115 (rettinger og spec ferdig), pluss sprint-status og logg.
- `api/`: `uv run ruff check`, `ruff format --check`, `uv run pytest`: grønt, 493 tester. `web/`: `npm run lint`, `format:check`, `npm test`: grønt.
- Kommentarer på #25 og #13 (av implementeringsagenten) og på #72.

### Åpne punkter
- #74 (needs-owner): se over demosvarene i `demo.json`.
- #69 (needs-owner, fra før): testbildene er ikke samlet inn, så replay-testen sender ikke bilde ennå.
- #72: forhåndssjekk med tegnsetting midt i frasen og nulbredde-tegn er fortsatt åpne.
- Bildevalidering, størrelsesgrenser og live-adapter hører til Epic 5.
