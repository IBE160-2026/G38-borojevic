# Felleklar (G38)

Gruppeprosjekt i **IBE160 Programmering med KI** ved Høgskolen i Molde, høsten 2026 (15 studiepoeng).

Felleklar er en nettapp for privatpersoner som skal felle et tre i hagen med motorsag. Appen har tre deler:

1. **Kurs:** korte steg som tas i rekkefølge, blant annet om verneutstyr, motorsagen, drivstoff, fallretning og fallsone, fellekuttet og når man skal stoppe og be om hjelp. Hvert steg har kilde.
2. **Quiz:** 20 spørsmål. 19 riktige låser opp felthjelperen.
3. **Felthjelper:** brukeren fyller ut et fast skjema om treet, sender ett bilde og beskriver planen. KI-en gir ett svar: peker på risiko og gjentar planen. I Demo-modus er svaret ferdig utfylt fra et testscenario. Faste regler i koden gir varsler og stopp (for eksempel strømledning, hengetre og store trær). Felthjelperen godkjenner aldri en felling.

Uten KI-nøkkel kjører felthjelperen i **Demo-modus** med ferdige testscenarioer, så hele appen kan prøves uten konto eller nøkkel.

## Hurtigstart for sensor

1. Start appen: `docker compose up --build`, eller uten Docker som beskrevet under [Kjøre appen](#kjøre-appen). Ingen nøkkel eller `.env` trengs.
2. Åpne http://localhost:3000. Toppen sier **DEMO · uten KI-nøkkel**.
3. Hele veien tar 15–20 minutter: 13 korte kurssteg, en quiz på 20 spørsmål (19 riktige for å bestå, nøkkelen står i `content/quiz/question-bank.json`), så sikkerhetsporten og et testscenario. Se [Felthjelperen i Demo-modus](#felthjelperen-i-demo-modus).
4. Vil du rett til felthjelperen, lim dette inn i nettleserkonsollen på http://localhost:3000 og last siden på nytt. Det merker kurset og quizen som fullført i denne nettleseren (fremgangen ligger bare i `localStorage`, appen har ingen bakdør):

   ```js
   localStorage.setItem("felleklar:v1", JSON.stringify({ version: 1, completedStepIds: ["step-verneutstyr","step-sagas-sikkerhetsutstyr","step-oppstart-og-kast","step-drivstoff","step-arstid-og-vaer","step-vurder-treet","step-fallsone-og-fluktvei","step-felleskar","step-brytekant-og-hovedskjaer","step-nar-noe-gar-galt","step-nar-du-ikke-skal-felle-selv","step-regler","step-ikke-alene-og-veien-videre"], quizPassedAt: new Date().toISOString(), lastAttemptQuestionIds: [] }))
   ```

   Gå så til «Felthjelper», hold ringen inne, og velg scenario 4 (hard stopp) eller 5 (advarsel). `localStorage.clear()` starter på nytt.
5. Hvor vurderingskriteriene dekkes, med lenker: [docs/leveransekrav.md](docs/leveransekrav.md). Hva som ble gjort annerledes enn planen: [docs/avvik.md](docs/avvik.md). Hvordan KI ble styrt og rettet: [docs/prosess/retrospektiv.md](docs/prosess/retrospektiv.md).

## Status

Planleggingen er ferdig: brief, domeneresearch, PRD, UX, arkitektur og [epics og stories](docs/epics.md) (6 epics). Alle seks epics er bygget og merget. Avvik fra planen står i [docs/avvik.md](docs/avvik.md).

**Levert i Demo-modus.** Felthjelperen leveres i Demo-modus. Live-modus (Epic 5) er bygget og testet med falske svar, men ikke verifisert mot ekte KI: testscenarioene mangler bilder (#69), så evalen er ikke kjørt (#87). Se [Felthjelperen med ekte KI](#felthjelperen-med-ekte-ki-live-modus).

**Tester på `main` (2026-12-16):** pytest 650 bestått og 1 forventet feil (evalporten, se under), Vitest 402, Playwright 207 bestått og 7 hoppet over (skjermbildene). Hele e2e-suiten er kjørt tre ganger på rad uten én feil, og en fjerde gang i sluttsjekken onsdag morgen etter siste kodeendring (PR #135). Se [kvalitetssikring.md](docs/kvalitetssikring.md).

**Kjente begrensninger** (hver har et [åpent issue](https://github.com/IBE160-2026/G38-borojevic/issues?q=is%3Aissue+is%3Aopen) eller en lenke):

- **Live-modus er ikke verifisert mot ekte KI.** Koden er testet med falske svar, men testscenarioene mangler bilder (#69), så evalen er ikke kjørt (#87). Appen leveres i Demo-modus.
- **Docker er bare kjørt i CI.** GitHub Actions bygger og starter appen med `docker compose up --build --wait` og kjører en røyktest på hver PR. Utviklingsmaskinen (macOS 12) kan ikke kjøre Docker Desktop.
- **README er fulgt på en fersk klone med tom hjemmemappe** ([PR #112](https://github.com/IBE160-2026/G38-borojevic/pull/112)), men ikke på en ren maskin ([sjekkliste](docs/ren-maskin-test.md), #95).
- **Nettlesere:** Safari 16.4 eller nyere, eller Chrome, Edge eller Firefox 111 eller nyere (det Next.js 16 støtter). Eldre nettlesere får et varsel.
- **Skjermleser:** navn, roller, live-regioner og fokus er testet automatisk på alle skjermene. En test med VoiceOver på telefon gjenstår (#91, #92).
- **Fagstoffet** er skrevet med KI og kryssjekket av KI mot kursteksten ([PR #111](https://github.com/IBE160-2026/G38-borojevic/pull/111)). Eierens kontroll mot kildene gjenstår (#62 med flere).
- **Ingen konto:** fremgangen lagres bare i nettleseren. Appen er ikke testet med ekte brukere.

Appen har:

- **Kurset (`/kurs`):** 13 ringer, tatt i rekkefølge (Epic 2, se [Kurset](#kurset)).
- **Quizen (`/quiz`):** 20 spørsmål, og den åpner felthjelperen når den er bestått (Epic 3).
- **Felthjelperen (`/felthjelper`):** sikkerhetsporten og Demo-modus med 15 testscenarioer, uten KI-nøkkel (Epic 4, se [Felthjelperen i Demo-modus](#felthjelperen-i-demo-modus)).
- **Startsiden (`/`):** hva Felleklar er, hvordan det virker (kurs, quiz, felthjelper), ærlig om grensene, og at fremgangen bare lagres i denne nettleseren. Nye brukere får «Start kurset», de som kommer tilbake får «Fortsett der du slapp» (Story 1.5 og 2.4).
- **Kilder og om innholdet (`/kilder`):** kildelisten fra `content/` og teksten «Om innholdet» (Story 1.4).
- **App-skallet:** header, footer, toppmeny på PC og DEMO-merket når det ikke finnes KI-nøkkel (Story 1.3).
- **`api`:** `/api/health` og `/api/status` (modus `demo` eller `live`) (Story 1.1 og 1.2).

Felthjelperen med ekte KI (ett bilde og ett svar) er bygget i Epic 5, se [live-modus](#felthjelperen-med-ekte-ki-live-modus). Eval og port er på plass, men modellen er ikke valgt ennå.

Skjermbildene i `docs/screenshots/` lages av `npm run screenshot` i `web/` (Demo-modus).

![Startsiden på PC i Demo-modus](docs/screenshots/startside-pc.png)

Mobilversjonen: [docs/screenshots/startside-mobil.png](docs/screenshots/startside-mobil.png).

## Kjøre appen

Appen har to deler (se [arkitekturen](docs/architecture/ARCHITECTURE-SPINE.md#structural-seed)): `web` på port 3000 og `api` på port 8000. Nettleseren snakker bare med `web`. `web` sender alle kall til `/api/*` videre til `api`.

### Forutsetninger

- Med Docker: Docker med Compose 2.24 eller nyere (`env_file` med `required: false` i `docker-compose.yml` krever det). Ingenting annet.
- Uten Docker: Node.js 24, Python 3.12 og [uv](https://docs.astral.sh/uv/) 0.13. `uv` henter Python 3.12 selv hvis den mangler.
- KI-nøkkel er valgfri. Kopier `.env.example` til `.env` hvis du vil sette en. Uten `.env` starter appen likevel.
- Nettleser: Chrome, Edge eller Firefox 111 eller nyere, eller Safari 16.4 eller nyere (det Next.js 16 støtter). I eldre nettlesere, for eksempel Safari 15 på macOS 12, laster siden, men knappene og lenkene virker ikke. Da viser appen etter noen sekunder et varsel om det.

### Med Docker (én kommando)

```bash
docker compose up --build
```

Åpne http://localhost:3000. Helsesjekken svarer på http://localhost:3000/api/health med `{"status":"ok"}`.

Begge bildene bygges fra rotmappa (`context: .`). `web` bygges som en Next standalone-build og får `API_INTERNAL_URL=http://api:8000` som build-argument.

`web` venter til `api` svarer på helsesjekken før den starter. Uten `.env` kjører appen i Demo-modus.

Docker-veien testes på GitHub ved hver PR og push til `main` ([`.github/workflows/docker.yml`](.github/workflows/docker.yml)): `docker compose up --build`, så [`scripts/docker/royktest.sh`](scripts/docker/royktest.sh), som sjekker helse og modus, sidene `/`, `/kurs`, `/quiz`, `/felthjelper` og `/kilder`, et demo-scenario og en Hard Stop. Den sjekker også at ingen `.env` havner i bildene. Røyktesten kan kjøres lokalt mens appen kjører: `bash scripts/docker/royktest.sh`.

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

Kjør alt dette før hver push. Kommandoene er kjørt 2026-12-15 (Story 6.3) og gikk grønt, bortsett fra `felleklar-eval`, som trenger nøkkel. De er ikke kjørt på en ren maskin ennå, se [sjekklista](docs/ren-maskin-test.md).

| Hvor | Kommando | Hva |
|---|---|---|
| `web/` | `npm run lint` | ESLint (`eslint-config-next`) |
| `web/` | `npm run format:check` | Prettier, sjekk (`npm run format` retter) |
| `web/` | `npm test` | Vitest: designtokens, UI-komponenter, konvensjoner og innholdet i `content/` (zod) |
| `web/` | `npx vitest run --coverage` | Testdekning for enhetstestene (`@vitest/coverage-v8`). Sidene og komponentene dekkes av e2e-testene, ikke av Vitest |
| `web/` | `npm run test:e2e` | Playwright: startsiden, kurset (steg, fremgang, stubben, bevegelse og redusert bevegelse), quizen, felthjelperen og hele demo-flyten, app-skallet, `/kilder` og `/api/health` gjennom `web` |
| `web/` | `npm run screenshot` | Lager skjermbildene av startsiden, kurset og felthjelperen i `docs/screenshots/` på nytt (Playwright, Demo-modus; macOS og Linux). Hoppes over i en vanlig testkjøring |
| `web/` | `npm run build` | Bygger appen. Stopper med `Innholdsfeil i content/<fil>, felt "<felt>"` hvis innholdet er ugyldig |
| `api/` | `uv run ruff check` | Lint |
| `api/` | `uv run ruff format --check` | Format, sjekk (`uv run ruff format` retter) |
| `api/` | `uv run pytest` | Tester: sikkerhetsreglene, demo-avspilling, testscenarioene, skjema-ruta, `/api/health` og `/api/status`, feilsvar, innholdet i `content/` (kurs, quiz, sikkerhetstekster) sjekket mot `docs/kilder.md`, og eval-porten |
| `api/` | `uv run pytest --cov=app` | Testdekning for `api` (pytest-cov). Se tallene i [kvalitetssikring.md](docs/kvalitetssikring.md#testdekning) |
| `web/` og `api/` | `npm audit` og `pip-audit` | Kjente sårbarheter i avhengighetene. Se [kvalitetssikring.md](docs/kvalitetssikring.md#avhengigheter-og-kjente-sårbarheter) for kommandoene og siste resultat |
| `api/` | `uv run felleklar-eval` | Evalen mot ekte KI. Trenger nøkkel og modell, og kjøres ikke av de andre kommandoene (se [Eval og porten](#eval-og-porten)) |

`npm run test:e2e` starter `api` (port 8000) og `web` (port 3000) selv hvis de ikke allerede kjører. Kjører appen på andre porter, peker `PLAYWRIGHT_BASE_URL` testene dit, og da startes ingen servere: `PLAYWRIGHT_BASE_URL=http://localhost:3400 npx playwright test`. Første gang må nettleseren lastes ned med `npx playwright install chromium`. Playwright har ingen nettlesere for macOS 12, og der stopper kommandoen med `Playwright does not support chromium on mac12`. Hopp over den der. Oppsettet bruker da Google Chrome som er installert på maskina (sett `PLAYWRIGHT_CHANNEL` for å velge en annen).

### Innhold (`content/`)

Fagstoffet ligger i `content/` i rotmappa, ikke i koden. Koden viser til innholdet med id. Der ligger `sources.json` (kildelisten, én oppføring per kode i [docs/kilder.md](docs/kilder.md)), `about.md` (teksten «Om innholdet» på `/kilder`), `course/` (kurssteg, se [Kurset](#kurset)) og `images/` (illustrasjonene).

- `npm run dev`, `npm run build` og `npm test` kopierer først `content/` til `web/.content/` og bildene til `web/public/content/` (`npm run copy-content`). Begge kopiene er gitignorert.
- Dev-serveren følger ikke med på `content/`. **Start `npm run dev` på nytt etter en endring i `content/`.** Med Docker Compose bygges `web` på nytt med `docker compose up --build`.
- `web/lib/content/` leser kopien med zod og sjekker bare formen. Er en fil ugyldig, stopper bygget med en melding som sier hvilken fil og hvilket felt.
- `uv run pytest` i `api/` sjekker innholdet mot kildene: hver oppføring i `sources.json` mot raden for koden i `docs/kilder.md` (lenke, tittel, utgiver, dato, gruppe og rekkefølge), og ordbruken i `about.md`.

### Miljøvariabler

Alle står i [`.env.example`](.env.example) med en kommentar, og alle er valgfrie. Bare `api` leser `.env`. `web` har to variabler (`API_INTERNAL_URL` og `NEXT_PUBLIC_APP_ENV`) som settes i skallet når `web` startes eller bygges. Compose sender bare `API_INTERNAL_URL` videre (som build-argument), ikke `NEXT_PUBLIC_APP_ENV`.

| Variabel | Leses av | Standard | Hva |
|---|---|---|---|
| `OPENROUTER_API_KEY` | `api` | tom | OpenRouter-nøkkel. Tom gir Demo-modus, satt gir live-modus (se [live-modus](#felthjelperen-med-ekte-ki-live-modus)) |
| `OPENROUTER_MODEL` | `api` | tom | Modell-id for live-modus og evalen. Må kunne lese bilder |
| `API_INTERNAL_URL` | `web` (ved bygging) | `http://localhost:8000` | Dit `web` sender `/api/*`. Compose setter `http://api:8000` |
| `NEXT_PUBLIC_APP_ENV` | `web` | `local` | Miljømerke. Appen er ikke driftet noe sted |

Test-kommandoene setter ingen av dem. Pytest og Playwright kjører i Demo-modus uten `.env`.

### Rewrite-målet låses når `web` bygges

`web` sender `/api/*` videre til `API_INTERNAL_URL`. Verdien leses i `next.config.ts` når `web` bygges, ikke når den kjører. Derfor får `web` den som build-argument i Compose. Slik ble det sjekket (13.12.2026, uten Docker):

1. `API_INTERNAL_URL=http://localhost:8001 npm run build` i `web/`. `.next/routes-manifest.json` viser målet `http://localhost:8001/api/:path*`.
2. `api` startet på port 8000. `.next/standalone/server.js` startet på port 3100 med `API_INTERNAL_URL=http://localhost:8000` satt ved oppstart.
3. `http://localhost:8000/api/health` svarte 200. `http://localhost:3100/api/health` svarte 500: serveren prøvde fortsatt port 8001 og brydde seg ikke om verdien ved oppstart.
4. Kontroll: ny build uten variabelen (standard `http://localhost:8000`). Da svarte `http://localhost:3100/api/health` 200 `{"status":"ok"}`.

Vil du bytte mål, må du bygge `web` på nytt.

## Kurset

Kurset er den obligatoriske delen av Felleklar: 13 korte steg («ringer») som tas i rekkefølge. Hvert steg har én tegnet illustrasjon med tekstalternativ, 1–3 nøkkelverdier og minst én kilde. Planen for ringene er sjekket mot kildene før noe ble skrevet ([docs/kursplan.md](docs/kursplan.md)).

- **Innhold (`/kurs`):** stubben sett ovenfra, én ring per steg, og listen over stegene. Ferdige steg kan leses igjen. Senere steg er låst til de før er ferdige. Det finnes ingen knapp for å hoppe over.
- **Et steg (`/kurs/<id>`):** tittel, illustrasjon, tekst, nøkkelverdier og kilder. «Ferdig, neste ring» fyller ringen og åpner neste steg.
- **Fremgang:** lagres bare i denne nettleseren (`localStorage`, nøkkelen `felleklar:v1`). Kurset virker uten `api`.
- **Bevegelse (Story 2.7):** fra startsiden til innholdet zoomer stubben inn og listen glir opp. Et steg åpnes med at ringen lyser opp og illustrasjonen vokser. «Ferdig, neste ring» fyller ringen, gjør neste ring oker og tegner haken i listen. Zoom og fyll tar 400–600 ms, små endringer 150–250 ms. Tidene ligger i `web/lib/motion/`, sammen med en hjelper for redusert bevegelse som Quiz og Felthjelper skal bruke. Med `prefers-reduced-motion` blir alt et umiddelbart bytte med samme sluttilstand. Playwright sjekker det med redusert bevegelse slått på (`web/e2e/motion.spec.ts`).

![Innholdslisten: tre steg er ferdige, ring 4 venter og resten er låst](docs/screenshots/kurs-innhold.png)

![Ett kurssteg med illustrasjon, tekst, nøkkelverdier og kilder](docs/screenshots/kurs-steg.png)

### Slik skrives et kurssteg (`content/course`)

Ett steg er én Markdown-fil: `content/course/<slug>.md`. Toppen er frontmatter, resten er teksten.

```markdown
---
id: step-drivstoff
order: 4
title: Drivstoff
illustration: images/drivstoff.svg
illustrationAlt: "Nærbilde av en hånd som heller drivstoff fra en kanne i tanken på en motorsag."
sourceIds: [HQ-MIX, HQ-440, DSB, HQ-START]
keyValues:
  - { value: "50:1", caption: "Husqvarnas blanding. Følg bruksanvisningen for din sag" }
  - { value: "10 l", caption: "bensin er det meste DSB sier du kan lagre i boligen" }
---
Stopp motoren og la den kjøle seg noen minutter før du fyller.
```

- `id`: `step-<slug>`, kebab-case, og brukes aldri om igjen. Quizen viser til stegene med id.
- `order`: 1, 2, 3 … uten hull. Antall ringer er antall filer, aldri et fast tall i koden.
- `illustration`: en SVG i `content/images/` (relativt til `content/`), tegnet i stilen i [DESIGN.md](docs/ux/DESIGN.md). `illustrationAlt` beskriver bare det som er tegnet.
- `sourceIds`: minst én kode fra `content/sources.json` (samme koder som i [docs/kilder.md](docs/kilder.md)). Et faktum uten kilde skal ikke stå i teksten.
- `keyValues`: 1–3 par `value` og `caption`. Hver verdi skal også stå i teksten.
- Teksten er bokmål, «du», korte hele setninger og ingen utropstegn. Bare vanlig Markdown (avsnitt, fet, kursiv, lister), ingen HTML og ingen kildekoder i teksten.

### Innholdsvalidatoren

```bash
cd api
uv run pytest
```

`pytest` er den eneste innholdsvalidatoren. Den sjekker kursfilene (kilder finnes, illustrasjonen finnes og følger palett- og SVG-reglene, tekstalternativ, `order` uten hull, id-form, 1–3 nøkkelverdier som står i teksten, ordbruk og «sier/sier aldri»-sjekkene), at hele planen er skrevet, og at dekningstabellen i `docs/kursplan.md` bare peker på skrevne steg. `web` sjekker bare formen med zod når appen bygges (`npm run build`). Et innholdssteg er ferdig når `uv run pytest` og `npm run build` går grønt. Husk å starte `npm run dev` på nytt etter en endring i `content/`.

## Quizen

Quizen er den andre obligatoriske delen: den åpnes når alle 13 ringene er fylt (`/quiz`), og den åpner felthjelperen når den er bestått.

- **Et forsøk:** 20 spørsmål, trukket fra banken (`content/quiz/question-bank.json`, 57 spørsmål). Hvert spørsmål besvares med «Svar», og så vises fasiten med forklaring før «Neste spørsmål». Svar på 19 eller flere riktig er bestått (`PASS_MARK` i `web/lib/quiz/grade.ts`).
- **Spørsmålstyper:** flervalg (4 alternativer, ett riktig) og rekkefølge (sett alternativene i riktig rekkefølge med ▲/▼).
- **Nytt forsøk:** omtrent halvparten av spørsmålene byttes ut, resten gjentas fra forrige forsøk (`web/lib/quiz/select.ts`). Rekkefølge-spørsmål vises aldri ferdig sortert.
- **Resultat:** antall riktige og «Det du bommet på», med en rad per bom som peker til ringen den hører til. Ingen KI og ingen nettverk er med i quizen. Resultatet lagres ikke. Bare «bestått» lagres i nettleseren (`quizPassedAt`).

![Et quizspørsmål på mobil](docs/screenshots/quiz-sporsmal.png)

![Resultatet av et forsøk som ikke var bestått, med ringene det ble bommet på](docs/screenshots/quiz-resultat.png)

### Slik legges et spørsmål til i `question-bank.json`

Filen er `{ "version": 1, "questions": [...] }`. Et spørsmål er ett objekt:

```json
{
  "id": "q-verneutstyr-001",
  "type": "multiple-choice",
  "stem": "Du kjøper vernebukse og vernestøvler til motorsagen. Hva må du se etter på plaggene?",
  "options": [
    { "id": "a", "text": "At de er signalfargede" },
    { "id": "b", "text": "CE-merke, og sagbeskyttelse" },
    { "id": "c", "text": "At de er vanntette" }
  ],
  "correct": "b",
  "explanation": "Vernebukse og vernestøvler skal være CE-merket, med sagbeskyttelse.",
  "sourceIds": ["SK"],
  "stepIds": ["step-verneutstyr"]
}
```

- `type`: `multiple-choice` (`correct` er én alternativ-id) eller `order` (`correct` er alle alternativ-id-ene i riktig rekkefølge, for eksempel `["a", "c", "b"]`, og alternativene står i vilkårlig rekkefølge i filen).
- `id`: `q-<emne>-NNN`, unik, og brukes aldri om igjen. `stepIds` er ringene spørsmålet hører til, og er det som gir «Det du bommet på»-radene. `sourceIds` er koder fra `content/sources.json`, og hver kode må også være en kilde i et av stegene i `stepIds`.
- Flervalg har 3–4 alternativer, rekkefølge har 3–6. Svaret må ha kilde. Fakta uten kilde i [docs/kilder.md](docs/kilder.md) skal ikke inn.
- `uv run pytest` i `api/` sjekker banken (id-form, alternativer og fasit, at kilder og ringer finnes, ordbruk, at hver ring har nok spørsmål), og `npm test` i `web/` sjekker at den kan leses og at et forsøk kan trekkes. `npm run build` stopper med fil og felt hvis banken er ugyldig.

## Felthjelperen i Demo-modus

Slik prøver du felthjelperen uten KI-nøkkel, fra en fersk utsjekk:

1. Start appen (se [Kjøre appen](#kjøre-appen)) og åpne http://localhost:3000. Uten `.env` eller med tom `OPENROUTER_API_KEY` står det **DEMO · uten KI-nøkkel** i toppen.
2. **Kurset:** trykk «Start kurset» og ta de 13 stegene med «Ferdig, neste ring». Det siste steget åpner quizen.
3. **Quizen:** «Start quizen» og svar på 20 spørsmål. 19 riktige er bestått. Nøkkelen står i `content/quiz/question-bank.json`.
4. **Sikkerhetsporten:** «Gå til Felthjelperen». Hold ringen inne til den er full for å bekrefte at motorsagen er av. Holder du ikke, åpnes ingenting.
5. **Testscenario:** velg ett av de 15 scenarioene, for eksempel nr. 4 («Strømledning i fallsonen»). Skjemaet er ferdig utfylt og kan ikke endres.
6. **Send.** Scenario 4 gir **Hard stopp** (`POWER_LINE`): skjermen sier «STOPP», viser hvem du skal ringe, og gir ingen flere råd. Scenario 5 (gran 45 cm) gir en **advarsel** og et svar.
7. «Avslutt økta» eller «Ny økt» tar deg tilbake til sikkerhetsporten. Den vises hver gang, også for neste scenario.

![En advarsel: diameter 20 cm eller mer, med svar og planen gjentatt](docs/screenshots/felthjelper-advarsel.png)

![Hard stopp: strøm i fallsonen, ingen flere råd](docs/screenshots/felthjelper-hard-stopp.png)

### Hva Demo-modus er, og hva den ikke er

- **Er:** ferdige svar til de 15 testscenarioene. Svarene går gjennom de samme sikkerhetsreglene som et ekte KI-svar, så advarsler og hard stopp kommer fra kode og ikke fra svarteksten. Skjermene, sikkerhetsporten og stoppene er de samme som med nøkkel.
- **Er ikke:** et ekte KI-svar. Du kan ikke skrive egen plan eller laste opp bilde. Bildene til scenarioene er ikke lagt inn ennå (issue #69), og skjemaet viser «Bilde til testscenario N». Appen er merket DEMO hele veien, og den later aldri som den er live. Hvis `/api/status` ikke svarer, vises en feil og ikke Demo-modus.
- Felthjelperen **godkjenner aldri** en felling. Den peker på risiko, stiller spørsmål og stopper.
- Bevegelse: på felthjelperens skjermer byttes alt umiddelbart. Ingen zoom, glid eller fall inn (valgt 2026-12-14, se [endringsforslaget](docs/sprint-change-proposal-2026-12-13.md)). Kurset og quizen har fortsatt bevegelsen fra Epic 2.

### Slik testes sikkerhetsreglene og testscenarioene

- `api/tests/test_safety_rules.py` og `test_safety_postprocess.py`: reglene for advarsler og hard stopp (strøm, hengetre, bygning/vei, sag som går, hul/råte, diameter fra 20 og 70 cm, eik) og at ingen svartekst kan godkjenne en felling.
- `api/tests/test_scenarios.py` og `test_demo_replay.py`: alle 15 scenarioene i `content/test-scenarios/` leses og spilles av, og hver gir nøyaktig de forventede kodene.
- `api/tests/test_field_helper_route.py`: kontrollruta fra skjema til svar.
- `web/tests/safety-screens.test.tsx`: advarselskort og hard stopp-skjermen, og at ingen tekst sier «kanskje» eller gjør en grense til lov.
- `web/e2e/demo-flow.spec.ts`: hele flyten uten nøkkel, fra kurs og quiz via sikkerhetsporten til hard stopp for scenario 4, og to scenarioer på rad som viser porten to ganger. `web/e2e/risk-check.spec.ts` og `field-helper.spec.ts` tester skjemaet og porten hver for seg.
- Kjør `uv run pytest` i `api/` og `npm test` og `npm run test:e2e` i `web/`.

## Felthjelperen med ekte KI (live-modus)

Med en OpenRouter-nøkkel kjører felthjelperen live: ett bilde, planteksten og skjemaet gir ett svar. Uten nøkkel er den i Demo-modus.

**Ikke verifisert.** Appen leveres i Demo-modus. Live-modus er ikke kjørt mot ekte KI, og ingen modell er anbefalt. Settes en nøkkel uten `OPENROUTER_MODEL`, svarer felthjelperen «Ingen AI-modell er satt opp». La `OPENROUTER_API_KEY` stå tom for å bruke Demo-modus.

1. Kopier `.env.example` til `.env` og sett `OPENROUTER_API_KEY` og `OPENROUTER_MODEL` (en modell som kan lese bilder). Start `api` på nytt: modusen velges bare ved oppstart.
2. **Kostnad:** sett en kredittgrense på **USD 10** på nøkkelen i OpenRouter-dashbordet. Hvert svar er også begrenset til 1 200 tokens.
3. **ZDR:** sett personverninnstillingen på OpenRouter-kontoen til «ZDR only». Hvert kall sender i tillegg `zdr: true`, `data_collection: deny` og `require_parameters: true`, så bare leverandører uten lagring og uten trening på data brukes.
4. `GET /api/status` viser `mode: "live"`, `promptVersion` og modellen. DEMO-merket forsvinner.

**Hva live-modus sender til OpenRouter:** skjemasvarene, planteksten og ett bilde (JPEG uten Exif, GPS og XMP, laget i nettleseren). Ingenting lagres i appen. Nøkkelen ligger bare i `.env` og leses bare av `api`.

**Hva som ikke endres:** hard stopp, advarsler og vaktfunksjonen (guard) er kode, ikke prompt, og er like i begge moduser. Et hard stopp fra skjemaet sender aldri bildet.

### Eval og porten

`uv run felleklar-eval` i `api/` kjører alle 15 testscenarioene én gang mot ekte KI og skriver en rapport i [`docs/ai-eval/`](docs/ai-eval/README.md). Rapporten har `result: pass` bare hvis alle bestod, og en avkrysningsboks for hvert punkt som må leses av et menneske. `uv run pytest` feiler hvis det ikke finnes en bestått rapport for gjeldende prompt og modellen i `.env.example`, med alle bokser avkrysset. Står modellen tom der, er testen `xfail`.

**Status:** evalen og porten er bygget og testet med falske svar. Eieren har ikke valgt modell eller kjørt evalen med ekte nøkkel ennå, så ingen modell er anbefalt. Skjermbilder av live-svar og telefontest (UJ-1, UJ-2) mangler også.

## Mappestruktur

```text
.
├── api/                    FastAPI (Python 3.12, uv)
│   ├── app/
│   │   ├── main.py         appen og rutene /api/health og /api/status
│   │   ├── schemas.py      Pydantic-modellene (camelCase på wire)
│   │   ├── routes/         /api/field-helper/check
│   │   ├── safety/         sikkerhetsreglene: pre-sjekk, fakta, regler, etterbehandling, vakt (guard)
│   │   ├── advisor/        AdvisorPort, DemoAdapter, OpenRouter-adapter og prompten (prompts/)
│   │   ├── ai/             OpenRouter-klienten
│   │   ├── evals/          felleklar-eval og porten (gate)
│   │   └── core/           innstillinger, feilsvar, logging, innhold, tekst, bilder
│   └── tests/              pytest, også innholdssjekken mot docs/kilder.md
├── web/                    Next.js (App Router, TypeScript, Tailwind)
│   ├── app/                sidene: /, /kurs, /kurs/<id>, /quiz, /felthjelper, /kilder, ikke-funnet
│   ├── components/         ui/, layout/, content/ og stump/ (delt)
│   ├── features/           course/, quiz/ og field-helper/
│   ├── lib/                api/ (det eneste som kaller api), content/, progress/, quiz/, images/, motion/
│   ├── scripts/            copy-content og gen-api
│   ├── proxy.ts            404 for ukjente kurssteg før siden rendres
│   ├── tests/              Vitest
│   └── e2e/                Playwright
├── content/                fagstoffet: sources.json, about.md, course/, images/ (SVG), quiz/, safety/, test-scenarios/
├── docs/                   planlegging, UX, arkitektur, kilder, avvik, ai-eval/ (eval-rapporter), prosess/ og screenshots/
├── sprint/                 sprintstatus og story-spesifikasjoner
├── scripts/
│   ├── docker/             royktest.sh: røyktest av Docker-veien (kjøres også i CI)
│   └── autonom/            kjor-story.sh og kjor-alle.sh: kjører stories uten tilsyn
├── .github/workflows/      docker.yml: bygger og røyktester Docker-veien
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
| Retrospektiv for Epic 1–6 (hva som virket, hvor KI-en tok feil, hva som ikke er verifisert) | [docs/prosess/retrospektiv.md](docs/prosess/retrospektiv.md) |
| Avvik fra planen (brief, PRD, kutt) | [docs/avvik.md](docs/avvik.md) |
| Leveransekrav for del 1 | [docs/leveransekrav.md](docs/leveransekrav.md) |
| Test av README på en ren maskin (sjekkliste og status) | [docs/ren-maskin-test.md](docs/ren-maskin-test.md) |
| Skjermbilder | [docs/screenshots/](docs/screenshots/) |

## Slik bruker vi KI

- Planleggingen følger BMad-metoden med Claude Code. Hvert dokument har en beslutningslogg og uavhengige gjennomganger, og eieren bestemmer hva som tas inn ([docs/prosess/](docs/prosess/README.md)).
- Hver arbeidsøkt logges i `.logs/markob03/` med oppgave, plan, resultat, viktige prompts og åpne punkter.
- Åpne punkter føres som [GitHub Issues](https://github.com/IBE160-2026/G38-borojevic/issues).
- Hver story får sin egen branch og pull request, med kodegjennomgang i PR-en.
- Feil som KI-en gjorde og som ble funnet i gjennomgang eller test, står i PR-kommentarene og er samlet i [retrospektiven](docs/prosess/retrospektiv.md).
- Siste dag før levering kjørte flere Claude Code-agenter parallelt, hver i sin git-worktree og med sin egen PR (kodegjennomgang av Story 1.1 og 1.2, sjekker av mobilbredde og tastatur, kryssjekk av quizen, test av README på en fersk klone). Se sesjonsloggen [954](.logs/markob03/954-2026-12-15-11-54-32-innspurt-for-levering.md).

## Medlemmer

- Marko Borojevic
