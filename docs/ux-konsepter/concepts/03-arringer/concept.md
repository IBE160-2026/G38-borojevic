# Årringer / Growth Rings

**Idea.** Én stubbe er hele appen. Hver årring er et kurssteg, barken er quizen, kjernen er Felthjelperen. Samme radiale fremdrift brukes på landing, kursoversikt, quiz (20 barksegmenter) og resultat. En komplett stubbe betyr at Felthjelperen er åpen.

Filer: `00-flow.svg`, `01-landing.svg`, `02-course.svg`, `03-quiz.svg`, `04-fieldhelper.svg`.

## Dynamikk
- **Progresjon:** 12 ringer fylles fra kjernen og utover. «Ferdig, neste ring» fyller gjeldende ring med honning mens den vokser sakte rundt (bevegelse beskrevet; produktet kan bruke en kort stroke-dashoffset-animasjon, ellers hopp med fargeskifte).
- **Opplåsing:** Når ring 12 er full, løsner barken fra «låst» (matt dashed-sand) til brun og de 20 segmentene kan fylles av quizen. Når 19 av 20 er riktig, lukker barken seg og kjernen går fra låst (hengelås) til grønn (hake). Felthjelperen åpnes.
- **Overganger:** Kurs, Quiz og Felthjelper er tre lag av samme stubbe, så brukeren ser hvor hen er. Overgangen er en zoom inn eller ut på samme figur, ikke en sidebytte.
- **Mikrointeraksjoner:** Glidebryteren for hengsel endrer bredden på en honningstripe i tverrsnittet i sanntid. Hold-ring i Safety Gate fyller seg som en årring mens du holder; slipper du, tømmes den. Riktig svar fyller ett barksegment. Feil svar lar segmentet stå tomt med en tynn ember-stiplet kant.
- **Feil i quiz:** Temaene du bommet på vises som nummererte knuter (mørk kvist med ember-kant) i de aktuelle kursringene, og som liste. Trykk på en knute eller et tema for å hoppe til ringen. «Prøv igjen» bytter ca. halvparten av spørsmålene.
- **Retur:** Landingen viser samme stubbe delvis fylt, og knappen blir «Fortsett der du slapp: ring 6».

## Palett
| Rolle | Hex |
|---|---|
| Bakgrunn (bjørk) | `#F4EEE2` |
| Flate / kort | `#FBF8F1` |
| Sand (ufylt ring, kantlinjer) | `#E8DCC4`, `#D6C39B` |
| Treverk (stubbeskive) | `#F3E6C8` |
| Honning (fullført ring) | `#E0AE4E`, `#C98F2E` |
| Valnøtt (tekst på knapp, bark, linjer) | `#5B3A24`, `#33200F` |
| Brødtekst | `#2B1E14`, dempet `#6A5642` (≥ 6:1 på bakgrunn) |
| Salvie (valgt, åpen, demo) | `#9DB298`, mørk `#46634A`, lys `#DCE5D6` |
| Ember, kun sikkerhet | fyll `#D9531E`, tekst `#B2380A`, dyp flate `#8E2A06`, tint `#FBE3D6` |

Ember brukes aldri til pynt: bare Safety Gate, Warnings, Hard Stop, «Motorsagen skal være AV», knuter og tapte segmenter. Hvit tekst på `#8E2A06` gir > 7:1.

## Typografi
Geometrisk-humanistisk sans (Figtree først, deretter Avenir Next, Segoe UI, system-ui). Overskrifter 800, fet og tett; brødtekst 16–17 px; tall som verdier (`70–80°`, `10–15 %`) i 25 px fet valnøtt. Tydelig hierarki, ingen kickers.

## Illustrasjonsstil
Tynne valnøttlinjer (3 px, runde ender), én flat fargeflate per kurssteg (honning, salvie), mye luft. Hvert steg har eget motiv: verneutstyr (hjelm, hørselvern, hansker, støvel), fluktveier (ovenfra, 45° bakover, salvie-stier), fellekjeften (tverrsnitt med 70° kjeft og honning-hengsel). Samme tverrsnitt gjenbrukes i quizen.

## Spørsmålstyper
1. Glidebryter: hengselbredde i % av diameter, vist direkte på tverrsnittet.
2. Rekkefølge: dra steg opp og ned (løftet kort med skygge).
3. Scenario: «Hva gjør Kari nå?» med strømledning og 18 m høyt tre, minibilde og fire valg.
(Egnede neste: trykk på kickback-sonen, velg riktig tverrsnitt 2×2.)

## Sikkerhetstilstander
Safety Gate: ember-flate over halve skjermen med «SLÅ AV MOTORSAGEN FØR DU BRUKER DETTE.», to ledd aktiv bekreftelse (avkrysning og hold-ring). Fast ember-stripe «Motorsagen skal være AV» øverst i hele Felthjelper-økten. Warnings er egne kort med ember-ramme og trekant, stablet over samtalen. Hard Stop er full ember-flate med krysset tverrsnitt, «STOPP», henvisning til netteier og ingen videre råd. Ordene sertifikat, klarert og trygt brukes ikke.

## Brukerreisen
Kari åpner landingen, ser en tom stubbe og trykker Start kurset. Hun fyller ring for ring på telefonen i hagen, tar quizen (17/20, tre knuter), leser ringene 4, 6 og 8 på nytt, prøver igjen (19/20), ser kjernen lyse og går gjennom Safety Gate. Per kan ikke hoppe over ringene, men får Felthjelperen med to stablede Warnings (35 cm, skur 4 m). Assessor kjører Demo via merket på landingen.

## Styrker
- Én metafor og ett grafisk system bærer hele reisen; fremdrift forstås uten tekst.
- Feil blir en konkret vei tilbake (knuter), ikke bare en liste.
- Rolig, lett å bygge i SVG, og tverrsnittet er faglig relevant (hengsel, fellekjeft).
- Ember står tydelig mot det rolige.

## Svakheter og risiko
- Konsentriske ringer gir liten plass til tekst; kurslisten må fortsatt være en vanlig liste ved siden av.
- 12 tynne ringer på liten skjerm er vanskelige å treffe; listen er derfor primær navigasjon, stubben er status.
- Sandfargede «ufylte» ringer har lav kontrast og kan bli for svake i sol (kantlinjer ≥ 3:1 må sjekkes).
- Det er lite lekent ut over fyllingen; gleden ligger i vekst og ro.

## Selvkritikk (1–10)
| | |
|---|---|
| Delight | 7 |
| Klarhet | 8 |
| Sikkerhetssynlighet | 9 |
| Dynamikk | 9 |
| Gjennomførbarhet for én student | 8 |
