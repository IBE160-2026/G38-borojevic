# Designgjennomgang 2026-12-15

Gjennomgang av brukergrensesnittet dagen før levering (kriterium 4, «Design og brukeropplevelse»). Claude Code tok skjermbilder av hver skjerm med Playwright i Chrome, på 390 × 844 (telefon) og 1280 × 800 (PC), i Demo Mode, og sammenlignet dem med [DESIGN.md](DESIGN.md), [EXPERIENCE.md](EXPERIENCE.md) og mockene. Målet var små, tydelige rettelser, ikke nytt design. Ingen tekst, innhold, sikkerhetslogikk eller rute er endret.

Skjermer: forsiden (ny og tilbakevendende), Innhold, Course Step (lest, nåværende, låst), quizen (låst, åpen, flervalg, rekkefølge, tilbakemelding riktig og feil, resultat bestått og ikke bestått), Felthjelperen (låst, Safety Gate, scenariovelger, skjema, svar med advarsel, hard stopp), Kilder og 404.

## Per skjerm

| Skjerm | Det som fungerer | Rettet | Ikke endret |
|---|---|---|---|
| Forsiden (S0) | Tydelig hierarki: overskrift, stubbe, én primærknapp. Stubben til høyre på PC. «Ærlig om grensene» er rolig og lesbar | – | På telefon står de to knappene for tilbakevendende bruker under hverandre med ulik bredde. Ser litt ujevnt ut, men er ikke feil |
| Innhold (S1) | Bokpreget innholdsliste med prikkelinjer, hake, bokmerke og «du er her». Stubben er status, ikke navigasjon | **Telefon:** lange titler («Brytekant og hovedskjær», «Sagas sikkerhetsutstyr») brøt slik at «Ring 9» og «Les igjen» havnet på egen linje helt til venstre, under haken. Nå brytes tittel, prikkelinje og «Ring N» inne i sin egen kolonne, og «Ring N · Les igjen» står høyrejustert under tittelen. Haken står på første linje | DESIGN.md sier stubben til høyre på PC, EXPERIENCE.md sier til venstre. Koden følger EXPERIENCE.md |
| Course Step (S2) | Én illustrasjon i rammen, kort tekst, nøkkelverdier i serif, kildelenker, én primærknapp. Sentrert lesekolonne på PC | – | På telefon brytes DEMO-merket til linje to i headeren fordi stegnummer og mini-stubbe tar plass. Leselig og innenfor 48 px-målet |
| Quiz (S3–S5) | Ett spørsmål om gangen, bokstav A–D, hake og kryss med ord («Riktig svar», «Ditt svar»), aldri bare farge | **PC:** quizen fylte hele sidebredden (1136 px), så svaralternativene ble svært brede. EXPERIENCE.md sier «the same centred reading column». Nå sentrert lesekolonne (640 px), som stegene og Kilder. **Fremdrift:** de 20 segmentene var 8 × 12 px med 4 px hjørner og så ut som en rad med nuller («000000»). Nå 2 px hjørner, så de leses som små ruter | «‹ Avslutt» er en understreket blekk-knapp, mens «‹ Innhold» i headeren er mosegrønn uten strek. Begge er tydelige; Avslutt åpner en dialog og er bevisst en knapp. De besvarte radioknappene får nettleserens grå «disabled»-farge |
| Felthjelper låst (S6) | Stubbe, stiplet låseboks med hengelås og én setning, aldri grå | **PC:** samme lesekolonne som quizen | Quizen låst viste ingen stubbe, Felthjelperen låst gjorde det. Rettet etterpå, se under |
| Safety Gate (S7) | Signalbånd med alarmoverskriften, FR-10-linjene, hold-ringen og en vei ut | **Justering:** overskriften i båndet sto 32 px til venstre for teksten under på PC (båndet manglet samme innrykk). Nå står de på samme linje. **Hold-ringen** manglet den 2 px blekkkanten som DESIGN.md (`hold-ring.outline`) og mocken har. Sand mot den lyse flaten er nesten usynlig (ca. 1,3:1), så ringen så ut som en blek flekk. Nå har den blekkant (box-shadow, endrer ikke oppførselen), og fokusringen står 4 px ut så den ikke smelter sammen med kanten | Mocken har teksten «Motorsagen er avslått, og jeg gjør dette på eget ansvar.» under ringen. Den finnes ikke i `content/`, og teksten skulle ikke endres. Foreslått for eieren |
| Scenariovelger (S12) | 15 store knapper, godt over 48 px, nummer først | **PC:** lesekolonne | – |
| Skjema (S8) | Etikett, hjelpetekst og verdi i blekk, som DESIGN.md sier for Demo Mode | **PC:** bildefeltet var en stiplet boks over hele sidebredden. Nå i lesekolonnen | – |
| Svar med advarsel (S9) | Advarselskortet står over svaret, med trekant, tittel i signaltekst og grunn i blekk | **Bobler etter DESIGN.md:** brukerens plan var sand (`path-sand`), nå eng (`meadow`) med 16 px hjørner (`chat-bubble-user`). Felthjelperens svar fikk 1 px barkkant og 16 px hjørner (`chat-bubble-helper`), også «leser bildene»-boblen. «Slik forstår jeg planen din» fikk sandbakgrunn (`plan-recap`). Før var planbobla og oppsummeringen lette å forveksle; nå har hver sin farge | – |
| Hard stopp (S10) | Stopprød, STOPP, kryss over stubben, henvisning i alarmtype, bare «Avslutt økta» og én hjelpelenke | **Hele skjermen:** DESIGN.md sier «the whole screen in stop red», men det røde feltet sluttet etter knappene og resten av skjermen var bjørkehvit. `HardStopScreen` hadde `flex-1`, men `main` var ikke en flex-boks. Nå er `main` en flex-kolonne, og det røde fyller ned til bunnteksten | – |
| Kilder (S11) | Lang liste, men gruppert og luftig, lenker i mosegrønn med ↗ | – | – |
| 404 | Kort og rolig | – | «Til forsiden» er en vanlig lenke, ikke en knapp. Greit på en feilside |

## Rettet etter gjennomgangen

Tre av punktene under «Vurdert, ikke endret» ble rettet samme kveld (branch `fix/design-spec`), med samme regler: ingen tekst, innhold, sikkerhetslogikk, rute eller test-id er endret.

- **Mini-stubben i headeren på quiz og Felthjelper.** EXPERIENCE.md sier «top of S2/S4/S7 as a mini icon» og «the stump mini icon stays in the header» for steg, quiz og Felthjelper. Nå har `/quiz` og `/felthjelper` den samme `ProgressStump size="mini"` etter «‹ Innhold» som stegene. Den har ingen skjermlesertekst (`caption="none"`), fordi den store stubben på S3, S5 og S6 allerede leser opp status; da blir «N av 12 ringer er fylt» aldri lest to ganger.
- **Riktig svar i quizen** har nå mosefylling, som DESIGN.md sier («moss fill + tick for correct»): mosegrønn bakgrunn, tekst og «Riktig svar» i `on-moss` (6,0:1, over AA). Feil valg har fortsatt barkkant og kryss. Rekkefølge-kortene er ikke endret; DESIGN.md sier mosefylling bare for svaralternativer.
- **Quizen låst** viser nå stubben over låseboksen, med samme størrelse og plass som Felthjelperen låst (S6). DESIGN.md sier at en låst tilstand er «padlock on the core, a dashed outline, and a plain sentence»; den stiplede barken og hengelåsen i kjernen viser hva som er låst.

## Vurdert, ikke endret

- **Teksten under hold-ringen** fra mocken mangler (se over). Krever ny tekst i `content/safety/safety-gate.json`.
- **Knapperekker** (resultatsiden, forsiden på telefon) står under hverandre med ulik bredde. Sjekket mot DESIGN.md igjen: knappene (`button-primary`, `button-secondary`) har farge, hjørner og minst 48 px høyde, men ingen regel om bredde. «Full-width» står bare for svaralternativer og saw-off-stripen. Uten en regel i spesifikasjonen er dette ikke endret.

## Hvordan det er sjekket

Skjermbilder før og etter på 390 og 1280 px. `npm run lint`, `npm run format:check`, `npx tsc --noEmit` og `npm test` er grønne. E2e mot en egen produksjonsbygg av endringene: `mobil-bredde`, `axe`, `walkthrough`, `tastatur`, `progress`, `course`, `quiz`, `field-helper`, `risk-check`, `demo-flow`, `stump` og `motion`, 113 av 113 bestått (360 og 320 px, tekst på 200 %, axe på 360 og 1280 px, bare tastatur).
