# Story 4.7: demo-flyten ende til ende og Epic 4 README

## 2026-12-15 kl. 16:35 — markob03

### Oppgave
Kjør `bmad-build-auto` for Story 4.7 (sprint-nøkkel `4-7-the-assessor-s-demo-flow-end-to-end-and-the-epic-4-readme`): sensor skal kunne gå fra ferskt utsjekk til Hard Stop i Demo-modus uten nøkkel, og README skal forklare det.

### Plan
- Spec: `sprint/spec-4-7-the-assessor-s-demo-flow-end-to-end-and-the-epic-4-readme.md`.
- Playwright-test av UJ-1 på ekte api i Demo-modus: kurs, quiz, sikkerhetsport, scenario 4, `POWER_LINE`-stopp.
- Test av to scenarioer på rad som viser porten to ganger, og sjekk av at felthjelperens skjermer bytter umiddelbart.
- Skjermbilder av advarsel og hard stopp, og README-avsnittet «Felthjelperen i Demo-modus».
- Fotturen på mobil er eier-oppgave (#81).

### Prompts og KI-styring
> Run the bmad-build-auto skill for Story 4.7: The assessor's demo flow end to end, and the Epic 4 README (sprint key 4-7-the-assessor-s-demo-flow-end-to-end-and-the-epic-4-readme in sprint/sprint-status.yaml, story text in docs/epics.md).

- Kodegjennomgangen (Blind Hunter og Edge Case Hunter, 25 funn) ga 4 rettinger: en teller som aldri kunne feile ble fjernet og testen kjører nå i én sammenhengende økt, `holdGate` sjekker at porten åpnes, to tester fikk lengre tidsgrense, og `STOPP`-overskriften matches eksakt. 21 funn er avvist med begrunnelse i spec-ens triage-logg.
- Feil i KI-skrevet kode funnet underveis: testen klikket «Start kurset» før siden var hydrert, klikket «Ferdig» to ganger uten å vente på navigasjon, og DEMO-merket traff gamle elementer etter klientnavigasjon.

### Resultat
- Nytt: `web/e2e/demo-flow.spec.ts` (3 tester). Endret: `web/e2e/screenshot.spec.ts`, `README.md`, `docs/skjermbilder/felthjelper-{advarsel,hard-stopp}.png`, `sprint/spec-4-7-…md`, `sprint/sprint-status.yaml` (Story 4.7 og Epic 4 `done`).
- Commits: `5eeec1b`, `8458a66`, `49cfa40`.
- Sjekker: `web/` lint, format:check, tsc, `npm test` (339 grønne), `npx playwright test` (150 grønne, 6 hoppet over). `api/` ruff, ruff format, pytest (507 grønne).
- Ikke verifisert: `docker compose up` (Docker er ikke installert, #29), og mobiltest (#81).

### Åpne punkter
- #81 Story 4.7: Gå gjennom demo-flyten på mobil én gang (needs-owner).
