---
epics: [1, 2, 3, 4, 5, 6]
date: 2026-12-15
verdict: accepted-with-open-items
criteria: declared
headless: true
---

# Retrospektiv for Felleklar, Epic 1–6

Én samlet retrospektiv for alle seks epics, skrevet 2026-12-15 før levering. Den følger metoden i `bmad-retrospective`: hvert funn har en kilde, tiltakene står i en tabell, og hver epic får en akseptbeslutning. Retrospektiven ble kjørt uten spørsmål til eieren (headless). Antakelsene står til slutt.

Kilder: specs og triagelogger i [sprint/](../../sprint/), [avvik.md](../avvik.md), [endringsforslaget](../sprint-change-proposal-2026-12-13.md), [kvalitetssikring.md](../kvalitetssikring.md), sesjonsloggene i [.logs/markob03/](../../.logs/markob03/), `git log`, kommentarene på de 49 mergede PR-ene og alle issues.

## Kort om omfanget

Epic-planen fra 2026-12-13 hadde 6 epics og 33 stories ([PR #24](https://github.com/IBE160-2026/G38-borojevic/pull/24)). Omfangsendringen samme kveld fjernet Story 3.6 og slo sammen Epic 5 fra fire til tre stories ([#14](https://github.com/IBE160-2026/G38-borojevic/issues/14), [PR #31](https://github.com/IBE160-2026/G38-borojevic/pull/31)). Reservekutt 1–3 fjernet Story 3.5 og 3.7 og bevegelsen i 4.7 ([PR #53](https://github.com/IBE160-2026/G38-borojevic/pull/53)). Igjen ble 29 stories, og alle står som `done` i [sprint-status.yaml](../../sprint/sprint-status.yaml). Det meste av arbeidet skjedde 13.–15. desember: `git log` viser 242 commits fra 11. til 15. desember, 230 av dem de tre siste dagene.

## Per epic: planlagt og levert

**Epic 1, grunnmuren (5 av 5 stories).** Oppstart med én kommando, kjøremodus og DEMO-merket, designtokens og app-skall, innholdsløpet med `/kilder` og startsiden. Story 1.1 og 1.2 ble bygget i samme PR ([PR #32](https://github.com/IBE160-2026/G38-borojevic/pull/32)) før den autonome loopen startet. Gjennomgangen av dem ble avbrutt før funnene ble triagert, og 1.2 har ingen spec-fil ([#34](https://github.com/IBE160-2026/G38-borojevic/issues/34)). Det er det eneste hullet i sporet av kodegjennomgang. Gjennomgangen ble gjort i ettertid samme dag som retrospektiven: seks funn ble rettet, blant dem at feilmeldinger kunne havne i loggen og at nøkkelen ble vist i klartekst når innstillingene ble skrevet ut ([PR #103](https://github.com/IBE160-2026/G38-borojevic/pull/103), gjennomgangen står på [PR #32](https://github.com/IBE160-2026/G38-borojevic/pull/32)).

**Epic 2, kurset (7 av 7).** Kursplan sjekket mot kildene, kurssteg med illustrasjon og nøkkeltall, fremdrift i nettleseren, stubben og alle 13 ringene. Reservekutt 5 (færre ringer) ble ikke tatt ([avvik.md §4](../avvik.md)). Eierens gjennomgang av tekst og illustrasjoner mot kildene står igjen ([#46](https://github.com/IBE160-2026/G38-borojevic/issues/46), [#52](https://github.com/IBE160-2026/G38-borojevic/issues/52), [#55](https://github.com/IBE160-2026/G38-borojevic/issues/55)).

**Epic 3, quizen (4 av 7 planlagte).** Spørsmålsbank med 57 spørsmål (52 flervalg, 5 rekkefølge), barken som åpnes, quizforsøket og resultatet med knuter og nytt forsøk. Story 3.5 (bildespørsmål), 3.6 (KI-omformulering) og 3.7 (bevegelse og dra-og-slipp) er kuttet. FR-5 er oppfylt med to spørsmålstyper. Eieren har ikke sjekket spørsmålene mot kildene ennå ([#62](https://github.com/IBE160-2026/G38-borojevic/issues/62)).

**Epic 4, felthjelperen i Demo-modus (7 av 7).** 15 testscenarioer, sikkerhetsregler i vanlig kode, demo-ruten, lås og sikkerhetsløype, risikoskjemaet, advarsler og hard stopp på skjermen og demo-flyten ende til ende. Bevegelsen i 4.7 er kuttet. Dette er epicen sensor kan prøve uten nøkkel.

**Epic 5, felthjelperen med ekte KI (3 av 3 etter omfangsendringen).** Live-adapter og prompt, live-sjekk med ett bilde, og evalverktøyet med porten. Koden er testet med falske KI-svar. Den er ikke kjørt mot ekte KI: scenarioene har ingen bilder ([#69](https://github.com/IBE160-2026/G38-borojevic/issues/69)), evalen er ikke kjørt ([#87](https://github.com/IBE160-2026/G38-borojevic/issues/87)), og porten i `api/tests/test_evals.py` er `xfail`. Eieren bestemte 2026-12-15 at appen leveres i Demo-modus (kutt 4 delvis tatt, [avvik.md §4](../avvik.md)).

**Epic 6, klar for sensur (3 av 3).** Full gjennomgang med automatiske tilgjengelighetstester og axe, avviksloggen og KI-bruken, README og opprydding. Det som krever eieren selv er ikke gjort ved skrivetidspunktet: mobilgjennomgangen ([#91](https://github.com/IBE160-2026/G38-borojevic/issues/91)), VoiceOver og bare tastatur ([#92](https://github.com/IBE160-2026/G38-borojevic/issues/92)) og README fulgt ordrett på en ren maskin ([#95](https://github.com/IBE160-2026/G38-borojevic/issues/95)).

## Funn på tvers

### Hva som virket i KI-styringen

- **Spec før kode.** Hver story fra 1.3 har en spec med akseptkriterier, verifisering og en triagelogg (`## Review Triage Log`). Triageloggene gjør at hvert funn kan spores til en avgjørelse: rettet, avvist med grunn eller utsatt. Kilde: [sprint/](../../sprint/).
- **Én økt per story i en loop.** [kjor-alle.sh](../../scripts/autonom/kjor-alle.sh) startet én Claude-økt per story og ventet når kvoten var brukt opp ([PR #33](https://github.com/IBE160-2026/G38-borojevic/pull/33), [logg 986](../../.logs/markob03/986-2026-12-13-22-10-00-autonom-loop.md)). 27 stories ble bygget slik fra 13. desember kl. 22 til 15. desember morgen, hver med egen branch og PR.
- **Gjennomgangen fant ekte feil.** Uavhengige KI-lag (Blind Hunter, Edge Case Hunter, og til og med Story 2.7 også Verification Gap og Intent Alignment) fant fra 15 til 57 funn per story der tallet er oppgitt. Eksempler med rettelse: dobbeltklikk på «Ferdig, neste ring» sendte brukeren feil vei ([PR #49](https://github.com/IBE160-2026/G38-borojevic/pull/49)), dobbelttrykk på «Svar» ga to svar ([PR #66](https://github.com/IBE160-2026/G38-borojevic/pull/66)), et Hard Stop med manglende demo-scenario ga 422 i stedet for stoppen ([PR #75](https://github.com/IBE160-2026/G38-borojevic/pull/75)), og «Send» kunne trykkes før bildet var klart, så forespørselen gikk uten bilde ([PR #86](https://github.com/IBE160-2026/G38-borojevic/pull/86)). I PR #86 står det at testene ikke hadde fanget noen av de tre feilene.
- **Eieren overstyrte KI-en på viktige valg.** Slank felthjelper i stedet for å droppe ekte KI ([logg 987](../../.logs/markob03/987-2026-12-13-22-02-11-slank-felthjelper.md)), kutt med en gang i stedet for etter Epic 3 ([logg 977](../../.logs/markob03/977-2026-12-14-17-33-07-kutt-for-tid.md)), og KI-en frarådet en dyrere modell som ville brukt opp kvoten raskere ([logg 976](../../.logs/markob03/976-2026-12-14-22-32-28-push-oftere.md)). Flere eksempler står i [prosess/README.md](README.md).

### Hvor KI-en tok feil, og hvordan det ble fanget

| Feil | Fanget av | Kilde |
|---|---|---|
| Kursplanen hadde påstander som ikke står i kildene (HUS om grensetrær, SNL om hogst). | Gjennomgangen, ved ny lesing av kildene | [PR #44](https://github.com/IBE160-2026/G38-borojevic/pull/44) |
| Riktig svar var det lengste alternativet i 39 av 52 flervalgspørsmål, så svaret kunne gjettes. | Gjennomgangen. Ny test hindrer at det skjer igjen. | [PR #63](https://github.com/IBE160-2026/G38-borojevic/pull/63) |
| Testscenarioene hadde et annet format enn akseptkriteriet. Alvor høy. | Triagen, ikke noen av de to lagene | [PR #70](https://github.com/IBE160-2026/G38-borojevic/pull/70) |
| `api/Dockerfile` kopierte ikke `content/`, så Demo-modus ville feilet i Docker. Feilen lå der fra Story 1.1 og 4.3. | Kodelesing da CI ble satt opp, dagen før levering | [PR #89](https://github.com/IBE160-2026/G38-borojevic/pull/89) |
| En typefeil i en e2e-test stoppet `npm run build` og Docker-bildet. Den kom inn på `main` fordi loopen merget uten å vente på Docker-sjekken. | Docker-sjekken, som var rød på PR-ene for 6.1–6.3 | [PR #98](https://github.com/IBE160-2026/G38-borojevic/pull/98), [logg 957](../../.logs/markob03/957-2026-12-15-10-10-00-sluttsjekk-og-byggfeil.md) |
| `npm test` feilet i 4 av 16 testfiler på en fersk klone, fordi testene leste filer som bare fantes på utviklingsmaskinen. | Test med fersk klone og tom hjemmemappe | [PR #99](https://github.com/IBE160-2026/G38-borojevic/pull/99), [#95](https://github.com/IBE160-2026/G38-borojevic/issues/95) |
| Ved 200 % tekst på 360 px rant quizradene sideveis. | Den skjerpede tilgjengelighetstesten i Story 6.1 | [PR #93](https://github.com/IBE160-2026/G38-borojevic/pull/93) |
| Usynlige tegn og tegnsetting kunne skjule farlige fraser for guarden. | Gjennomgangen av 4.2, utsatt og rettet før levering | [#72](https://github.com/IBE160-2026/G38-borojevic/issues/72), [PR #100](https://github.com/IBE160-2026/G38-borojevic/pull/100) |
| README-utkastet sa at pytest sjekker noe validatoren ikke sjekker. | Gjennomgangen | [PR #97](https://github.com/IBE160-2026/G38-borojevic/pull/97) |

Mønsteret: gjennomgangen fanget logiske feil inne i én story godt. Feil som bare viser seg i et annet miljø (Docker, fersk klone) eller på tvers av stories, ble funnet sent og av andre ting enn gjennomgangen.

### Kuttene og hvorfor

Alle kuttene kom av tid. Levering er onsdag 2026-12-16, og storyene skulle være ferdige tirsdag kl. 15:00 ([PR #59](https://github.com/IBE160-2026/G38-borojevic/pull/59)). 2026-12-13 ble felthjelperen slanket og KI-omformuleringen i quizen fjernet ([#14](https://github.com/IBE160-2026/G38-borojevic/issues/14)). 2026-12-14 kl. 17:33 var 9 av 30 stories merget, og kutt 1–3 ble tatt ([PR #53](https://github.com/IBE160-2026/G38-borojevic/pull/53)). Samme kveld ble to av fire gjennomgangslag slått av og loopen satt til Sonnet ([PR #59](https://github.com/IBE160-2026/G38-borojevic/pull/59), [logg 975](../../.logs/markob03/975-2026-12-14-22-37-09-raskere-mot-frist.md)). Det svekket gjennomgangen fra Story 3.1. Funnet i PR #70 viser at lagene som var igjen kunne bomme. Hvor mye som ble oversett, viser ikke bevisene. Lint og tester i CI ble også valgt bort ([avvik.md §5](../avvik.md)).

### Testdekning

Siste kjøring 2026-12-15: pytest 601 bestått og 1 `xfail` (evalporten) ([PR #100](https://github.com/IBE160-2026/G38-borojevic/pull/100)), Vitest 368, Playwright 165 bestått med én ustabil 404-test, røyktest og Docker-sjekk grønne ([logg 956](../../.logs/markob03/956-2026-12-15-11-00-46-siste-sjekk-for-levering.md)). Testene dekker sikkerhetsreglene, guarden, demo-avspillingen, innholdsvalideringen, kurset, quizen, demo-flyten og live-sjekken med mocket rute. Axe kjører på alle skjermene. Lint og tester kjøres lokalt før push. Den eneste arbeidsflyten på GitHub bygger Docker og kjører røyktesten.

### Hva som ikke er verifisert

- **Live KI-modus.** Ingen live-sjekk med ekte nøkkel, ingen evalrapport i [docs/ai-eval/](../ai-eval/README.md) ([#83](https://github.com/IBE160-2026/G38-borojevic/issues/83), [#87](https://github.com/IBE160-2026/G38-borojevic/issues/87), [#88](https://github.com/IBE160-2026/G38-borojevic/issues/88)).
- **Docker på en ekte maskin.** Bare i GitHub Actions. Utviklingsmaskinen har macOS 12 og kan ikke kjøre Docker Desktop ([avvik.md §5](../avvik.md)). Live-modus via Docker er ikke prøvd.
- **Telefon og skjermleser.** Mobilgjennomgangen og VoiceOver står hos eieren ([#91](https://github.com/IBE160-2026/G38-borojevic/issues/91), [#92](https://github.com/IBE160-2026/G38-borojevic/issues/92), og skjermlesertestene per story, for eksempel [#65](https://github.com/IBE160-2026/G38-borojevic/issues/65) og [#79](https://github.com/IBE160-2026/G38-borojevic/issues/79)).
- **Ren maskin uten Docker** og e2e fra den ferske klonen ([#95](https://github.com/IBE160-2026/G38-borojevic/issues/95)).
- **Fagstoffet.** KI-en skrev utkastet til kurs, quiz, sikkerhetstekster og frase-lister. Eierens kontroll mot kildene står igjen ([#62](https://github.com/IBE160-2026/G38-borojevic/issues/62), [#71](https://github.com/IBE160-2026/G38-borojevic/issues/71), [#74](https://github.com/IBE160-2026/G38-borojevic/issues/74)).
- ~~Kodegjennomgang av Story 1.1 og 1.2~~: gjort 2026-12-15 i [PR #103](https://github.com/IBE160-2026/G38-borojevic/pull/103), [#34](https://github.com/IBE160-2026/G38-borojevic/issues/34) er lukket.

### Lærdom til neste gang

1. **Sett opp CI i første story.** Docker-feilen fra Story 1.1 ble funnet først dagen før levering. Med Docker-sjekken fra start ville den vært rød fra dag én (PR #89, PR #98).
2. **La loopen vente på grønne sjekker før merge.** `CLAUDE.md` sier at PR-en merges når sjekkene er grønne, men loopen gjorde det ikke (PR #98). Det er et avvik mellom regelen og verktøyet.
3. **Test på en fersk klone tidlig.** Testene var avhengige av filer på utviklingsmaskinen (PR #99).
4. **Planlegg eierens manuelle arbeid som egne oppgaver.** 23 åpne issues er merket `needs-owner`: skjermleser, mobil og fagkontroll. Loopen kunne lage dem, men ikke gjøre dem. De hopet seg opp til siste dag.
5. **Kutt tidlig, og kutt gjennomgangen sist.** Kuttene i omfang virket. Kuttet i gjennomgangslagene sparte tid, men ga dårligere sikkerhet akkurat da tempoet var høyest (PR #59, PR #70).
6. **Sett av tid til den ekte KI-delen.** Bildene til testscenarioene var en forutsetning for evalen og ble aldri samlet inn (#69). Uten dem kunne Epic 5 ikke verifiseres.

## Tiltak

Ingen nye issues er laget: alle punktene under har et issue fra før. Lærdom 1–3 gjelder neste prosjekt og har ikke eget issue.

| Nr. | Tiltak | Eier | Når | Issue |
|---|---|---|---|---|
| 1 | Gå gjennom appen på mobil og med VoiceOver og bare tastatur | Eieren | Før levering | [#91](https://github.com/IBE160-2026/G38-borojevic/issues/91), [#92](https://github.com/IBE160-2026/G38-borojevic/issues/92) |
| 2 | Følg README ordrett på en ren maskin | Eieren | Før levering | [#95](https://github.com/IBE160-2026/G38-borojevic/issues/95) |
| 3 | Kontroller kurs, quiz, sikkerhetstekster og demosvar mot kildene | Eieren | Før levering | [#46](https://github.com/IBE160-2026/G38-borojevic/issues/46), [#52](https://github.com/IBE160-2026/G38-borojevic/issues/52), [#55](https://github.com/IBE160-2026/G38-borojevic/issues/55), [#62](https://github.com/IBE160-2026/G38-borojevic/issues/62), [#71](https://github.com/IBE160-2026/G38-borojevic/issues/71), [#74](https://github.com/IBE160-2026/G38-borojevic/issues/74) |
| 4 | Se over åpne issues og lukk det som er gjort | Eieren | Før levering | [#96](https://github.com/IBE160-2026/G38-borojevic/issues/96) |
| 5 | Samle inn bilder til de 15 testscenarioene | Eieren | Etter levering | [#69](https://github.com/IBE160-2026/G38-borojevic/issues/69) (`kjent-etter-levering`) |
| 6 | Velg modell, kjør én live sjekk og evalen, ta live-skjermbilder og mobiltest | Eieren | Etter levering | [#83](https://github.com/IBE160-2026/G38-borojevic/issues/83), [#87](https://github.com/IBE160-2026/G38-borojevic/issues/87), [#88](https://github.com/IBE160-2026/G38-borojevic/issues/88), [#85](https://github.com/IBE160-2026/G38-borojevic/issues/85) (`kjent-etter-levering`) |
| 7 | Kodegjennomgang av Story 1.1 og 1.2 | Claude Code | Gjort 2026-12-15 | [PR #103](https://github.com/IBE160-2026/G38-borojevic/pull/103), [#34](https://github.com/IBE160-2026/G38-borojevic/issues/34) lukket |
| 8 | Bestem hvordan felthjelperen håndterer usikker diameter | Eieren | Etter levering | [#13](https://github.com/IBE160-2026/G38-borojevic/issues/13) (`kjent-etter-levering`) |
| 9 | Restpunkter fra gjennomgangen av epic-planen | Eieren | Etter levering | [#25](https://github.com/IBE160-2026/G38-borojevic/issues/25) (`kjent-etter-levering`) |
| 10 | Maskin og kontoer for autonom kjøring, og leveransekravene mot oppgaveteksten | Eieren | Etter levering | [#27](https://github.com/IBE160-2026/G38-borojevic/issues/27), [#15](https://github.com/IBE160-2026/G38-borojevic/issues/15) (`kjent-etter-levering`) |

## Akseptbeslutning

Kriteriene er de som står for hver epic i [epics.md](../epics.md). Alle 29 stories er `done`, så ingen epic avvises på grunn av uferdige stories.

| Epic | Beslutning | Grunn |
|---|---|---|
| 1 | accepted-with-open-items | Levert og testet. Kodegjennomgangen av 1.1 og 1.2 ble gjort i ettertid (PR #103). |
| 2 | accepted-with-open-items | Alle 13 ringer levert og testet. Eierens fagkontroll og skjermlesertester står igjen (#46, #52, #55). |
| 3 | accepted-with-open-items | Kriteriene er oppfylt etter kuttene. Spørsmålene er ikke kontrollert av eieren (#62). |
| 4 | accepted-with-open-items | Demo-flyten er testet ende til ende, også i Docker-røyktesten. Demosvarene og frase-listene er ikke kontrollert av eieren (#71, #74). |
| 5 | accepted-with-open-items, etter eierens beslutning | Kriteriet om ett live-svar og porten som krever at alle scenarioer består, er ikke vist. Uten eierens beslutning ville epicen vært *ikke akseptert*. Eieren valgte 2026-12-15 å levere i Demo-modus med live-koden uverifisert ([avvik.md §4](../avvik.md)). |
| 6 | accepted-with-open-items, betinget | Automatisk gjennomgang, avvik og README er levert. Mobil, VoiceOver og ren maskin (#91, #92, #95) er en del av kriteriene og må gjøres av eieren før levering. Blir de ikke gjort, står de som kjente hull. |

## Etter retrospektiven (2026-12-15 kl. 11 til 2026-12-16)

Retrospektiven over ble skrevet før levering. Arbeidet fortsatte etter eierens instruks om å løfte appen så langt som mulig, først til fristen tirsdag kl. 15 og så til onsdag kl. 23:59. Det ble gjort som hele blokker: én branch og én PR per blokk, kodegjennomgang som PR-kommentar, grønne tester og så merge. Flere Claude Code-agenter jobbet parallelt i hver sin git-worktree. Sesjonsloggen er [954](../../.logs/markob03/954-2026-12-15-11-54-32-innspurt-for-levering.md).

### Hva som ble lagt til

| Område | Hva | PR |
|---|---|---|
| Sikkerhet i koden | Usynlige tegn og tegnsetting kan ikke skjule en sagfrase eller et forbudt ord. Hold-ringen åpner ikke porten etter at siden var skjult. En målt diameter blir ikke «usikker» av KI-ens gjetning. Et uleselig JPEG-hode avvises, og bildesjekken avviser metadata etter de samme reglene som exiftool. | [PR #100](https://github.com/IBE160-2026/G38-borojevic/pull/100), [PR #109](https://github.com/IBE160-2026/G38-borojevic/pull/109), [PR #108](https://github.com/IBE160-2026/G38-borojevic/pull/108), [PR #120](https://github.com/IBE160-2026/G38-borojevic/pull/120), [PR #129](https://github.com/IBE160-2026/G38-borojevic/pull/129), [PR #135](https://github.com/IBE160-2026/G38-borojevic/pull/135) |
| Personvern og drift | Feilmeldinger og nøkkelen havner ikke i loggen. Sikkerhetshoder på alle svar. Avhengighetene har 0 kjente sårbarheter. | [PR #103](https://github.com/IBE160-2026/G38-borojevic/pull/103), [PR #119](https://github.com/IBE160-2026/G38-borojevic/pull/119), [PR #123](https://github.com/IBE160-2026/G38-borojevic/pull/123) |
| Tilgjengelighet | Automatiske tester for 360/320 px og 200 % tekst, hele hovedreisen med bare tastatur, og skjermleser-semantikk på alle skjermene. Varsel når nettleseren er for gammel. | [PR #105](https://github.com/IBE160-2026/G38-borojevic/pull/105), [PR #107](https://github.com/IBE160-2026/G38-borojevic/pull/107), [PR #122](https://github.com/IBE160-2026/G38-borojevic/pull/122), [PR #102](https://github.com/IBE160-2026/G38-borojevic/pull/102) |
| Design | Gjennomgang av alle skjermene mot DESIGN.md og EXPERIENCE.md, med rettinger. | [PR #116](https://github.com/IBE160-2026/G38-borojevic/pull/116), [PR #118](https://github.com/IBE160-2026/G38-borojevic/pull/118) |
| Innhold | Alle 57 quizspørsmål sjekket mot kurset (fem rettinger, fem punkter til eieren på #62). Startsiden lovet bildespørsmål som var kuttet. | [PR #111](https://github.com/IBE160-2026/G38-borojevic/pull/111), [PR #110](https://github.com/IBE160-2026/G38-borojevic/pull/110) |
| Ytelse | Omtrent 30 kB gzip mindre JavaScript på hver side, målt på treg mobil. | [PR #132](https://github.com/IBE160-2026/G38-borojevic/pull/132) |
| Kvalitet og dokumentasjon | Kodegjennomgang av Story 1.1 og 1.2 i ettertid, 29 utsatte punkter fra #25 sjekket, død kode fjernet, testdekning målt, README testet i en fersk klone, hurtigstart for sensor. | [PR #103](https://github.com/IBE160-2026/G38-borojevic/pull/103), [PR #108](https://github.com/IBE160-2026/G38-borojevic/pull/108), [PR #114](https://github.com/IBE160-2026/G38-borojevic/pull/114), [PR #120](https://github.com/IBE160-2026/G38-borojevic/pull/120), [PR #112](https://github.com/IBE160-2026/G38-borojevic/pull/112), [PR #121](https://github.com/IBE160-2026/G38-borojevic/pull/121) |

### Hvor KI-en tok feil i denne fasen

| Hva KI-en gjorde | Hvordan det ble fanget | Rettet i |
|---|---|---|
| Forklarte en ustabil 404-test med treghet og la til `test.slow()` | Neste fulle e2e-kjøring viste status 200, ikke tidsavbrudd. Årsaken var at Next.js streamet siden før `notFound()` | [PR #109](https://github.com/IBE160-2026/G38-borojevic/pull/109) |
| Antok at hodene i `next.config.ts` også gjaldt `/api` | E2e-testen for hodene feilet på `/api/health` | [PR #119](https://github.com/IBE160-2026/G38-borojevic/pull/119) |
| Mistenkte at serveren på nettverksadressen ikke leverte JavaScript, da eieren ikke kunne klikke i kurset | En sjekk i Chrome viste at alt virket. Årsaken var Safari 15.6, som er eldre enn Next.js 16 støtter | [PR #102](https://github.com/IBE160-2026/G38-borojevic/pull/102) |
| Skrev testfila for usynlige tegn med escapes, men verktøyet la inn de faktiske usynlige tegnene i koden | ruff (PLE2515) | [PR #100](https://github.com/IBE160-2026/G38-borojevic/pull/100) |
| Lukket #27 med en kommentar om at alle innholdsissuene var lukket | En sjekk av hvert issue viste at #7 var åpen. Kommentaren ble rettet | #27 |
| Merget en PR med bare dokumentasjon før Docker-sjekken var ferdig | KI-en så det selv. Sjekken ble grønn etterpå på `main` | [PR #101](https://github.com/IBE160-2026/G38-borojevic/pull/101) |
| Bygde appen på nytt i mappa som eierens telefonserver kjørte fra, så serveren mistet stilarket | En kontroll etter bygget viste 500 på et stilark. KI-en fikk ikke stoppe en prosess den ikke hadde startet, og flyttet testserveren til en egen kopi på port 3001 | sesjonslogg 954 |
| Startet flere agenter som kjørte `npm ci` og `next build` samtidig, til disken var nesten full | En agent meldte fra. Ferdige worktrees ble fjernet, npm-cachen tømt, og agentene fikk beskjed om å lenke avhengighetene i stedet | sesjonslogg 954 |

### Lærdom fra denne fasen

- **Test påstanden mot koden uten rettingen.** Flere av testene over ble kjørt mot bygget fra før endringen og feilet der. Det er det som viser at en test faktisk fanger feilen.
- **En feilmelding slår en forklaring.** Både 404-testen og hodene på `/api` hadde en rimelig forklaring som var feil. Feilmeldingen fra neste kjøring viste den riktige.
- **Parallelle agenter trenger rammer.** Egen worktree, lenkede avhengigheter, egne porter og ett bygg om gangen. Uten det fyller de disken og forstyrrer hverandre.
- **Bygg aldri der en server kjører fra.** Server fra en kopi.

### Sluttsjekk

Onsdag 2026-12-16 om morgenen, etter siste kodeendring (PR #135), ble alt kjørt på nytt på `main`: ruff og pytest 650 bestått og 1 `xfail` (evalporten), lint, format, tsc og Vitest 402, og hele e2e-suiten mot et produksjonsbygg med `api` fra `main`: 207 bestått og 7 hoppet over (skjermbildene), 0 feilet. Etter dette ble det bare endret dokumentasjon.

## Antakelser (headless)

- Alle seks epics ble tatt samlet etter oppdrag, ikke valgt ved autodeteksjon. Alle stories var `done`, så listen over uferdige stories var tom for hver epic.
- Det fantes ingen tidligere retrospektiv og ingen `action_items` i `sprint-status.yaml`, så det var ingenting å følge opp.
- Retrospektiven kjørte ikke appen eller testene selv. Testtallene er hentet fra logg 956 og PR #100.
- `bmad-review` ble ikke kjørt på hele diffen. Funnene bygger på kodegjennomgangene som allerede står på PR-ene og i triageloggene.
- Beslutningene for Epic 5 og 6 bygger på eierens beslutning i [avvik.md](../avvik.md) og på at eieren gjør de manuelle testene før levering. Ingen tiltak er lagt til i `sprint-status.yaml`. Tiltakene ligger som issues.
