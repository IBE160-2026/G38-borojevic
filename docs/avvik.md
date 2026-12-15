# Avvik fra planen

Her står hva som ble gjort annerledes enn briefen, PRD-en og den opprinnelige byggeplanen, med dato, grunn og kilde. Hver rad har et GitHub-issue (`#NN`) eller en pull request (`PR #NN`) som finnes. Beslutningene er eierens. KI-en la fram alternativene.

Se også [PRD-tillegget §1](prd-addendum.md) for en tabell over brief mot PRD, [endringsforslaget 2026-12-13](sprint-change-proposal-2026-12-13.md) for omfangsendringen, og [docs/prosess/](prosess/README.md) for hvordan KI ble brukt og rettet.

## 1. Briefen mot PRD-en

PRD-en ble skrevet 2026-12-11 (#6). Briefen ble oppdatert samme dag med en henvisning om at PRD-en gjelder. Detaljene står i [PRD-tillegget §1](prd-addendum.md) og i [beslutningsloggen](prosess/prd/memlog.md).

| Dato | Briefen sa | PRD-en sier | Grunn | Kilde |
|---|---|---|---|---|
| 2026-12-11 | Beståttgrense omtrent 80 % | 95 % (19 av 20) | Quizen er sluttprøven før felthjelperen åpnes. 95 % av 15 ville kreve 15 av 15, så 20 spørsmål gir rom for én feil. | #6, tillegget §1 |
| 2026-12-11 | KI-veileder i kurset (byggetrinn 3) | Fjernet | Ville gjøre produktet rotete. Frie svar ved siden av en gående sag er også et sikkerhetsproblem. | #6, tillegget §1–2 |
| 2026-12-11 | Quizen skal skille lesere fra dem som hopper over | Kriteriet er fjernet | Kurset er obligatorisk, så det går ikke an å hoppe over. | #6, tillegget §1 |
| 2026-12-11 | Trestørrelse: hard stopp, grense ikke satt (research: ca. 15 cm) | Varsel fra 20 cm, hard stopp over 70 cm | Eierens produktbeslutning. Grensene har ikke kildestøtte. | #6, #12, tillegget §2 |
| 2026-12-11 | Tre nær bygning eller vei: hard stopp | Varsel | Eierens beslutning. Kilden var svak. | #6, #8 |
| 2026-12-11 | «De fleste» førstegangsbrukere lykkes | 70 % som designmål, ingen test med ekte brukere | Studieprosjekt som ikke settes i drift. | #6, tillegget §1 |
| 2026-12-11 | Nær kraftlinje, bygning eller vei: ikke definert | Innenfor falsonen (to trelengder) | Gjør stopp og varsler testbare. | #6, tillegget §1 |

## 2. Daterte endringer i PRD og arkitektur

| Dato | Endring | Grunn | Kilde |
|---|---|---|---|
| 2026-12-13 | PRD FR-6: appen velger de 20 quizspørsmålene, ikke KI-en. Arkitekturen (AD-4) flyttet utvalget til `web`. | Utvalg, retting og overlapp mellom forsøk skal ikke avhenge av KI. | #20 |
| 2026-12-13 | PRD §7: «animasjon» gjelder innhold, ikke overganger i grensesnittet. | Avklaring etter UX-arbeidet. | #19 |
| 2026-12-13 | Arkitekturen: kursstegene får `keyValues` (1–3 nøkkeltall per steg, fra innholdet). | Kom opp under epic-designet og ble bygget i Story 2.2. | PR #24 |
| 2026-12-13 | Arkitekturen: delt kode (AR27). Én tekstnormalisering, én modellfabrikk og én vaktfunksjon, bygget i første story som trenger dem. | Vertikale epics skal gjenbruke kode, ikke kopiere den. | PR #24 |
| 2026-12-13 | Arkitekturen: lint og formatering (ESLint og Prettier i `web`, ruff i `api`) er et krav i scaffold-storyen. | Sensorveiledningen, kriterium 5. | PR #23 |

## 3. Omfangsendringen 2026-12-13

| Dato | Avvik | Grunn | Kilde |
|---|---|---|---|
| 2026-12-13 | Felthjelperen er slanket til ett bilde, et fast skjema og ett KI-svar per økt. Briefens inntil fem bilder og fri dialog er droppet. Story 3.6 (omformulering av quizspørsmål med KI) er fjernet. Demo-modus bruker samme skjema, ferdig utfylt og skrivebeskyttet. Epic 5 gikk fra fire til tre stories. | Tid: levering onsdag 2026-12-16 og 31 stories igjen. Faglærerens egen reserveplan for akkurat dette tilfellet. Å droppe ekte KI helt ble vurdert og avvist (tillegget §2). | #14, PR #31, [endringsforslaget](sprint-change-proposal-2026-12-13.md) |

## 4. Reservekutt

Endringsforslaget §6 satte opp fem kutt i rekkefølge, til bruk bare hvis et kontrollpunkt ble brutt. Tre er tatt. To er ikke tatt.

| Kutt | Dato | Hva | Status | Kilde |
|---|---|---|---|---|
| 1 | 2026-12-14 | Story 3.7 (bevegelse i quizen og dra-og-slipp på rekkefølgekort). ▲/▼-knappene virker, og skjermene byttes uten animasjon. README-delen om quizen er flyttet til Story 6.3. | Tatt | PR #53 |
| 2 | 2026-12-14 | Bevegelse i Story 4.7 (zoom, inn-glidning, advarsler som faller inn). Alle skjermbytter er umiddelbare. Playwright-testene står. | Tatt | PR #53 |
| 3 | 2026-12-14 | Story 3.5 (velg riktig bilde). Quizen har flervalg og rekkefølge. FR-5 er fortsatt oppfylt med flere spørsmålstyper. | Tatt | PR #53 |
| 4 | 2026-12-15 | Epic 5 (tilbake til bare demo). | Delvis tatt. Appen leveres i Demo-modus. Live-koden fra Epic 5 står og er testet med falske svar, men er ikke verifisert mot ekte KI: de 15 testscenarioene har ingen bilder (#69), så evalen kan ikke kjøres (#87). Eierens beslutning 2026-12-15, dagen før levering. | PR #53 («Epic 5 og kursinnholdet beholdes»), #87, [endringsforslaget §6](sprint-change-proposal-2026-12-13.md) |
| 5 | ikke tatt | Kursinnholdet (Story 2.5–2.6) ned til briefens reservesett. | Ikke tatt. Kurset har alle 13 ringer. | PR #53, [endringsforslaget §6](sprint-change-proposal-2026-12-13.md) |

Kutt 1–3 ble tatt samme dag, 2026-12-14 kl. 17:33, etter at 9 av 30 stories var merget og resten ville tatt omtrent 50–55 timer. KI-en foreslo å vente til etter Epic 3, men eieren ville kutte med en gang. Det står i [sesjonsloggen](../.logs/markob03/977-2026-12-14-17-33-07-kutt-for-tid.md).

## 5. Prosessavvik

| Dato | Avvik | Grunn | Kilde |
|---|---|---|---|
| 2026-12-14 | Fristen for storyene ble flyttet til tirsdag 2026-12-15 kl. 15:00. | Eierens beslutning for å få tid til Epic 6 og arbeidet etter storyene før levering onsdag. | PR #59 |
| 2026-12-14 | Kodegjennomgangen i den autonome kjøringen bruker to av fire lag: Blind Hunter og Edge Case Hunter. Verification Gap og Intent Alignment er slått av. Lint, tester og spec-ens Verification kjører som før. PR-kommentaren sier hvilke lag som kjørte. | Tid. Endringen svekker gjennomgangen og ble derfor stoppet av Claude Codes sikkerhetssjekk, til eieren godkjente den. | PR #59 |
| 2026-12-15 | Docker-oppskriften ble verifisert i CI og ikke på en maskin med Docker (#29 er lukket). Verifiseringen fant at `content/` manglet i api-bildet. | Utviklingsmaskinen har macOS 12 og kan ikke kjøre Docker Desktop. GitHub Actions bygger og starter med `docker compose up --build --wait` og kjører en røyktest. Live-modus via Docker er ikke prøvd. | PR #89, #29 |
| 2026-12-15 | Lint og tester kjøres lokalt før hver push, ikke i en GitHub-arbeidsflyt. Den eneste arbeidsflyten er `docker.yml`. | Tid. Regelen står i `CLAUDE.md`, og kodegjennomgangen i PR-en skal bekrefte at kjøringen var grønn. | PR #89, `CLAUDE.md` |
| 2026-12-15 | Etter at storyene var ferdige, fortsatte arbeidet fra tirsdag kl. 11 til levering onsdag 23:59, med flere Claude Code-agenter parallelt i hver sin git-worktree. Hver blokk fikk egen branch, PR, kodegjennomgang og grønne tester før merge. | Eierens instruks om å løfte appen så langt som mulig før levering. | PR #99–#124, sesjonslogg 954, [retrospektiven](prosess/retrospektiv.md#etter-retrospektiven-2026-12-15-kl-11-til-2026-12-16) |
| 2026-12-15 | PR #101 (bare dokumentasjon) ble merget før Docker-sjekken var ferdig, mot regelen i `CLAUDE.md`. | KI-ens feil. Sjekken ble grønn på `main` etterpå. | PR #101 |
| 2026-12-15 | Eierens testserver for telefonen ble flyttet fra port 3000 til 3001. Den gamle serveren på 3000 mistet stilarket da KI-en bygde appen på nytt i samme mappe, og KI-en fikk ikke stoppe en prosess den ikke hadde startet. | KI-ens feil. Den nye serveren kjører fra en egen kopi. | Sesjonslogg 954 |
| 2026-12-15 | KI-evalen av felthjelperen (`felleklar-eval`) er bygd, men ikke kjørt mot ekte KI. Det finnes ingen rapport i `docs/ai-eval/` ennå. Porten i `api/tests/test_evals.py` er `xfail` til rapporten finnes. | Eieren må velge modell og kjøre evalen (nøkkel med kreditt). Bildene til scenarioene mangler også (#69). | #87, #69 |
