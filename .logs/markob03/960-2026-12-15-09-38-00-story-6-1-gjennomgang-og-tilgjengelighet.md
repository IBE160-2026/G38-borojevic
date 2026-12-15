# Story 6.1: full gjennomgang og tilgjengelighetssjekk

## 2026-12-15 kl. 09:38 — markob03

### Oppgave
Kjør `bmad-build-auto` for Story 6.1 (full gjennomgang og tilgjengelighetssjekk, NFR7, NFR13, NFR16, UX-DR33, DR3). Gjør det en agent kan sjekke i nettleser, før resultatet inn i `docs/kvalitetssikring.md`, og lag eier-issues for det som krever telefon og VoiceOver.

### Plan
- Spec: `sprint/spec-6-1-full-walkthrough-and-accessibility-check.md`.
- SM-3-test av kildehenvisninger og forbudte fraser (vitest), nettleserrevisjon av S0–S12 på 360 px og 200 % tekst (Playwright), flere kontrastpar.
- Resultat og eierliste i `docs/kvalitetssikring.md`; issues #91 og #92 for telefon og VoiceOver.

### Prompts og KI-styring
- Bestilling: «Run the bmad-build-auto skill for Story 6.1: Full walkthrough and accessibility check».
- Kodegjennomgangen (Blind Hunter og Edge Case Hunter) fant 41 funn mot testene: boks-skygge godtatt som fokusring, Tab-løpet kuttet ved 60, «ikke» i forrige setning som ugyldiggjorde et krav, uløste `aria-labelledby`, en 200 %-sjekk som kunne bestå uten at teksten vokste. Rettet. Skjerpingen avdekket en ekte feil i appen (se Resultat).

### Resultat
- Nye: `web/tests/walkthrough-checks.test.ts`, `web/e2e/walkthrough.spec.ts`; utvidet `web/tests/tokens.test.ts` (24 kontrastpar).
- Funn i appen: ved 200 % tekst på 360 px rant quizens fremdriftsrad, svaralternativene og rekkefølgekortene over sideveis. Rettet i `web/features/quiz/QuizAttempt.tsx` og `QuestionView.tsx` (radene brytes).
- SM-3: 13 av 13 steg og 57 av 57 spørsmål har kjent kilde. Ingen tekst sier at brukeren er klar eller trygg.
- Kjørt: `npm run lint`, `format:check`, `npm test` (368 bestått), `playwright e2e/walkthrough.spec.ts` (3 bestått, gjentatt), quiz- og demo-flow-e2e etter layoutrettingen (én treg reload på tidsavbrudd under parallell last, bestått alene). Ingen api-kode endret.
- Resultat ført i `docs/kvalitetssikring.md`. PR mot `main` fra `story/6.1-walkthrough-accessibility-check`.

### Åpne punkter
- #91: gå gjennom UJ-1, UJ-2 og demo-flyten på telefon i fersk nettleser, og kontrast i dagslys.
- #92: VoiceOver og kun tastatur på hele appen; samler de åpne skjermlesertestene (#41, #45, #48, #50, #65, #67, #79).
- Bare Chromium ble sjekket, ikke Safari på iOS.
