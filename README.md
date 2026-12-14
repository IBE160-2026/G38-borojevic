# Felleklar (G38)

Gruppeprosjekt i **IBE160 Programmering med KI** ved Høgskolen i Molde, høsten 2026 (15 studiepoeng).

Felleklar er en nettapp for privatpersoner som skal felle et tre i hagen med motorsag. Appen har tre deler:

1. **Kurs:** korte steg som tas i rekkefølge, blant annet om verneutstyr, motorsagen, drivstoff, fallretning og fallsone, fellekuttet og når man skal stoppe og be om hjelp. Hvert steg har kilde.
2. **Quiz:** 20 spørsmål. 19 riktige låser opp felthjelperen.
3. **Felthjelper:** brukeren sender bilder av treet og beskriver planen. En KI stiller spørsmål, peker på risiko og gjentar planen. Faste regler i koden gir varsler og stopp (for eksempel strømledning, hengetre og store trær). Felthjelperen godkjenner aldri en felling.

Uten KI-nøkkel kjører felthjelperen i **Demo-modus** med ferdige testscenarioer, så hele appen kan prøves uten konto eller nøkkel.

## Status

Planleggingen er ferdig: brief, domeneresearch, PRD, UX, arkitektur og [epics og stories](docs/epics.md) (6 epics, 33 stories). Koden bygges nå, én story om gangen.

Epic 1 er ferdig. Appen har:

- **Startsiden (`/`):** hva Felleklar er, hvordan det virker (kurs, quiz, felthjelper), ærlig om grensene, og at fremgangen bare lagres i denne nettleseren (Story 1.5).
- **Kilder og om innholdet (`/kilder`):** kildelisten fra `content/` og teksten «Om innholdet» (Story 1.4).
- **App-skallet:** header, footer, toppmeny på PC og DEMO-merket når det ikke finnes KI-nøkkel (Story 1.3).
- **`api`:** `/api/health` og `/api/status` (modus `demo` eller `live`) (Story 1.1 og 1.2).

Kurset, quizen og felthjelperen kommer i Epic 2–4.

![Startsiden på PC i Demo-modus](docs/skjermbilder/startside-pc.png)

Mobilversjonen: [docs/skjermbilder/startside-mobil.png](docs/skjermbilder/startside-mobil.png).

## Kjøre appen

Appen har to deler (se [arkitekturen](docs/architecture/ARCHITECTURE-SPINE.md#structural-seed)): `web` på port 3000 og `api` på port 8000. Nettleseren snakker bare med `web`. `web` sender alle kall til `/api/*` videre til `api`.

### Forutsetninger

- Med Docker: Docker med Compose. Ingenting annet.
- Uten Docker: Node.js 24, Python 3.12 og [uv](https://docs.astral.sh/uv/) 0.13. `uv` henter Python 3.12 selv hvis den mangler.
- KI-nøkkel er valgfri. Kopier `.env.example` til `.env` hvis du vil sette en. Uten `.env` starter appen likevel.

### Med Docker (én kommando)

```bash
docker compose up --build
```

Åpne http://localhost:3000. Helsesjekken svarer på http://localhost:3000/api/health med `{"status":"ok"}`.

Begge bildene bygges fra rotmappa (`context: .`). `web` bygges som en Next standalone-build og får `API_INTERNAL_URL=http://api:8000` som build-argument.

> Docker-veien er skrevet, men ikke kjørt ennå: utviklingsmaskina har macOS 12 uten Docker. Den skal verifiseres på en maskin med Docker (#29). Veien uten Docker under er testet.

### Uten Docker (to terminaler)

```bash
# Terminal 1
cd api
uv run fastapi dev

# Terminal 2
cd web
npm install
npm run dev
```

Åpne http://localhost:3000. `curl http://localhost:3000/api/health` gir `{"status":"ok"}`. `web` bruker standardverdien `API_INTERNAL_URL=http://localhost:8000`.

### Lint, format og tester

Kjør alt dette før hver push. Alle kommandoene er kjørt og går grønt.

| Hvor | Kommando | Hva |
|---|---|---|
| `web/` | `npm run lint` | ESLint (`eslint-config-next`) |
| `web/` | `npm run format:check` | Prettier, sjekk (`npm run format` retter) |
| `web/` | `npm test` | Vitest: designtokens, UI-komponenter, konvensjoner og innholdet i `content/` (zod) |
| `web/` | `npm run test:e2e` | Playwright: startsiden (innhold, Demo/live, `api` nede, mobil og PC, ordbruk, tastatur, 200 % tekst), app-skallet, `/kilder` og `/api/health` gjennom `web` |
| `web/` | `npm run screenshot` | Lager skjermbildene av startsiden i `docs/skjermbilder/` på nytt (Playwright, Demo-modus; macOS og Linux). Hoppes over i en vanlig testkjøring |
| `web/` | `npm run build` | Bygger appen. Stopper med `Innholdsfeil i content/<fil>, felt "<felt>"` hvis innholdet er ugyldig |
| `api/` | `uv run ruff check` | Lint |
| `api/` | `uv run ruff format --check` | Format, sjekk (`uv run ruff format` retter) |
| `api/` | `uv run pytest` | Tester: `/api/health`, `/api/status`, feilsvar, og innholdet i `content/` sjekket mot `docs/kilder.md` |

`npm run test:e2e` starter `api` og `web` selv hvis de ikke allerede kjører. Første gang må nettleseren lastes ned med `npx playwright install chromium`. Playwright har ingen nettlesere for macOS 12. Der bruker oppsettet Google Chrome som er installert på maskina (sett `PLAYWRIGHT_CHANNEL` for å velge en annen).

### Innhold (`content/`)

Fagstoffet ligger i `content/` i rotmappa, ikke i koden. Koden viser til innholdet med id. Foreløpig finnes `sources.json` (kildelisten, én oppføring per kode i [docs/kilder.md](docs/kilder.md)) og `about.md` (teksten «Om innholdet» på `/kilder`).

- `npm run dev` og `npm run build` kopierer først `content/` til `web/.content/` og bildene til `web/public/content/` (`npm run copy-content`). Begge kopiene er gitignorert.
- Dev-serveren følger ikke med på `content/`. **Start `npm run dev` på nytt etter en endring i `content/`.** Med Docker Compose bygges `web` på nytt med `docker compose up --build`.
- `web/lib/content/` leser kopien med zod og sjekker bare formen. Er en fil ugyldig, stopper bygget med en melding som sier hvilken fil og hvilket felt.
- `uv run pytest` i `api/` sjekker innholdet mot kildene: hver oppføring i `sources.json` mot raden for koden i `docs/kilder.md` (lenke, tittel, utgiver, dato, gruppe og rekkefølge), og ordbruken i `about.md`.

### Miljøvariabler

Alle står i [`.env.example`](.env.example) med en kommentar. Bare `api` leser `.env`. `web` har to variabler: `API_INTERNAL_URL` og `NEXT_PUBLIC_APP_ENV`.

### Rewrite-målet låses når `web` bygges

`web` sender `/api/*` videre til `API_INTERNAL_URL`. Verdien leses i `next.config.ts` når `web` bygges, ikke når den kjører. Derfor får `web` den som build-argument i Compose. Slik ble det sjekket (13.12.2026, uten Docker):

1. `API_INTERNAL_URL=http://localhost:8001 npm run build` i `web/`. `.next/routes-manifest.json` viser målet `http://localhost:8001/api/:path*`.
2. `api` startet på port 8000. `.next/standalone/server.js` startet på port 3100 med `API_INTERNAL_URL=http://localhost:8000` satt ved oppstart.
3. `http://localhost:8000/api/health` svarte 200. `http://localhost:3100/api/health` svarte 500: serveren prøvde fortsatt port 8001 og brydde seg ikke om verdien ved oppstart.
4. Kontroll: ny build uten variabelen (standard `http://localhost:8000`). Da svarte `http://localhost:3100/api/health` 200 `{"status":"ok"}`.

Vil du bytte mål, må du bygge `web` på nytt.

## Mappestruktur

Slik ser repoet ut etter Epic 1. Mappene vokser med hver epic.

```text
.
├── api/                    FastAPI (Python 3.12, uv)
│   ├── app/
│   │   ├── main.py         appen og rutene /api/health og /api/status
│   │   ├── schemas.py      Pydantic-modellene (camelCase på wire)
│   │   ├── core/           innstillinger, feilsvar, logging, innhold
│   │   └── advisor/prompts/ PROMPT_VERSION
│   └── tests/              pytest, også innholdssjekken mot docs/kilder.md
├── web/                    Next.js (App Router, TypeScript, Tailwind)
│   ├── app/                sidene: / (startsiden), /kilder, ikke-funnet-siden
│   ├── components/
│   │   ├── ui/             Button, Notice, IconBadge, LiveRegion
│   │   └── layout/         AppShell, Header, TopNav, Footer, DemoBadge
│   ├── lib/
│   │   ├── api/            det eneste stedet som kaller api (schema.d.ts er generert)
│   │   └── content/        leser content/ med zod
│   ├── scripts/            copy-content og gen-api
│   ├── tests/              Vitest
│   └── e2e/                Playwright
├── content/                fagstoffet: sources.json og about.md
├── docs/                   planlegging, UX, arkitektur, kilder og skjermbilder
├── sprint/                 sprintstatus og story-spesifikasjoner
├── scripts/autonom/        kjor-story.sh: kjører en story uten tilsyn
├── .logs/                  sesjonslogger, én mappe per bruker
├── docker-compose.yml
└── .env.example
```

## Dokumentasjon

| Hva | Hvor |
|---|---|
| Product brief | [docs/brief.md](docs/brief.md), [tillegg](docs/brief-addendum.md) |
| Domeneresearch og kilder | [docs/research/](docs/research/), [docs/kilder.md](docs/kilder.md) |
| PRD (krav FR-1 til FR-18) | [docs/prd.md](docs/prd.md), [tillegg](docs/prd-addendum.md) |
| UX | [docs/ux/DESIGN.md](docs/ux/DESIGN.md), [docs/ux/EXPERIENCE.md](docs/ux/EXPERIENCE.md), [konsepter](docs/ux-konsepter/) |
| Arkitektur | [docs/architecture/ARCHITECTURE-SPINE.md](docs/architecture/ARCHITECTURE-SPINE.md), [forklart for sensor](docs/architecture/architecture-explained.md) |
| Epics og stories (byggeplanen) | [docs/epics.md](docs/epics.md) |
| Kvalitetssikring av fagstoff og KI-svar | [docs/kvalitetssikring.md](docs/kvalitetssikring.md) |
| Beslutninger og gjennomganger | [docs/prosess/](docs/prosess/README.md) |
| Leveransekrav for del 1 | [docs/leveransekrav.md](docs/leveransekrav.md) |

## Slik bruker vi KI

- Planleggingen følger BMad-metoden med Claude Code. Hvert dokument har en beslutningslogg og uavhengige gjennomganger, og eieren bestemmer hva som tas inn ([docs/prosess/](docs/prosess/README.md)).
- Hver arbeidsøkt logges i `.logs/markob03/` med oppgave, plan, resultat, viktige prompts og åpne punkter.
- Åpne punkter føres som [GitHub Issues](https://github.com/IBE160-2026/G38-borojevic/issues).
- Hver story får sin egen branch og pull request, med kodegjennomgang i PR-en.

## Medlemmer

- Marko Borojevic
