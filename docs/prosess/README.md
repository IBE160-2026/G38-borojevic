# Prosess: beslutningslogger og gjennomganger

Denne mappa viser hvordan planleggingsdokumentene ble til, og hvor KI-forslag ble vurdert, rettet eller avvist. Produktdokumentene selv (brief, PRD, UX, arkitektur) ligger i `docs/`. Her ligger sporene etter arbeidet med dem.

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

## Se også

- [docs/leveransekrav.md](../leveransekrav.md): hvordan prosjektet svarer på sensorveiledningen for del 1.
- `.logs/markob03/`: én logg per arbeidsøkt med oppgave, plan, resultat og åpne punkter.
- [GitHub Issues](https://github.com/IBE160-2026/G38-borojevic/issues): åpne og lukkede punkter.
