# Leveransekrav for del 1: app og prosess

Denne sida viser hvordan Felleklar svarer på sensorveiledningen for IBE160 del 1, *Prosjektkode og funksjonalitet*, som teller 70 % av karakteren. Den lister hvor sensor finner sporene og hva som gjenstår. Sjekket mot sensorveiledningen 2026-12-13 (GitHub #15). Statuskolonnen er oppdatert 2026-12-15, dagen før levering.

Del 2, refleksjonsrapporten (30 %), er ikke dekket her. Den står fortsatt åpen i #15.

## Kriteriene og hvor de dekkes

| Nr. | Kriterium (vekt) | Hvor sensor finner det | Status 2026-12-15 |
|---|---|---|---|
| 1 | Prosess og KI-styring (30 %) | Planlegging: [brief](brief.md), [PRD](prd.md), [UX](ux/), [arkitektur](architecture/), [epics og stories](epics.md). Beslutninger og gjennomganger: [prosess/](prosess/README.md), med eksempler på KI-forslag som ble rettet eller avvist. Samlet [retrospektiv for Epic 1–6](prosess/retrospektiv.md) med funn, tiltak og akseptbeslutning. Én sesjonslogg per arbeidsøkt i `.logs/markob03/`, med de viktigste promptene ordrett. Åpne punkter som [GitHub Issues](https://github.com/IBE160-2026/G38-borojevic/issues). | Gjort: én branch og én PR per story eller retting, med lenke til story og issue, og kodegjennomgangen som kommentar på PR-en. Story 1.1 og 1.2 manglet gjennomgang og fikk den i ettertid: seks funn rettet i PR #103, gjennomgangen står på PR #32 (#34). |
| 2 | Funksjonalitet og omfang (20 %) | Kurs, Quiz, Felthjelper og Demo-modus (PRD FR-1 til FR-18). Demo-modus lar sensor prøve hele flyten uten KI-nøkkel, med det samme skjemaet som ekte KI bruker. Endringer fra briefen står i PRD-tillegget §1. | Bygd i Epic 1–5. Alle avvik fra briefen, PRD-en og planen står med dato, grunn og kilde i [avvik.md](avvik.md): omfanget ble kuttet 2026-12-13 (#14, ingen KI-omformulering i quizen, felthjelperen gir ett svar på skjema, ett bilde og planen), og reservekutt 1–3 ble tatt 2026-12-14 (PR #53). Kutt 4 og 5 i [endringsforslaget](sprint-change-proposal-2026-12-13.md) §6 ble ikke tatt. |
| 3 | Kvalitetssikring og testing (15 %) | Vitest (368 tester) og Playwright (e2e, blant annet axe-sjekk av alle skjermene og varselet for gammel nettleser) i `web/`, pytest (606 tester) i `api/` for sikkerhetsregler, filter, demo-avspilling og innholdsvalidering (arkitektur → Tests). KI-svarene sjekkes mot testscenarioene i [kvalitetssikring.md](kvalitetssikring.md), med eval-rapporter i `docs/ai-eval/` (AD-11). | Gjort: kodegjennomgang som PR-kommentarer, feil i KI-generert kode beskrevet i PR og sesjonslogg, 15 testscenarioer (Story 4.1). Ikke gjort: KI-evalen mot en ekte modell er ikke kjørt, fordi scenarioene mangler bilder (#69, #87). Porten i `test_evals.py` er derfor `xfail`. Eierens fagkontroll av innholdet (#46, #52, #55, #62, #71, #74). |
| 4 | Design og brukeropplevelse (10 %) | [DESIGN.md](ux/DESIGN.md), [EXPERIENCE.md](ux/EXPERIENCE.md) med tilgjengelighetskrav, skisser i [ux/mockups/](ux/mockups/) og de elleve designkonseptene som ble vurdert, i [ux-konsepter/](ux-konsepter/). | Gjort: akseptansekriterier for tilgjengelighet i hver UI-story (DR3), axe-sjekk av alle skjermene uten brudd, og automatiske sjekker av 360 px og 200 % tekst (Story 6.1). Gjenstår: eierens test på telefon og med VoiceOver (#91, #92). |
| 5 | Kodekvalitet og arkitektur (10 %) | Mappestrukturen er fastsatt i arkitekturen (Structural Seed). ESLint og Prettier i `web/`, ruff i `api/` (arkitektur → Lint and format). | Gjort: ESLint, Prettier, `tsc --noEmit`, `ruff check` og `ruff format --check` er grønne på `main` (2026-12-15). |
| 6 | README og kjørbarhet (10 %) | [README.md](../README.md). Docker Compose som hovedvei, uten Docker som alternativ, `.env.example`. Mangler nøkkelen, starter appen i Demo-modus i stedet for å krasje. | README er skrevet med alle DR4-delene, skjermbilder i [screenshots/](screenshots/) og Quizen. Gjenstår: eieren følger den ordrett på en ren maskin ([sjekkliste](ren-maskin-test.md)). |
| 7 | Ryddighet i repoet (5 %) | `.gitignore` holder ute `node_modules`, `.venv`, `.next`, byggemapper og `.env` (men beholder `.env.example`). | Gjort i Story 6.3 (2026-12-15): ingen nøkkelmønstre i treet eller historikken, ingen `.env` utenom `.env.example`, ingen byggemapper sporet, en fremmed fil i rotmappa fjernet, åpne issues er enten oppgaver til eieren (`needs-owner`) eller merket `kjent-etter-levering` med en linje om hvorfor. |

## Varseltegn sensor ser etter, og hva vi gjør

- **All kode i noen få store commits før fristen:** små commits per story, over tid.
- **Planer som beskriver en annen app, eller er laget i etterkant:** planene oppdateres når noe endres, med dato og issue. Eksempel: PRD FR-6 etter arkitekturen (#20).
- **README som er en mal, eller kommandoer som ikke virker:** README testes etter oppskriften på en ren maskin før levering.
- **Hemmeligheter, `node_modules`, `venv` eller byggemapper i repoet:** dekket av `.gitignore`. Nøkkelen ligger bare i `.env`.
- **Tester som feiler eller er trivielle:** testene dekker sikkerhetsreglene og filteret, som er kjernen i appen.
- **Generell KI-dokumentasjon uten kobling til endringer:** sesjonsloggene nevner commit-hasher, og `prosess/` lenker funn til konkrete endringer.
