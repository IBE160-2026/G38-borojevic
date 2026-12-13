# Felleklar (G38)

Gruppeprosjekt i **IBE160 Programmering med KI** ved Høgskolen i Molde, høsten 2026 (15 studiepoeng).

Felleklar er en nettapp for privatpersoner som skal felle et tre i hagen med motorsag. Appen har tre deler:

1. **Kurs:** korte steg som tas i rekkefølge, blant annet om verneutstyr, motorsagen, drivstoff, fallretning og fallsone, fellekuttet og når man skal stoppe og be om hjelp. Hvert steg har kilde.
2. **Quiz:** 20 spørsmål. 19 riktige låser opp felthjelperen.
3. **Felthjelper:** brukeren sender bilder av treet og beskriver planen. En KI stiller spørsmål, peker på risiko og gjentar planen. Faste regler i koden gir varsler og stopp (for eksempel strømledning, hengetre og store trær). Felthjelperen godkjenner aldri en felling.

Uten KI-nøkkel kjører felthjelperen i **Demo-modus** med ferdige testscenarioer, så hele appen kan prøves uten konto eller nøkkel.

## Status

Planleggingen er ferdig: brief, domeneresearch, PRD, UX, arkitektur og [epics og stories](docs/epics.md) (6 epics, 33 stories). Neste steg er sprintplanlegging, deretter koden, én story om gangen.

## Kjøre appen

Kommer med første story. Planen (se [arkitekturen](docs/architecture/ARCHITECTURE-SPINE.md#structural-seed)):

- Hovedvei: `docker compose up`, deretter http://localhost:3000.
- Uten Docker: `npm run dev` i `web/` og `uv run fastapi dev` i `api/`.
- Forutsetninger: Node.js 24, Python 3.12 og uv, eller bare Docker.
- KI-nøkkel er valgfri. Uten `OPENROUTER_API_KEY` i `.env` starter appen i Demo-modus.

Denne delen fylles ut med eksakte kommandoer, miljøvariabler og testkommandoer når koden finnes (#22).

## Dokumentasjon

| Hva | Hvor |
|---|---|
| Product brief | [docs/brief.md](docs/brief.md), [tillegg](docs/brief-addendum.md) |
| Domeneresearch og kilder | [docs/research/](docs/research/), [docs/kilder.md](docs/kilder.md) |
| PRD (krav FR-1 til FR-18) | [docs/prd.md](docs/prd.md), [tillegg](docs/prd-addendum.md) |
| UX | [docs/ux/DESIGN.md](docs/ux/DESIGN.md), [docs/ux/EXPERIENCE.md](docs/ux/EXPERIENCE.md), [konsepter](docs/ux-konsepter/) |
| Arkitektur | [docs/architecture/ARCHITECTURE-SPINE.md](docs/architecture/ARCHITECTURE-SPINE.md), [forklart for sensor](docs/architecture/architecture-explained.md) |
| Epics og stories (byggeplanen) | [docs/epics.md](docs/epics.md) |
| Kvalitetssikring av fagstoff og KI-svar | [docs/kvalitetssikring.md](docs/kvalitetssikring.md) |
| Beslutninger og gjennomganger | [docs/prosess/](docs/prosess/README.md) |
| Leveransekrav for del 1 | [docs/leveransekrav.md](docs/leveransekrav.md) |

## Slik bruker vi KI

- Planleggingen følger BMad-metoden med Claude Code. Hvert dokument har en beslutningslogg og uavhengige gjennomganger, og eieren bestemmer hva som tas inn ([docs/prosess/](docs/prosess/README.md)).
- Hver arbeidsøkt logges i `.logs/markob03/` med oppgave, plan, resultat, viktige prompts og åpne punkter.
- Åpne punkter føres som [GitHub Issues](https://github.com/IBE160-2026/G38-borojevic/issues).
- Hver story får sin egen branch og pull request, med kodegjennomgang i PR-en.

## Medlemmer

- Marko Borojevic
