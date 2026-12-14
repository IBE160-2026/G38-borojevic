# Story 1.4: innholdsløype og siden Kilder / Om innholdet

## 2026-12-14 kl. 02:54 — markob03

### Oppgave
Story 1.4 (sprint-nøkkel `1-4-content-pipeline-and-the-kilder-om-innholdet-page`): innholdet i `content/` skal leses av `web` og `api`, og `/kilder` skal vise kildelisten og «Om innholdet» (FR-2, NFR8, NFR9, AR8, AR9, UX-DR31, DR3). Issue #36 (e2e-test for DEMO-merkets status-cache) hører til storyen.

### Plan
- Spesifikasjon: [sprint/spec-1-4-content-pipeline-and-the-kilder-om-innholdet-page.md](../../sprint/spec-1-4-content-pipeline-and-the-kilder-om-innholdet-page.md).
- Gjenbruke WIP fra `origin/wip/1.4-content-pipeline` (kopiskript, zod-lesing, pydantic-laster) og rette den: én oppføring i `sources.json` per kode i `docs/kilder.md`, i samme rekkefølge og med `group` lik overskriften i `kilder.md`.
- Skrive `about.md` på nytt med bare kildebelagte påstander, og la pytest sjekke hver oppføring mot raden i `kilder.md`.
- Lage en statisk `/kilder`-side og Playwright-tester, også testen fra #36.
- Kjøringen ble avbrutt i gjennomgangssteget og fortsatt i denne økta.

### Prompts og KI-styring
> Run the bmad-build-auto skill for Story 1.4: Content pipeline and the Kilder / Om innholdet page (sprint key 1-4-content-pipeline-and-the-kilder-om-innholdet-page in sprint/sprint-status.yaml, story text in docs/epics.md).

- Kjøringen var autonom. Kodegjennomgangen hadde fire lag (Blind Hunter, Edge Case Hunter, Verification Gap, Intent Alignment) og ga 39 funn: 15 rettet, 3 utsatt og 21 avvist med begrunnelse. Hele triageloggen står i spesifikasjonen.
- Feil i den KI-genererte koden som gjennomgangen fant og som ble rettet:
  - `about.md` sa at alt var sjekket mot kildene, men seks Regler-kilder er bare funnet i søk. Teksten sier det nå.
  - «Ta et kurs, for eksempel hos Skogkurs» var svakere enn kildene og ble endret til «Ta et motorsagkurs hos Skogkurs, også om du har erfaring».
  - Ordsjekken fanget ikke bøyde former (trygg, klart) og slo ut på «utrygt». Den bruker nå ordgrenser, og testene dekker begge tilfellene.
  - Sjekken av tittel og utgiver godtok avkuttede ord («Grannel»), og datosjekken godtok fire sifre midt i en URL («3815»).
  - Testene hadde 30 kilder og fem grupper hardkodet. Antall og grupper leses nå fra `sources.json`.
  - Lista mistet listesemantikk i Safari (`role="list"`), og like avsnitt fikk samme React-nøkkel.
  - gif/avif-bilder ble ikke kopiert.
  - README kalte pytest «den eneste innholdsvalidatoren». README nevner nå også `docker compose up --build`.
  - Feltet `group` er nå dokumentert under AD-3.
- Gjenopptakelse: triageloggen var skrevet før alle rettelsene var gjort. Fem av dem manglet i koden (`role="list"`, nøkler, gif/avif, README, AD-3) og ble lagt inn i denne økta.
- Avvist, blant annet: «godkjent» i SK-utgiveren står ordrett i `kilder.md` og skal være sporbar. Eieren vurderer den i #38.

### Resultat
- Commits på `story/1.4-content-pipeline-kilder`:
  - `ec34f12482a021be7982062544dfeeb32018f08f` (innholdsløype, `/kilder`, tester, rettelser)
  - `be0d903fd8d7bee50929c1c716c28d1b26187124` (sprint-status: done)
- Nye filer:
  - `content/sources.json` (30 kilder) og `content/about.md`
  - `api/app/core/content.py`, `api/tests/content_rules.py`, `api/tests/test_content.py`
  - `web/scripts/copy-content.mjs`, `web/lib/content/{schemas,parse,index}.ts`, `web/app/kilder/page.tsx`
  - `web/tests/content.test.ts`, `web/e2e/kilder.spec.ts`
- Endret: `web/package.json` (`predev`/`prebuild`), `web/Dockerfile` (`COPY content/`), `web/.prettierignore`, `README.md` og `docs/architecture/ARCHITECTURE-SPINE.md`.
- Sjekker, alle grønne:
  - `api`: `uv run ruff check`, `uv run ruff format --check`, `uv run pytest` (55 bestått).
  - `web`: `npm run lint`, `npm run format:check`, `npm test` (103 bestått), `npx playwright test` (35 bestått).
- `npm run build`: `/kilder` blir prerendret statisk. Med `publisher` fjernet fra én oppføring stoppet bygget med `Innholdsfeil i content/sources.json, felt "2.publisher"`. Fila ble satt tilbake etterpå.
- #36 løses av e2e-testen for klientnavigasjon og lukkes av PR-en.

### Åpne punkter
- #38: eieren går gjennom kildelisten og «Om innholdet» mot `kilder.md`.
- #39: eieren tester `/kilder` med skjermleser.
- #29: Docker-sjekkene for Story 1.4 står som kommentar (bygg med `content/`, `/kilder` i Compose, bygget stopper på ugyldig innhold).
- Byggeløypa for innhold (`prebuild` og Docker `COPY`) har ingen automatisk test. Den er utsatt i spesifikasjonen sammen med #29.
