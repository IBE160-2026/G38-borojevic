# Test av README på en ren maskin

Story 6.3 krever at eieren følger README ordrett på en maskin eller brukerkonto som aldri har sett prosjektet, uten KI-nøkkel, for begge kjøreveier. Dette kan ikke gjøres av en agent. Sjekklista under er det eieren fyller ut. Rett hvert steg som ikke virket i README før levering, og skriv hva som ble rettet i bunnen.

## Status

| Hva | Status |
|---|---|
| Uten Docker, fersk `git clone` på agentens maskin (macOS 12, ikke ren): `npm ci` i `web/`, `uv run fastapi dev` i `api/`, `npm run dev` i `web/`. `/api/health` ga `{"status":"ok"}` gjennom `web` og direkte fra `api`, og `/felthjelper` ga 200 (2026-12-15) | Gjort, men er ikke en ren maskin |
| Alle testkommandoer i README kjørt på agentens maskin: `npm run lint`, `format:check`, `npm test`, `npm run test:e2e` (160 bestått, 7 hoppet over), `uv run ruff check`, `ruff format --check`, `uv run pytest` (565 bestått, 1 xfail) (2026-12-15) | Gjort, men er ikke en ren maskin |
| Fersk `git clone` med tom hjemmemappe (`HOME` satt til en ny, tom mappe: ingen npm-, uv- eller Playwright-cache og ingen innstillinger), på agentens maskin (macOS 12, Node 24.20.0, npm 11.19.0, uv 0.13.15), uten `.env` (2026-12-15). `uv run ruff check`, `ruff format --check`, `uv run pytest` (577 bestått, 1 xfail), `npm install`, `npm run lint`, `format:check` og `npm run build` gikk grønt. **Funn:** `npm test` feilet i 4 av 16 testfiler når den ble kjørt før `npm run dev` eller `npm run build`, fordi testene leser `web/.content/`, som bare `copy-content` lager. Rettet med et `pretest`-skript i `web/package.json`. Etter rettingen: 368 bestått i den ferske klonen | Gjort, men er ikke en ren maskin |
| Eieren åpnet appen i Safari 15.6 på macOS 12 (2026-12-15). Siden og stilen lastet, men JavaScript kjørte ikke: radene i «Innhold» var ikke lenker, og DEMO-merket og hengelåsene manglet. Next.js 16 støtter Safari fra 16.4. **Rettet:** README sier nå hvilke nettlesere som trengs, og appen viser et varsel etter 4 sekunder når siden ikke kommer i gang (`OldBrowserNotice`, e2e-test med JavaScript av). I Chrome på samme maskin virker alt | Funnet og rettet |
| Ny fersk `git clone` av `main` (231a4a3) med tom hjemmemappe, på agentens maskin (macOS 12, Node 24.20.0, npm 11.19.0, uv 0.13.15, Python 3.12.16 i `.venv`), uten `.env` (2026-12-15). Fulgte «Uten Docker (to terminaler)» ordrett, bortsett fra portene: 3000, 3001 og 8000 var i bruk av eieren, så `api` kjørte med `uv run fastapi dev --port 8400` og `web` med `API_INTERNAL_URL=http://localhost:8400 npm run dev -- -p 3400`. `npm install` (486 pakker, 0 sårbarheter) gikk grønt. Startsiden ga 200, toppen viste **DEMO · uten KI-nøkkel** i Chrome, `curl http://localhost:3400/api/health` ga `{"status":"ok"}`, og `/kurs`, `/quiz`, `/felthjelper` og `/kilder` ga 200. Testene: `npm run lint` og `format:check` grønne, `npm test` 372 bestått (17 filer), `PLAYWRIGHT_BASE_URL=http://localhost:3400 npx playwright test` 178 bestått og 7 hoppet over (skjermbildene), `uv run ruff check` og `ruff format --check` grønne, `uv run pytest` 618 bestått og 1 xfail. Klonen var uendret etterpå (`git status` tom). **Funn:** `npx playwright install chromium` stopper på macOS 12 med `Playwright does not support chromium on mac12` (exit 1), mens README sa at den måtte kjøres først. **Rettet:** README sier nå at kommandoen feiler på macOS 12 og skal hoppes over der, og forklarer `PLAYWRIGHT_BASE_URL` for når appen kjører på andre porter | Gjort, men er ikke en ren maskin |
| Ren maskin, uten Docker | Ikke gjort (eier) |
| Ren maskin, med Docker (`docker compose up --build`) | Ikke gjort (eier, #29) |

## Før du starter

- En maskin eller brukerkonto uten `node_modules`, `.venv`, `.env` eller tidligere kjøringer av prosjektet.
- Bare det README sier under «Forutsetninger»: med Docker er det Docker med Compose, uten Docker er det Node.js 24, Python 3.12 og uv 0.13.
- Ingen KI-nøkkel. Ikke lag `.env`.

## Med Docker

1. `git clone https://github.com/IBE160-2026/G38-borojevic.git` og `cd G38-borojevic`
2. `docker compose up --build`
3. Åpne http://localhost:3000. Toppen sier **DEMO · uten KI-nøkkel**.
4. `curl http://localhost:3000/api/health` gir `{"status":"ok"}`.
5. Gå gjennom demo-flyten (README, «Felthjelperen i Demo-modus») til scenario 4 gir **Hard stopp**.
6. `bash scripts/docker/royktest.sh` går grønt.

## Uten Docker

1. Ny klone som over (ikke i samme mappe som Docker-testen).
2. Terminal 1: `cd api` og `uv run fastapi dev`.
3. Terminal 2: `cd web`, `npm install` og `npm run dev`.
4. Åpne http://localhost:3000. Toppen sier **DEMO · uten KI-nøkkel**. `curl http://localhost:3000/api/health` gir `{"status":"ok"}`.
5. Gå gjennom demo-flyten til scenario 4 gir **Hard stopp**.
6. Testene (README, «Lint, format og tester»), hver for seg, og hver skal gå grønt:
   - `web/`: `npm run lint`, `npm run format:check`, `npm test`, `npx playwright install chromium` (feiler på macOS 12, hopp over den der; da brukes Google Chrome) og så `npm run test:e2e`
   - `api/`: `uv run ruff check`, `uv run ruff format --check`, `uv run pytest`

## Resultat (fylles ut av eieren)

| Dato | Maskin, OS og versjoner (Node, Python, uv, Docker) | Vei | Alt gikk som skrevet? | Rettet i README |
|---|---|---|---|---|
| | | Med Docker | | |
| | | Uten Docker | | |
