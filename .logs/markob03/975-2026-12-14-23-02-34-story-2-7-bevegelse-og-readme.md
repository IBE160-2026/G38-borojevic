# Story 2.7: Bevegelse i kurset og README for Epic 2

## 2026-12-14 kl. 23:02 — markob03

### Oppgave
Kjør `bmad-build-auto` for Story 2.7 (Moving through the course, and the Epic 2 README): delt bevegelse i `web/lib/motion/`, bevegelse mellom startside, innhold og steg, redusert bevegelse, og README for Epic 2 med skjermbilder.

### Plan
- Spesifikasjon: [sprint/spec-2-7-moving-through-the-course-and-the-epic-2-readme.md](../../sprint/spec-2-7-moving-through-the-course-and-the-epic-2-readme.md).
- `lib/motion` med tidsverdier (zoom og fyll 500 ms, små endringer 200 ms, ease-out) og hjelper for redusert bevegelse. CSS leser samme verdier fra `--motion-*`, og en test holder dem like.
- Bare CSS: stubben zoomer inn og listen glir opp på `/kurs`, illustrasjonen vokser og ringen lyser opp på et steg, og «Ferdig, neste ring» fyller ringen, gjør neste ring oker og tegner haken.
- Redusert bevegelse: ingen animasjon eller overgang, samme sluttilstand. Playwright sjekker med `reducedMotion: 'reduce'`.
- README: Kurset, `content/course`-formatet, validatoren (`uv run pytest`), mappestruktur og to skjermbilder.
- Eierens gjennomgang på mobil er et eget `needs-owner`-issue.

### Prompts og KI-styring
> Run the bmad-build-auto skill for Story 2.7: Moving through the course, and the Epic 2 README (sprint key 2-7-moving-through-the-course-and-the-epic-2-readme in sprint/sprint-status.yaml, story text in docs/epics.md).

Rettet etter kodegjennomgangen (4 lag):
- Redusert bevegelse viste fortsatt to «før»-bilder før sluttilstanden. Rettet: `ProgressStump` hopper over dem når `prefers-reduced-motion` er satt.
- Ingen test for `enterFrom` og for utløpet av «nettopp ferdig»-notatet. Lagt til i `tests/ui.test.tsx` og `tests/motion.test.ts`.
- `animation-fill-mode: both` beholdt `transform: scale(1)`. Byttet til `backwards`.
- Død kode i skjermbildeskriptet fjernet.
- Eget funn under arbeidet: ringen ble hengende som «current» fordi `requestAnimationFrame` ble avbrutt i effektens opprydding (også av Strict Mode i dev). Rammene avbrytes ikke lenger.
- Commit-linjen: arbeidsflyten ber om `Claude Opus 5.5`, men økten kjørte på Sonnet 5.5, så commitene har `Co-Authored-By: Claude Sonnet 5.5`.

### Resultat
- Commits på `story/2.7-moving-through-course`: arbeidet («Story 2.7: Bevegelse i kurset, lib/motion og README for Epic 2»), rettinger og sprint-status («Story 2.7: Rettinger etter kodegjennomgang …»).
- Nytt: `web/lib/motion/`, `web/e2e/motion.spec.ts`, `web/tests/motion.test.ts`, `docs/skjermbilder/kurs-innhold.png` og `kurs-steg.png`. Endret: `globals.css`, `Stump`, `ProgressStump`, `IconBadge`, `ContentsList`, `CourseOverview`, `CourseStep`, `StepFinish`, steg-siden, `README.md`, `screenshot.spec.ts` og `progress.spec.ts` (90 s tidsgrense, siden kurset nå har 13 steg).
- Sjekker: `web` lint, format:check, `npm test` (235), `npm run build` og Playwright (hele suiten 108 bestått og 2 hoppet over før rettingene, én 13-stegs test gikk ut på tid under last og passerte alene. Etter rettingene bestod `motion`, `progress`, `stump` og `landing`: 61). `api` ruff, ruff format og pytest (325) grønne. Docker ikke brukt.
- Epic 2 og Story 2.7 satt til `done` i `sprint/sprint-status.yaml`.
- Utsatt fra gjennomgangen: å åpne et allerede ferdig steg lyser ikke opp ringen, bare det nåværende steget gjør det (lav, i spesifikasjonens `deferred`).

### Åpne punkter
- #60 Eieren går gjennom hele kurset på mobil én gang (`needs-owner`).
- Utsatt (lav): ring lyser ikke opp når et ferdig steg åpnes igjen. Står i spesifikasjonen, ikke som eget issue.
