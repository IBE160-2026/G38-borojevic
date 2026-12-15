# Story 4.4: Felthjelper-lås og sikkerhetsløype

## 2026-12-15 kl. 10:05 — markob03

### Oppgave
Kjør `bmad-build-auto` for Story 4.4 (sprint-nøkkel `4-4-field-helper-lock-and-the-safety-gate`): Felthjelperen skal være låst til quizen er bestått, og hver økt skal starte med en sikkerhetsløype (Safety Gate) der brukeren aktivt bekrefter at motorsagen er av.

### Plan
- Spec: `sprint/spec-4-4-field-helper-lock-and-the-safety-gate.md`.
- Ny side `/felthjelper`: lås (S6), sikkerhetsløype (S7) med holdering på 2 s, og en festet stripe «Motorsagen skal være AV · hele økta». Økta eier bekreftet-flagget og har ny `sessionId` hver gang.
- Innholdet til løypa ligger i `content/safety/safety-gate.json` og valideres ved bygg.
- Stumpens kjerne, toppmenyen, siste rad i Innhold og quiz-resultatet peker til siden.

### Prompts og KI-styring
- Bestilling: «Run the bmad-build-auto skill for Story 4.4: Field Helper lock and the Safety Gate (sprint key 4-4-field-helper-lock-and-the-safety-gate in sprint/sprint-status.yaml, story text in docs/epics.md).»
- Kodegjennomgang (Blind Hunter og Edge Case Hunter) fant tre ting som ble rettet:
  - Et fullt 2 s-hold som ble sluppet før neste bilde ble kastet. Nå bekrefter `end()` i det tilfellet.
  - «Halvveis.» ble bare lest opp én gang. Direkteregionen tømmes nå ved nytt forsøk.
  - Holdringen brukte rødt signal, men kriteriet sier sandfarget spor som fylles okergult. Rettet.
- Resten av funnene ble avvist med begrunnelse i spec-ens triage-logg.
- Beslutning: stripa legges som første barn i `<body>` via portal, fordi `sticky` inne i `<main>` rullet bort over bunnteksten.

### Resultat
- Commits på `story/4.4-field-helper-lock`: start, spec, implementasjon (`d243f6d`) og rettinger etter gjennomgang (`e3691e9`).
- Nytt: `content/safety/safety-gate.json`, `web/features/field-helper/*`, `web/app/felthjelper/page.tsx`, `web/lib/api/mode.ts`, `web/e2e/field-helper.spec.ts`, `web/tests/field-helper.test.tsx`.
- Endret: Stump, toppmeny, Innhold-lista, quiz-resultat, DemoBadge, innholdsinnlasting og tester.
- Sjekker: `web/` lint, format:check og `npm test` (309 bestått); `npx playwright test e2e/field-helper.spec.ts` (15 bestått); `api/` ruff check, ruff format --check og pytest (495 bestått).
- Ikke gjort: ikke testet på ekte telefon. Etter løypa viser økta bare stripa og «Økta er startet.» til Story 4.5.

### Åpne punkter
- Ingen.
