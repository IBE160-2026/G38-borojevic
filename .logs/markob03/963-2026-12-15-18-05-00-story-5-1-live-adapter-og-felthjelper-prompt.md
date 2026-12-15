# Story 5.1: Live adapter og Felthjelper-prompt

## 2026-12-15 kl. 18:05 — markob03

### Oppgave
Kjør `bmad-build-auto` for Story 5.1: live OpenRouter-adapter, Felthjelper-prompten og serverside bildevalidering, slik at live-modus gir et ekte svar gjennom samme sikkerhetsløype som demo.

### Plan
- Spec: `sprint/spec-5-1-live-adapter-and-the-field-helper-prompt.md`.
- Modellfabrikk i `api/app/ai` (zdr, data_collection deny, require_parameters), `OpenRouterAdapter` bak `AdvisorPort`, prompt `field-helper.v1.md` (bokmål, uten tallgrenser), `core/images.py` (JPEG, Exif/XMP, 8 MB).
- Tester med pydantic-ai `FunctionModel`, aldri live API.

### Prompts og KI-styring
> Run the bmad-build-auto skill for Story 5.1: Live adapter and the Field Helper prompt (sprint key 5-1-live-adapter-and-the-field-helper-prompt in sprint/sprint-status.yaml, story text in docs/epics.md).

- Kodegjennomgang (Blind Hunter og Edge Case Hunter) fant feil i den KI-genererte koden: byggefeil utenfor try (500 i stedet for 502), `</plan>` kunne lukke databloken, bildet ble dekodet flere ganger, avhengigheten var ikke pinnet, settings-cache lekket mellom tester. Alt rettet. Jeg fjernet også «kantvegetasjon» fra prompten fordi begrepet ikke står i `docs/kilder.md`.
- Avvist: metadata i andre segmenter enn APP1 Exif/XMP (utenfor spec, nettleseren re-enkoder i 5.2) og flere spekulative funn. Se triage-loggen i spec-fila.

### Resultat
- Commits på `story/5.1-live-adapter-prompt`: implementasjon og rettinger etter gjennomgang. `advisor/live.py` er slettet; `web/lib/api/*` regenerert.
- Sjekker: `ruff check`, `ruff format --check`, `pytest` (536 grønne); web `lint`, `format:check`, `test` (339 grønne).
- Ikke gjort: ekte live-kall, som krever nøkkel.

### Åpne punkter
- #83: eieren kjører én live sjekk med ekte nøkkel og testbilde og noterer modell og utfall i PR-en.
