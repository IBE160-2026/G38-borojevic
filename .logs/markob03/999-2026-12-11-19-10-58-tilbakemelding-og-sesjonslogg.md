# Tilbakemelding og sesjonslogg

## 2026-12-11 kl. 19:10 — markob03

### Oppgave
Hente faglærers tilbakemelding på product brief (`docs/tilbakemelding-product-brief.md`) fra GitHub og gå gjennom den. Deretter sette opp sesjonslogging slik at hver økt dokumenteres, og sjekke at `issues.md` finnes.

### Plan
- `git pull` for å hente tilbakemeldingen.
- Oppsummere tilbakemeldingen og foreslå neste steg.
- Sjekke `CLAUDE.md` og `sesjonslogg`-skillen, og opprette `.logs/markob03/` med `issues.md`.

### Resultat
- `git pull` (ed54d7e → 27425a0) hentet `docs/tilbakemelding-product-brief.md`, `CLAUDE.md`, `.claude/skills/sesjonslogg/SKILL.md` og `.docs/planning-artifacts/architecture/technology.md`.
- Tilbakemelding: «Godt utgangspunkt med justeringer», vanskelighetsgrad middels. Hovedendringer: (1) faglig kvalitetssikring med kilder og gjennomgåer, (2) testbare KI-suksesskriterier med faste scenarioer, (3) kjøring uten egen API-nøkkel (`.env.example` + demomodus). Anbefalt byggerekkefølge: kurs → quiz → veileder → felthjelper.
- `CLAUDE.md`: lagt til at hver økt starter med å lese `issues.md` og nyeste loggfil (commit `3ff8f6f`, pushet til origin/main).
- Opprettet `.logs/markob03/issues.md` med åpne punkter fra tilbakemeldingen.
- Laget `CLAUDE.md` i foreldremappa `Prog. med KI/` (utenfor dette repoet). Den importerer `G38-borojevic/CLAUDE.md` og peker til `sesjonslogg`-skillen, slik at reglene også gjelder når Claude Code startes i foreldremappa.

### Åpne punkter
- Oppdatere `docs/brief.md`: avsnitt om faglig kvalitetssikring (kilder + hvem som går gjennom innholdet).
- Oppdatere `docs/brief.md`: testbare suksesskriterier for KI.
- Oppdatere `docs/brief.md`: kjøring uten nøkkel (`.env.example`, demomodus), personvern for bilder og byggerekkefølge.
- Avklare hvem som kan gjøre faglig gjennomgang, og hvilke kilder kursinnholdet skal bygge på.
- Lage 8–10 testscenarioer for felthjelperen med «skal inneholde / skal aldri inneholde».
- Lage PRD (`bmad-prd`) basert på oppdatert brief.
