# Story 4.6: advarsler og hard stopp på skjermen

## 2026-12-15 kl. 05:34 — markob03

### Oppgave
Kjør `bmad-build-auto` for Story 4.6 (sprint-nøkkel `4-6-warnings-and-hard-stops-on-screen`): Warnings skal stå synlig over svaret, og Hard Stops skal avslutte rådene tydelig (S10).

### Plan
- Spec: `sprint/spec-4-6-warnings-and-hard-stops-on-screen.md`.
- Advarselskort over svaret med «N advarsler · står her hele økta», union av Warning-koder holdt i `useCheckRun`.
- S10-skjerm for Hard Stop: stoppfarge, «STOPP», kors over stubbe, hver situasjon og henvisning i prioritert rekkefølge, «Ingen flere råd om denne fellingen.», bare «Avslutt økta» og én hjelpelenke.
- Viewport-meta `interactive-widget=resizes-content` så tastaturet ikke dekker sagstripa.

### Prompts og KI-styring
> Run the bmad-build-auto skill for Story 4.6: Warnings and Hard Stops on screen (sprint key 4-6-warnings-and-hard-stops-on-screen in sprint/sprint-status.yaml, story text in docs/epics.md).

- Kodegjennomgangen (Blind Hunter og Edge Case Hunter) fant at `AnswerView` hadde mistet vernet mot å vise svar ved siden av et Hard Stop, at fokus på S10 kunne la overskriften ligge utenfor skjermen, og at ukjent Hard Stop-kode og viewport-metaen ikke var testet. Alle fire er rettet. 11 funn er avvist med begrunnelse i spec-ens triage-logg.

### Resultat
- Nye og endrede filer: `web/features/field-helper/{SafetyScreens.tsx,AnswerView.tsx,DemoSession.tsx,checkRun.ts,useCheckRun.ts}`, `web/app/layout.tsx`, `web/tests/{safety-screens.test.tsx,risk-check.test.tsx}`, `web/e2e/risk-check.spec.ts`.
- Sjekker: `web/` lint, format:check, tsc, `npm test` (339 grønne), Playwright risk-check (8) og field-helper (til sammen 23 grønne før rettingene, 8 etter). `api/` ruff, ruff format og pytest (507 grønne).
- Sprint-status: Story 4.6 satt til `done`.

### Åpne punkter
- #78 Story 4.6: Test at tastaturet ikke dekker sagstripa på mobil (needs-owner).
- #79 Story 4.6: Test advarselskort og hard stopp med skjermleser (needs-owner).
