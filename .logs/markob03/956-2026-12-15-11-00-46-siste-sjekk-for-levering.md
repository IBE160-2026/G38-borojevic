# Siste sjekk før levering

## 2026-12-15 kl. 11:00 — markob03

### Oppgave
Sjekke at appen faktisk kjører, og så gjøre så mye som mulig av de manuelle sjekkene i de åpne issuene før fristen kl. 15:00.

### Plan
- Starte appen uten Docker og kjøre røyktesten, pytest og vitest.
- Avklare med eieren: live-modus, 113 (#56), «godkjent» i kildelisten og telefontestene.
- Serve en produksjonsbygd app på nettverket så eieren kan teste på telefon.
- Selv: axe-sjekk av alle skjermene, førstegjennomgang av innholdet, README for Demo-modus, fersk klone med tom hjemmemappe (#95).
- Alt på branch `fix/siste-sjekk-for-levering`, PR #99.

### Prompts og KI-styring
- > okey but the application is done and can be runned?
- > okey, lets lets do the manual checking and try to fix as much as possible before 15
- Eierens valg (spørsmål fra KI-en): appen leveres i Demo-modus; 113 legges inn med kilde; «godkjent» i SK-utgiveren beholdes som sitat; eieren tar telefon- og VoiceOver-testene selv.
- Funn: den lokale `.env` hadde nøkkel, men ingen modell. Da kjører appen i live-modus uten modell, og felthjelperen svarer «Ingen AI-modell er satt opp». Røyktesten feilet til `api` ble startet med tom nøkkel. Ikke en feil i koden, men README sier det nå.
- KI-en rettet egne feil: `(HN-113, #56)` i kursplanen brøt planparseren (sju tester feilet), og første retting av `q-regler-004` antydet at andre kommuner bruker Bærums datoer. Begge står i kodegjennomgangen på PR #99.

### Resultat
- PR #99 (`fix/siste-sjekk-for-levering`), commits 37aecda, 89844d2, 59b014d, 83d9ac3, adae37c, 140586b:
  - Ring 10 nevner 113 og 116 117, ny kilde HN-113 (Helsenorge). Closes #56.
  - `web/e2e/axe.spec.ts` (axe-core): fant at sagstripa lå utenfor alle landemerker. Rettet i `SawOffStrip.tsx`. Ingen brudd etterpå.
  - Innhold: `q-regler-004` («bare Bærum»), kjønnsnøytral nabo, tittelen på `HOLLOW_OAK`, flere fraser i `saw-running-phrases.json` og `forbidden-phrases.json`. Beskrevet i `docs/kvalitetssikring.md`.
  - README og `docs/avvik.md`: leveres i Demo-modus, live ikke verifisert.
  - Fersk klone med tom `HOME`: `npm test` feilet i 4 av 16 filer før `dev`/`build`. Rettet med `pretest`. Står i `docs/ren-maskin-test.md`.
- Tester: pytest 577 bestått (1 xfail), vitest 368, e2e 165 bestått (én ustabil 404-test, grønn 11 av 11 ganger alene), røyktest grønn, Docker-sjekken på PR #99 grønn.
- Issues #69, #83, #85, #87, #88 merket `kjent-etter-levering` med kommentar.

### Åpne punkter
- Telefon- og VoiceOver-testene (#91, #92 med flere): eieren holder på.
- #95: ren maskin uten Docker (eieren vil prøve i en annen brukerkonto). E2e fra den ferske klonen er ikke kjørt.
- Eieren godkjenner innholdsgjennomgangen (#46, #52, #55, #62, #71, #74) og de tre små punktene om demosvarene i `docs/kvalitetssikring.md`.
- PR #99 skal merges, og #96 (rydde issues) gjøres til slutt.
