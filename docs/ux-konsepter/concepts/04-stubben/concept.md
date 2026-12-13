# Konsept 04: Stubben

**Navn:** Stubben (norsk) / The Stump (engelsk)
**Ide i én linje:** En vennlig, original tegneseriefigur, en gammel trestubbe med hjelm og hørselsvern, er læreren i Kurs og Quiz, og ansiktet hans er tilbakemeldingssystemet. Felthjelperen er ikke han; den er en maskin og ser ut som en.

Filer: `00-flow.svg`, `01-landing.svg`, `02-course.svg`, `03-quiz.svg`, `04-fieldhelper.svg`.

## Dynamikken

- **Progresjon:** Kurset er en sti av stubber (årringer sett ovenfra), én per steg, 12 totalt. Ferdige stubber er fylt, nåværende er markert «Du er her», resten er tomme. Ett steg om gangen, ingen hopp.
- **Opplåsing:** Tre låser. (1) Quizen åpnes når alle 12 steg er ferdige: en liten port svinger opp. (2) Felthjelperen åpnes ved 19/20: porten står åpen, uten konfetti. (3) Hver Felthjelper-økt starter i en Sikkerhetsport (S7) som må bekreftes aktivt. Låste menyvalg er grå med låsikon og forklarer veien tilbake; de gir ingen feilmelding.
- **Overganger (bevegelse i ord):** Kort glidning mellom skjermer, ca. 250 ms, med ease-out. Den fylte stubben «plopper» opp med en liten fjæring når du trykker «Ferdig, neste». Porten svinger opp i ca. 400 ms. `prefers-reduced-motion` gir bare et skifte. Produktet har kun stillbilder, så all bevegelse er CSS på statiske SVG-deler.
- **Mikrointeraksjoner:** Svar låses ved trykk, riktig svar fylles grønt, galt svar får leirrød kant og en forklaring. Stubben reagerer først etter at du har svart, aldri før. Sett-i-rekkefølge-kortet løftes og vippes litt når det dras. Hotspot-svaret vises som en ring.
- **Stubbens humør er tilbakemeldingen:** glad (kurs, riktig), peker (se her), tenker (vanskelig spørsmål, galt svar med forklaring), stolt og nøktern (bestått), omsorg (ikke bestått, «Nesten. Vi tar en runde til»), alvor med hevet hånd (Sikkerhetsport og Hard Stop). Status står alltid også i tekst og ikon, slik at den som ikke ser på Stubben, ikke mister noe.

## Hvorfor Felthjelperen ikke er Stubben

Sikkerhetsporten sier «jeg er en maskin». Hadde Stubben svart i chatten, ville brukeren fått en varm, tegnet karakter til å si noe den ikke kan stå inne for. Derfor er skillet bygget inn i designet:

| | Stubben | Felthjelperen |
|---|---|---|
| Rolle | Lærer i Kurs og Quiz | Maskin som stiller spørsmål |
| Form | Rund, tykk strek, bobler, rx 16–20 | Rette hjørner (rx 3), flat, uten strek |
| Farge | Brun, grønn, sennep, kremhvit | Kald grå (`#E4E7E2`) og mørk skifer (`#26302D`) |
| Skrift | Nunito | Systemsans (Helvetica Neue/Arial), merket «FELTHJELPER · MASKIN» |
| Ansikt | Ja | Nei, bare et rutenettsymbol |

Stubben får være med i Felthjelperen bare to steder, ved kantene: Sikkerhetsporten (alvor, løftet hånd, «Stopp») og Hard Stop-skjermen (samme uttrykk). Aldri i risikodialogen, aldri som den som svarer, aldri på Warning-kortene. Han stopper deg ved døra; maskinen snakker innenfor.

## Palett

| Rolle | Hex |
|---|---|
| Bakgrunn (havre) | `#F3EAD7` |
| Kort/papir | `#FFFBF2` |
| Tekst | `#241F1A`, sekundær `#5A4A3C` |
| Primær handling (gran) | `#2F5D45` |
| Mose (aksent, riktig) | `#6E8F4E` |
| Stubbe/bark | `#8A5636`, strek `#3B2A20` |
| Sennep (hjelm, nåværende steg) | `#E0A93B` |
| Leirrød (feil svar, tekst `#A4532C`) | `#C46F45` |
| Advarsel (signaloransje) | `#D9580F` på `#FCE6D3`, tekst `#8F3209` |
| Hard Stop og «Motorsagen skal være AV» | `#A3241B` (mørkere `#6E130C`) |
| Maskin | `#E4E7E2`, tekst `#26302D`, mid `#56655F` |

Tekstkontrast er minst 4,5:1. Rødt og oransje brukes bare til sikkerhet, så de skiller seg tydelig fra de jordfargede flatene.

## Typografi

Nunito (ExtraBold til overskrifter, Regular/Bold til brødtekst) med systemfallback: Arial Rounded MT Bold, Varela Round, system-ui. Maskinen bruker Helvetica Neue/Arial/system-ui for å se tydelig annerledes ut.

## Illustrasjonsstil

Enkel tegneserie, jevn tykk strek (`#3B2A20`, 3–5 px), flate jordfarger, ingen gradienter. Stubben er en gammel granstubbe med årringer som kinn, mose-bart, en spire på siden, hjelm og gule hørselsvern. Hvert kurssteg har sin egen scene (verneutstyr, felleskjær, retrettveier osv.), tegnet i samme strek, så systemet er gjenkjennelig, men variert.

## Spørsmålstyper

Sant/usant med «hvorfor», scenario (Kari, strømledning), trykk på tegningen (kastsonen), sett i rekkefølge (dra eller piler). Resultat: ikke bestått 17/20 (lenker til steg) og bestått 19/20.

## Sikkerhetstilstander

- **«Motorsagen skal være AV»:** full bredde, rød stripe med saga-av-piktogram, festet øverst hele økten.
- **Sikkerhetsport:** maskinen sier «SLÅ AV MOTORSAGEN FØR DU BRUKER DETTE.» og «jeg er en maskin». Krever avhuking og et aktivt trykk. Knappen er låst før det.
- **Warning:** egne oransje kort utenfor chatten, med ikon og tittel («Diameter 35 cm ≥ 20 cm»), stables og blir stående.
- **Hard Stop:** hel rød skjerm med stoppskilt, henvisning til netteier, ingen chat og ingen flere råd.

## Brukerreisen

Kari, 40, åpner siden på mobilen i hagen. Stubben vinker, og løftet og grensene står i tekst. Hun tar 12 steg, stumpene fylles. Første quiz: 17/20. Stubben viser omsorg, tre emner lenker rett til stegene. Hun leser dem, prøver igjen (omtrent halvparten av spørsmålene byttes) og får 19/20: porten åpnes, rolig. Hun møter Stubben igjen ved Sikkerhetsporten, bekrefter, laster opp bilder av bjørka og svarer maskinen. Per, 60, kommer rett fra verandaen med 35 cm-granen mot uthuset og får to stablede Warnings. Han kan ikke hoppe over kurset, heller ikke han.

## Styrker

- Én karakter bærer hele følelsesregisteret, så feedback er umiddelbar og varm uten ekstra tekst.
- Skillet mellom lærer og maskin er tydelig og ærlig: samme app, to stemmer.
- Sikkerhet er den eneste kraftige fargen, og Hard Stop er umulig å overse.
- Stillbildebasert: all bevegelse er enkle CSS-overganger.

## Svakheter og risiko

- Maskotten kan oppleves barnslig for en 60-åring som skal felle 35 cm gran. Han må holde seg nøktern når det gjelder alvor.
- Stubben er den dyreste delen å produsere: seks humør, flere poser, mange SVG-varianter å vedlikeholde.
- Stubben ved Sikkerhetsporten kan svekke «jeg er en maskin» hvis designeren slurver med skillet i stil. Maskinen må se ut som en maskin hver gang.
- Mye tegnet innhold, 12 egne kursillustrasjoner, er mye for én student.

## Egenvurdering (1–10)

| Kriterium | Poeng |
|---|---|
| Glede | 9 |
| Klarhet | 8 |
| Sikkerhetssynlighet | 9 |
| Dynamikk | 8 |
| Gjennomførbarhet for én student | 6 |
