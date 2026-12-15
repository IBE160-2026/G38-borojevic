# Story 6.3: README og opprydding i repoet

## 2026-12-15 kl. 17:40 — markob03

### Oppgave
Kjør `bmad-build-auto` for Story 6.3: README testet på en ren maskin og repoet ryddet. Quiz-delen av README (flyttet fra Story 3.7) skal med.

### Plan
- Spec: `sprint/spec-6-3-readme-tested-on-a-clean-machine-and-the-repo-cleaned-up.md`.
- Oppdatere README til alle DR4-delene og Quizen, flytte skjermbildene til `docs/screenshots/` og lage quizbildene.
- Søke etter hemmeligheter og byggefiler i treet og historikken, fjerne fremmede filer.
- Gå gjennom åpne issues.
- Testen på en ren maskin kan ikke gjøres av en agent: lage sjekkliste og eier-issue.

### Prompts og KI-styring
- Oppstart: «Run the bmad-build-auto skill for Story 6.3: README tested on a clean machine, and the repo cleaned up».
- Kodegjennomgang (Blind Hunter og Edge Case Hunter) ga 17 funn. Fire ble rettet: README sa at Compose sender begge `web`-variablene, men `docker-compose.yml` sender bare `API_INTERNAL_URL`; quizeksempelet hadde to alternativer mot kravet 3–4; manglende eksempel på `order`; manglende versjonskolonne i sjekklista. Resten er avvist med grunn i spec-ens triage-logg.
- KI-feil funnet i egen tekst: README-utkastet sa at `pytest` sjekker at svaret står i kursteksten. Validatoren sjekker det ikke, og teksten ble rettet til det den faktisk sjekker.

### Resultat
- README: ny status, tabell over miljøvariabler, Quiz-seksjon med to skjermbilder og oppskrift på nytt spørsmål, nye rader i testtabellen, ny mappestruktur, lenker til sjekkliste og skjermbilder.
- `docs/skjermbilder/` flyttet til `docs/screenshots/`. `web/e2e/screenshot.spec.ts` skriver dit og lager `quiz-sporsmal.png` og `quiz-resultat.png`.
- `.docs/planning-artifacts/architecture/technology.md` fjernet (beskriver en annen nettside).
- Søk: ingen nøkkelmønstre (`sk-or-v1-`, `sk-ant-api`, `ghp_`) i treet eller i `git log --all`, ingen `.env` i historikken bortsett fra `.env.example`, ingen sporede byggemapper.
- `docs/ren-maskin-test.md` (sjekkliste og status) og `docs/leveransekrav.md` rad 6 og 7 oppdatert.
- Issues: etiketten `kjent-etter-levering` med en linje om hvorfor på #72, #34, #27, #25, #15 og #13. Ingen issues lukket.
- Sjekker: `npm run lint`, `format:check`, `npm test` (368), `npm run test:e2e` (160 bestått, 7 hoppet over), `uv run ruff check`, `ruff format --check`, `uv run pytest` (565 bestått, 1 xfail). Alle grønne.
- Tørrkjøring uten Docker på en fersk klone av `main` (ikke en ren maskin): `npm ci`, `uv run fastapi dev`, `npm run dev`, `/api/health` ga `{"status":"ok"}` gjennom `web`, og `/felthjelper` ga 200.
- Commits på `story/6.3-readme-clean-repo`.

### Åpne punkter
- #95: eieren følger README ordrett på en ren maskin, med og uten Docker (sjekkliste i `docs/ren-maskin-test.md`).
- #96: eieren går gjennom `needs-owner`-issuene etter telefontestene og live-kjøringen og lukker eller merker dem.
- #29: Docker-veien er bare kjørt i CI (kommentar lagt til).
