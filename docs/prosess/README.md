# Prosess: beslutningslogger og gjennomganger

Denne mappa viser hvordan planleggingsdokumentene ble til, og hvor KI-forslag ble vurdert, rettet eller avvist. Produktdokumentene selv (brief, PRD, UX, arkitektur) ligger i `docs/`. Her ligger sporene etter arbeidet med dem. Den samlede [retrospektiven for Epic 1–6](retrospektiv.md) oppsummerer hva som ble levert, hvor KI-en tok feil og hva som ikke er verifisert.

Filene er kopier fra BMad-arbeidsmappa `.docs/planning-artifacts/`, som ligger utenfor repoet. Stier inne i filene viser derfor ofte til `.docs/…`. Kopiert 2026-12-13.

## Slik ble hvert dokument laget

1. En BMad-skill lager et utkast sammen med eieren. Antakelser merkes `[ASSUMPTION]` til eieren har bekreftet dem.
2. Hver beslutning, endring og antakelse skrives fortløpende i en **memlog** (`memlog.md`).
3. Uavhengige reviewere (egne KI-agenter med hvert sitt perspektiv) går gjennom utkastet. Funnene står i `review-*.md`.
4. Eieren bestemmer hvilke funn som tas inn og hvilke som forkastes. Begge deler står i memloggen.
5. Dokumentet settes til `status: final` og kopieres til `docs/`. Økta logges i `.logs/markob03/`, og åpne punkter blir GitHub Issues.

## Oversikt

| Fase | Dokument | Memlog | Gjennomganger | Sesjonslogg |
|---|---|---|---|---|
| Brief | [docs/brief.md](../brief.md) | [brief/memlog.md](brief/memlog.md) | [tilbakemelding](../tilbakemelding-product-brief.md) | [999](../../.logs/markob03/999-2026-12-11-19-10-58-tilbakemelding-og-sesjonslogg.md), [997](../../.logs/markob03/997-2026-12-11-22-23-00-brief-oppdatering-og-kilder.md) |
| Domeneresearch | [docs/research/](../research/) | [research/memlog.md](research/memlog.md) | [kvalitetssikring.md](../kvalitetssikring.md) | [997](../../.logs/markob03/997-2026-12-11-22-23-00-brief-oppdatering-og-kilder.md) |
| PRD | [docs/prd.md](../prd.md) | [prd/memlog.md](prd/memlog.md) | [rubric](prd/review-rubric.md), [polish](prd/review-polish.md), [avstemt mot brief](prd/reconcile-brief.md), [avstemt mot research](prd/reconcile-research.md) | [996](../../.logs/markob03/996-2026-12-11-23-02-30-prd.md) |
| UX | [docs/ux/](../ux/) | [ux/memlog.md](ux/memlog.md) | — | [995](../../.logs/markob03/995-2026-12-13-08-49-04-ux-designkonsepter.md), [994](../../.logs/markob03/994-2026-12-13-09-07-33-ux-spesifikasjon.md) |
| Arkitektur | [docs/architecture/](../architecture/) | [architecture/memlog.md](architecture/memlog.md) | [motstander](architecture/review-adversary.md), [rubric](architecture/review-rubric.md), [versjoner](architecture/review-versions.md) | [993](../../.logs/markob03/993-2026-12-13-09-38-26-arkitektur.md) |

## Eksempler på at KI ble rettet eller overstyrt

| Hva KI foreslo eller gjorde | Hva som skjedde | Hvor det står |
|---|---|---|
| Researchen foreslo 15 cm stammediameter som stoppgrense (fra STIHL). | Eieren avviste det. Varsel ved 20 cm og stopp over 70 cm, ført som produktbeslutning uten kildestøtte. | [prd/memlog.md](prd/memlog.md), PRD FR-14 |
| Briefen hadde en KI-veileder som svarer på frie spørsmål i kurset. | Fjernet av eieren: den ville gjøre produktet rotete. | [prd/memlog.md](prd/memlog.md), PRD §7 |
| Helt KI-genererte quizspørsmål. | Avvist. Spørsmålene kommer fra en håndskrevet spørsmålsbank med kilde per spørsmål, så quizen virker uten KI-nøkkel. | PRD-tillegget §2 |
| Fasilitatoren anbefalte designkonsept 01. | Eieren valgte et nytt konsept 11 satt sammen av tre konsepter. | [ux/memlog.md](ux/memlog.md) |
| Arkitekturutkastet lot sikkerhetsfilteret sjekke bare `reply`. | Motstander-reviewen (F1, kritisk) fant hullet. Filteret sjekker nå alle KI-tekster (AD-6). | [architecture/review-adversary.md](architecture/review-adversary.md) |
| Demo-modus ignorerte det brukeren skrev, så demo kunne ikke gi stopp ved fritekst. | Funnet som F2 (kritisk). Demo er nå skriptet og går gjennom de samme reglene som ekte KI (AD-9). | [architecture/review-adversary.md](architecture/review-adversary.md) |
| Versjoner i arkitekturen: TypeScript 7, `@types/node ^20`, `zdr`-flagget alene. | Versjons-reviewen gjenskapte en installasjonsfeil og fant et personvernhull. Rettet til TypeScript 5.9, `@types/node ^24` og kontoinnstillingen «ZDR only». | [architecture/review-versions.md](architecture/review-versions.md) |
| Reviewen foreslo innholds-hash mellom containerne (F20). | Forkastet av eieren som for mye for en MVP, med begrunnelse. | [architecture/memlog.md](architecture/memlog.md) |
| PRD FR-6 lot KI velge quizspørsmålene. | Arkitekturen flyttet utvalget til appen. PRD-en ble oppdatert med en datert endringsnote (#20). | PRD FR-6 |
| Da tiden ble knapp, ville eieren droppe ekte KI helt. KI pekte på at appen da ikke ville ha KI når den kjører, og på faglærerens egen reserveplan (ett bilde, faste spørsmål, ett svar). | Eieren valgte den slanke felthjelperen og droppet bare KI-omformuleringen i quizen. Demo-modus ble lagt om til samme skjema (#14). | [sprint-change-proposal-2026-12-13.md](../sprint-change-proposal-2026-12-13.md), PRD §8.2 |
| Kodegjennomgangen av Story 3.3 (Blind Hunter og Edge Case Hunter) fant 23 funn i KI-skrevet quizkode (1 middels, 8 lave, 6 falske). | 6 rettet, 9 avvist med begrunnelse i spec-ens triagelogg. Blant de rettede: «Avslutt»-teksten stemte ikke etter spørsmål 20, og dobbelttrykk på «Svar» ga to svar. | [PR #66](https://github.com/IBE160-2026/G38-borojevic/pull/66), [spec 3.3](../../sprint/spec-3-3-take-a-quiz-attempt.md) |
| Story 4.3: demo-ruten sjekket scenario-id før den sjekket stoppene (26 funn). | Et Hard Stop med manglende demo-scenario ga 422 i stedet for stoppen. Sjekken er flyttet etter stoppene, med ny test. | [PR #75](https://github.com/IBE160-2026/G38-borojevic/pull/75), [spec 4.3](../../sprint/spec-4-3-the-field-helper-check-in-demo-mode.md) |
| Story 5.2: «Send» kunne trykkes mens bildet ble klargjort (25 funn). | Forespørselen gikk da uten bildet. Rettet med `sendBlocked`, og en test ble lagt til. To lave funn ble også rettet: en base64-chunk på 32 768 argumenter som kunne treffe motorgrenser, og en statusmelding som ikke ble lest opp. Ingen av de tre feilene ble fanget av testene før gjennomgangen. | [PR #86](https://github.com/IBE160-2026/G38-borojevic/pull/86), [spec 5.2](../../sprint/spec-5-2-the-live-risk-check-one-photo-the-form-and-the-plan.md) |
| `api/Dockerfile` kopierte bare `api/app`, ikke `content/`. | Demo-modus ville feilet i Docker. Funnet ved å lese koden mens CI-en ble satt opp, og rettet med `COPY content/ /content/`. Den første røyktesten (skrevet av KI-en) feilet også, fordi forespørselen manglet `sessionId`. | [PR #89](https://github.com/IBE160-2026/G38-borojevic/pull/89) |
| Kodegjennomgangen med fire KI-lag tok for lang tid når fristen nærmet seg. | Eieren godkjente å slå av to lag. Det er ført som avvik, og PR-kommentarene sier hvilke lag som kjørte. | [PR #59](https://github.com/IBE160-2026/G38-borojevic/pull/59), [avvik.md](../avvik.md) §5 |

## Slik brukte vi KI i utviklingen

Fra Story 1.1 ble koden skrevet av Claude Code med BMad-skillene `bmad-build` og `bmad-build-auto`, etter en spec per story (`sprint/spec-*.md`). Eieren styrte og godkjente.

- **Spec først.** Hver story har en spec med mål, grenser, akseptkriterier og en verifiseringsdel. Spec-en er eneste kilde for bygget. De ligger i [sprint/](../../sprint/).
- **En story om gangen.** [scripts/autonom/kjor-story.sh](../../scripts/autonom/kjor-story.sh) og [kjor-alle.sh](../../scripts/autonom/kjor-alle.sh) starter én Claude-økt per story og venter når kvoten er brukt opp ([PR #33](https://github.com/IBE160-2026/G38-borojevic/pull/33)). Oppskriften står i [autonom-kjoring.md](../autonom-kjoring.md).
- **Branch og PR per story.** Hver story får egen branch og pull request med FR-numre, test og kodegjennomgang. Reglene står i `CLAUDE.md`.
- **Eieren overstyrer.** To eksempler: eieren ville kutte med en gang og ikke vente til etter Epic 3 ([logg 977](../../.logs/markob03/977-2026-12-14-17-33-07-kutt-for-tid.md)), og eieren valgte den slanke felthjelperen i stedet for å droppe ekte KI ([logg 987](../../.logs/markob03/987-2026-12-13-22-02-11-slank-felthjelper.md)).
- **Sesjonslogg.** Hver økt har en logg i [.logs/markob03/](../../.logs/markob03/) med oppgave, plan, prompts, resultat og åpne punkter. Åpne punkter er GitHub Issues.

## Slik testet vi

- **Tester skrives sammen med koden.** `api` har pytest (`api/tests/`, blant annet sikkerhetsreglene, vaktfunksjonen, demo-avspillingen og scenariofilene). `web` har Vitest, og Playwright dekker demo-flyten, quizen, kurset og live-risikosjekken med mocket rute (`web/e2e/`).
- **Lint og tester kjøres lokalt før hver push** (regel i `CLAUDE.md`, ikke håndhevet av en arbeidsflyt, se [avvik.md](../avvik.md) §5). ESLint og Prettier i `web`, ruff i `api`. Eneste GitHub-arbeidsflyt er [docker.yml](../../.github/workflows/docker.yml), som bygger med Docker Compose og kjører en røyktest ([PR #89](https://github.com/IBE160-2026/G38-borojevic/pull/89)).
- **Testscenarioer for felthjelperen.** 15 scenarioer med forventede advarsler, hard stopp og setninger svaret må og ikke må ha, i `content/test-scenarios/`. Bildene til dem mangler fortsatt ([#69](https://github.com/IBE160-2026/G38-borojevic/issues/69)).
- **Manuell testing.** Eieren tester på mobil ([#85](https://github.com/IBE160-2026/G38-borojevic/issues/85)), og Story 6.1 er en full gjennomgang med tilgjengelighetssjekk ([logg 960](../../.logs/markob03/960-2026-12-15-09-38-00-story-6-1-gjennomgang-og-tilgjengelighet.md)).

## Slik sikret vi kvaliteten

- **Kodegjennomgang per story.** Uavhengige KI-lag (Blind Hunter og Edge Case Hunter) går gjennom diffen. Funnene sorteres i spec-ens triagelogg (`## Review Triage Log`) som rettet, avvist eller utsatt. Sammendraget står som kommentar på PR-en: [#66](https://github.com/IBE160-2026/G38-borojevic/pull/66) (Story 3.3), [#75](https://github.com/IBE160-2026/G38-borojevic/pull/75) (Story 4.3) og [#86](https://github.com/IBE160-2026/G38-borojevic/pull/86) (Story 5.2).
- **Færre lag fra 2026-12-14.** Verification Gap og Intent Alignment ble slått av for å nå fristen ([PR #59](https://github.com/IBE160-2026/G38-borojevic/pull/59), [avvik.md](../avvik.md) §5).
- **Fagstoff.** Kurs og quiz er kontrollert mot kilder ([kilder.md](../kilder.md), [kvalitetssikring.md](../kvalitetssikring.md)). Spørsmålsbanken er fast innhold med kilde per spørsmål. KI-en skrev utkastet, og eieren kontrollerer alle spørsmålene mot kildene ([#62](https://github.com/IBE160-2026/G38-borojevic/issues/62), ikke gjort ennå).
- **KI-evalen.** `felleklar-eval` kjører alle scenarioene mot ekte KI og skriver rapporter til [docs/ai-eval/](../ai-eval/README.md), der oppskriften står. **Det finnes ingen rapport ennå.** Eieren må velge modell og kjøre evalen ([#87](https://github.com/IBE160-2026/G38-borojevic/issues/87)). Porten i `api/tests/test_evals.py` krever en rapport med `result: pass` og er `xfail` til da.
- **Sikkerhetsregler uten KI.** Advarsler og hard stopp avgjøres av vanlig kode (`api/app/safety/`), ikke av modellen. Vaktfunksjonen sjekker all KI-tekst. Det er ikke noe KI-svar som kan godkjenne en felling.

## Se også

- [retrospektiv.md](retrospektiv.md): samlet retrospektiv for Epic 1–6, med funn, tiltak og akseptbeslutning per epic.
- [docs/leveransekrav.md](../leveransekrav.md): hvordan prosjektet svarer på sensorveiledningen for del 1.
- `.logs/markob03/`: én logg per arbeidsøkt med oppgave, plan, resultat og åpne punkter.
- [GitHub Issues](https://github.com/IBE160-2026/G38-borojevic/issues): åpne og lukkede punkter.
