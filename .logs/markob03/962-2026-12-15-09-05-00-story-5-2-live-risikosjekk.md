# Story 5.2: Live risikosjekk med ett bilde, skjema og plan

## 2026-12-15 kl. 09:05 — markob03

### Oppgave
Kjøre `bmad-build-auto` for Story 5.2 (sprint-nøkkel `5-2-the-live-risk-check-one-photo-the-form-and-the-plan`): brukeren fyller ut skjemaet, legger til ett bilde og skriver planen, og Felthjelperen svarer om den faktiske situasjonen. Dekker FR-11, FR-12, NFR1, NFR2, AR16 (nettleser), UX-DR19, UX-DR20, UX-DR22, DR3.

### Plan
- Spec: `sprint/spec-5-2-the-live-risk-check-one-photo-the-form-and-the-plan.md`.
- Personvernteksten i `content/safety/privacy-notice.json` med loader og skjema.
- `web/lib/images/`: avkoding med `createImageBitmap(..., { imageOrientation: "from-image" })`, ny JPEG via canvas (maks 1600 px, kvalitet 0,8), ingen råfil-fallback.
- Live S8 (`LiveSession`, `LivePhotoSlot`): personvernmerknad, redigerbart skjema, ett bilde, plan-felt, «Send» låst til diameter er fylt ut. S9/S10/feiltilstand gjenbrukes fra Epic 4.
- Tester: Vitest og Playwright (EXIF-fixture, mocket sjekk-rute).

### Prompts og KI-styring
- Invokasjon: «Run the bmad-build-auto skill for Story 5.2: The live risk check: one photo, the form and the plan (sprint key 5-2-… in sprint/sprint-status.yaml, story text in docs/epics.md).»
- Ingen endringer i spec underveis. Implementeringen ble gjort av en subagent som kun fikk spec-fila.
- Kodegjennomgang (Blind Hunter og Edge Case Hunter) fant tre ting i KI-generert kode som ble rettet: «Send» kunne gå mens bildet ble klargjort (bildet ble stille utelatt), en for stor base64-chunk (`String.fromCharCode(...)` med 32 768 argumenter) og en uannonsert «Gjør bildet klart …»-tekst. 22 funn ble avvist med begrunnelse i spec-fila.

### Resultat
- Commits på `story/5.2-live-risk-check`: `Story 5.2: Spec og epic-kontekst klar`, `Story 5.2: Live risikosjekk med ett bilde, skjema og plan`, `Story 5.2: Rettinger etter kodegjennomgang og spec ferdig`.
- Nye filer: `content/safety/privacy-notice.json`, `web/lib/images/`, `LiveSession.tsx`, `LivePhotoSlot.tsx`, `web/tests/live-risk-check.test.tsx`, `web/e2e/live-risk-check.spec.ts` og `web/e2e/fixtures/exif-rotated.jpg`. Endret: `RiskCheckForm.tsx`, `FieldHelper.tsx`, `checkRun.ts`, `web/lib/content/*`, `web/app/felthjelper/page.tsx`.
- Sjekker: `npm run lint`, `format:check`, `npm test` (352 bestått); Playwright full kjøring ved implementering (157 bestått, 6 hoppet over) og `live-risk-check` + `risk-check` etter rettinger (15 bestått); api `ruff check`, `ruff format --check`, `pytest` (536 bestått).
- Sprint-status: 5.2 satt til `done`.

### Åpne punkter
- #85 Story 5.2: Test bildevelgeren og tastaturet på mobil (needs-owner).
