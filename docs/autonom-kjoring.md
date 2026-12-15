# Autonom kjøring av epics og stories

Hvordan Felleklar bygges story for story uten menneske i loopen, og hva som må være på plass før det starter.

## Slik virker det

```
/goal (orkestrator, én økt)
  └─ scripts/autonom/kjor-story.sh --neste          én gang per story, i rekkefølge
       └─ claude -p "Run the bmad-build-auto skill …"   egen prosess = ny kontekst
            ├─ før: branch story/<X.Y>-<navn>, sprint-status in-progress, les #25
            ├─ bmad-build-auto: spec → implementering (subagent) → 4 reviewere (subagenter) → commit
            └─ etter: lint og tester, sprint-status done, sesjonslogg, push, PR, PR-kommentar
       └─ skriptet sjekker PR-en og merger den
```

- **Hver story kjører i en egen Claude-prosess.** `bmad-build-auto` må kunne starte egne subagenter, og en subagent kan ikke starte subagenter. Derfor starter skriptet `claude -p` i stedet for at orkestratoren bruker en subagent.
- **Stegene før og etter** ligger i `_bmad/custom/bmad-build-auto.toml`: branch, sprint-status, sesjonslogg, PR, kommentar med kodegjennomgangen. Selve `bmad-build-auto` gjør bare spec, kode, gjennomgang og lokal commit.
- **Merging** gjøres bare av skriptet. Det sjekker først at PR-en er åpen mot `main`, kommer fra `story/<X.Y>-*`, har kommentaren med gjennomgangen og at sprint-status på branchen sier `done`. Agentene har `gh pr merge` i deny-lista.
- **Repoet er BMad-prosjektroten.** `_bmad/` og `.claude/skills/` ligger i repoet. Planleggingsdokumentene leses fra `docs/`, og story-spesifikasjoner, epic-kontekst og `sprint-status.yaml` ligger i `sprint/`.
- **Logger** fra hver story-prosess ligger i `.autonom/` (gitignorert).

## Sjekkliste før start

### Docker er ikke installert på utviklingsmaskina

Maskina kjører macOS 12.7.6, og Docker Desktop krever macOS 14. Docker er derfor ikke et krav før kjøringen. Agentene bygger og tester uten Docker (`npm run dev` i `web/`, `uv run fastapi dev` i `api/`, AR2). De skriver `docker-compose.yml` og Dockerfilene, men kjører dem ikke. Kriterier som krever `docker compose up` føres i #29 og testes på en maskin med Docker før levering, sammen med testen på ren maskin i Story 6.3.

### Gjort (PR for `docs/autonom-kjoring`)

- [x] uv 0.13.15 og Python 3.12.16 (`uv python install 3.12`)
- [x] `docs/sprint-planning` merget (PR #26)
- [x] `_bmad/`, `.claude/skills/` og `.claude/agents/` kopiert inn i repoet, med stier i `_bmad/custom/config.toml`
- [x] `sprint/sprint-status.yaml` flyttet inn i repoet
- [x] Tillatelser og deny-regler i `.claude/settings.local.json` (gitignorert, ligger bare lokalt)
- [x] `scripts/autonom/kjor-story.sh` testet med falsk `claude` og `gh` (blocked, done, manglende nøkkel, ukjent nøkkel)

### Må gjøres av eieren

- [ ] **Start Claude Code i `G38-borojevic/`**, ikke i mappa over. (PR #28 for `docs/autonom-kjoring` er merget.)
- [ ] **Avklar innholdsissuene** som Story 2.1 og 4.1 bygger på: #7, #8, #9, #16 (kilder), #10, #12 (testscenarioer), #18 (kilde eller fjern). #14 er avklart 2026-12-13: Epic 5 er med i slank form (skjema, ett bilde, ett svar), se [endringsforslaget](sprint-change-proposal-2026-12-13.md).
- [ ] **Før Epic 5:** `OPENROUTER_API_KEY` i `.env` og OpenRouter-kontoen satt til «ZDR only» med kredittgrense USD 10. Skriptet stopper før Story 5.1 hvis nøkkelen mangler.
- [ ] Sjekk at Claude-abonnementet tåler en lang kjøring: 31 stories × (1 implementering + 4 reviewere).

### Tas etterpå (lages som issues med etiketten `needs-owner`)

Kriterier bare eieren kan oppfylle stopper ikke kjøringen. Agenten lager en issue for hvert av dem:

- Kurset og quizen gjennomgått på telefon (Story 2.7, 3.7), UJ-1 og UJ-2 og tilgjengelighetssjekk (6.1)
- Innhold kontrollert mot kildene (NFR9), avkrysningene i eval-rapporten (5.3)
- README testet på en ren maskin, skjermbilder eller video (6.3)
- `docker compose up` testet på en maskin med Docker (Story 1.1, 5.3): samles i #29
- Testscenario-bilder som ikke kan tegnes som SVG

## Kommandoen

### Anbefalt: skriptet uten orkestrator-økt (`kjor-alle.sh`)

En `/goal`-økt stopper når Claude-kvoten er brukt opp, og kan ikke vekke seg selv igjen. `scripts/autonom/kjor-alle.sh` gjør jobben til orkestratoren som et vanlig skall-skript: det kjører `kjor-story.sh --neste` én story om gangen. Når en story-prosess stopper fordi kvoten er brukt opp, venter skriptet, sjekker hvert 15. minutt med et lite `claude -p`-kall, og kjører samme story videre fra `story/X.Y-*`-branchen. Alle andre utfall følger stoppreglene under.

Start fra `G38-borojevic/`, på `main` eller en `story/X.Y-*`-branch:

```
cp scripts/autonom/kjor-alle.sh .autonom/ && nohup caffeinate -i .autonom/kjor-alle.sh >/dev/null 2>&1 &
tail -f .autonom/kjor-alle.log
```

- Kopien i `.autonom/` (gitignorert) gjør at skriptet ikke endres mens branchene byttes.
- `caffeinate -i` holder Macen våken. Maskina må stå på med strøm og lokket oppe.
- Stopp pent mellom to stories: `touch .autonom/STOPP`.
- macOS-varsel når en story er merget, når kvoten er brukt opp og når kjøringen stopper.
- Grenser: `AUTONOM_VENT_SEK` (900), `AUTONOM_MAKS_VENT_SEK` (36000 per story), `AUTONOM_MAKS_FORSOK` (6 kvotestopp per story).

### Alternativ: `/goal` i en Claude-økt

Start Claude Code i `G38-borojevic/` og lim inn:

```
/goal Bygg alle stories i sprint/sprint-status.yaml. Følg docs/autonom-kjoring.md.
Kjør `scripts/autonom/kjor-story.sh --neste` i bakgrunnen (run_in_background) og vent til den er ferdig, én story om gangen, aldri to samtidig.
Les siste linje:
- «AUTONOM-RESULTAT: done … (merget)»: kjør neste story.
- «AUTONOM-RESULTAT: ferdig»: målet er nådd.
- «AUTONOM-RESULTAT: blocked …» eller exit-kode ulik 0: stopp hele kjøringen og rapporter grunnen, loggfila i .autonom/ og issue-nummeret.
Gjør aldri story-arbeid selv, og merge aldri selv: skriptet gjør det.
Etter hver epic: skriv én linje om status (stories done, PR-er, nye needs-owner-issues).
Til slutt: list alle åpne issues med etiketten needs-owner og autonom-blokkert.
Målet er nådd når alle stories er done og merget til main, eller når kjøringen har stoppet på en stoppregel og grunnen er rapportert.
```

## Stoppregler

- En story ender `blocked` → hele kjøringen stopper. Senere stories bygger på tidligere, så det er ikke trygt å hoppe over.
- Epic 5 uten `OPENROUTER_API_KEY` → stopp før Story 5.1.
- Agentene endrer aldri akseptansekriterier eller `<intent-contract>` for å få noe til å passere, leser aldri `.env`, force-pusher aldri og pusher aldri til `main`.
- Retrospektivene er `optional` og kjøres ikke automatisk.

## Fortsette etter en stopp

1. Les issuen `Story <X.Y> blokkert: …` og loggen i `.autonom/`.
2. Rett årsaken (avklar issuen, oppdater spec-en i `sprint/` eller planen i `docs/`).
3. Står du på `story/<X.Y>-*`, kjører skriptet samme story videre. `bmad-build-auto` fortsetter fra statusen i spec-fila.
4. Start `/goal` på nytt.

Kjør én story for hånd, uten merge: `AUTONOM_INGEN_MERGE=1 scripts/autonom/kjor-story.sh --neste`.
