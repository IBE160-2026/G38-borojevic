# Story 3.2: Kurset ferdig åpner barken

## 2026-12-14 kl. 23:37 — markob03

### Oppgave
Kjør `bmad-build-auto` for Story 3.2: når alle kurssteg er fullført åpnes `/quiz` (S3), ellers vises låst tilstand. Barkraden i innholdslista og «Quiz» i toppmenyen følger `quizUnlocked` (FR-3, UX-DR15, UX-DR30, DR3).

### Plan
- Spec: [spec-3-2-course-complete-opens-the-bark.md](../../sprint/spec-3-2-course-complete-opens-the-bark.md).
- Siste «Ferdig» går til `/quiz`; ny rute `/quiz` med `QuizEntry` (S3 eller `LockState`).
- `Stump` får `quiz.status = "open"` med 20 barksegmenter; `ProgressStump` setter den fra `quizUnlocked`.
- Barkrad «Barken: quizen» i `ContentsList`; `Quiz` i toppmenyen med hengelås mens det er låst.
- Enhetstester, e2e-tester (ny `quiz.spec.ts`), kodegjennomgang med Blind Hunter og Edge Case Hunter.

### Prompts og KI-styring
> Run the bmad-build-auto skill for Story 3.2: Course complete opens the bark (sprint key 3-2-course-complete-opens-the-bark in sprint/sprint-status.yaml, story text in docs/epics.md).

- Kodegjennomgangen fant to feil i KI-skrevet kode, begge rettet: en testtittel som ikke lenger stemte med påstanden (`/kurs` → `/quiz`), og en stilkonstant delt via en klientmodul (flyttet til `nav.ts`).
- Gjennomgangen ba om å gjøre «Start quizen» uvirksom til Story 3.3 og å knytte 20 segmenter til spørsmålsantallet. Ikke gjort: knappen kobles i 3.3, og `lib/quiz` finnes ikke ennå.
- Implementasjonen ble gjort direkte i hovedøkta, ikke av en egen implementasjons-subagent (steg 3). Gjennomgangslagene kjørte som subagenter.

### Resultat
- Endret: `web/features/course/{StepFinish,ContentsList}.tsx`, `web/components/stump/{Stump,ProgressStump}.tsx`, `web/components/layout/{nav.ts,TopNav.tsx,AppShell.tsx,QuizNavLink.tsx}`. Nytt: `web/features/quiz/QuizEntry.tsx`, `web/app/quiz/page.tsx`, `web/e2e/quiz.spec.ts`. Tester oppdatert i `web/tests/ui.test.tsx` og `web/e2e/*`.
- Commits på `story/3.2-course-complete-bark`: start, implementasjon, rettinger etter gjennomgang.
- Sjekker: `npm run lint`, `format:check`, `npm test` (259 grønne), `tsc --noEmit`, `npx playwright test` (97 grønne); `uv run ruff check`, `ruff format --check`, `uv run pytest` (364 grønne). Docker ikke brukt.
- Gjennomgang: 2 patcher, 1 utsatt, resten avvist med begrunnelse i spec-ens triagelogg.

### Åpne punkter
- «Start quizen» har ingen handling før Story 3.3 bygger forsøket (føres i spec-ens `deferred`, ikke eget issue).
