# Story 4.2: Sikkerhetsregler avgjør advarsler og harde stopp

## 2026-12-15 kl. 03:43 — markob03

### Oppgave
Kjør `bmad-build-auto` for Story 4.2: faste regler i kode (ikke KI-en) avgjør Warnings og Hard Stops. Ingen rute eller adapter (Story 4.3).

### Plan
- Spec: `sprint/spec-4-2-safety-rules-decide-warnings-and-hard-stops.md` (fra en tidligere avbrutt kjøring, status `ready-for-dev`).
- `core/text.normalize`, `safety/{facts,rules,guard,precheck,postprocess}`, `content/safety/*.json`, tester per matriserad.

### Prompts og KI-styring
> Run the bmad-build-auto skill for Story 4.2: Safety rules decide Warnings and Hard Stops (sprint key 4-2-safety-rules-decide-warnings-and-hard-stops …)

- Implementeringsagenten lot `planRecap` være tom ved diameter-først, mot matrisen i spec. Rettet til ask-diameter-teksten og testen oppdatert.
- Kodegjennomgangen (Blind Hunter og Edge Case Hunter) ga ett patch-funn (tomme fraser matcher alt), rettet. Tre funn er utsatt (#72).
- Commit-attribusjon: Co-Authored-By nevner Claude Sonnet 5.5 (den faktiske modellen), ikke Opus 5.5 som workflowen sier.

### Resultat
- Commits: 5df67cc (implementasjon), f26b3cf (rettinger og spec ferdig), pluss sprint-status og logg.
- `uv run ruff check`, `ruff format --check`, `pytest` i `api/`: grønt, 439 tester. `web/` finnes ikke.
- Kommentar på #13 om midlertidig regel ble lagt av implementeringsagenten.

### Åpne punkter
- #71 (needs-owner): se over sikkerhetstekster og frase-lister.
- #72: utsatte funn fra gjennomgangen (saw-forhåndssjekk, isOak-merge, nullbredde-tegn).
