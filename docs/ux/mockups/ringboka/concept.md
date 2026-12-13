# 11 · Ringboka (The Ring Book)

**One line:** Felleklar er én stubbe i et skogkart-lyst, jordnært univers. Hver årring er et kurssteg, innholdsfortegnelsen er "boka" som viser hvilken ring hver rad er, barken er quizen, og kjernen (Felthjelperen) er låst til hele stubben er fylt.

Kombinasjon bestilt av eieren: farger fra 01 Skogsstien, konsept fra 03 Årringer, kursoversikt fra 02 Feltdagboka.

## Files

| File | Content |
|---|---|
| `00-flow.svg` | Dynamikkart S0 til S12, Karis vei i ocker, feil-løkke via knuter, Hard Stop-utgang, stubben i fem stadier |
| `01-landing.svg` | S0 PC 1440 + mobil 390 (første besøk) + mobil returnerende (Kari) |
| `02-course.svg` | S1 Innhold med ringdiagram + tre kurssteg (Verneutstyr, Fallretning, Fellekjeften) |
| `03-quiz.svg` | Glidebryter på tverrsnitt, rekkefølge, scenario med forklaring, resultat 17/20 og 19/20 |
| `04-fieldhelper.svg` | S6 låst, S7 Safety Gate (hold-ring), S9 Pers gran, S10 Hard Stop |

## What comes from where

**From 01 Skogsstien**
- Hele paletten og regelen: bjørkehvit `#F6F1E4`, papir `#FCF9F1`, barksvart `#2B2118`, mose `#4F6B3A` / dyp mose `#34482A`, eng `#C9D6A3` / `#AFC385`, bark `#6B4A2F` / `#A57C55`, solokker `#E2A93B` (bare med mørk tekst), stisand `#F1DCA6`. Signaloransje `#C4461A` (tint `#F8DDCC`, tekst `#9C3410`) og Hard Stop-rød `#8E2A1E` er kun sikkerhet.
- Flat, enkel tegneseriestil med 2 px barksvart kontur på forgrunn og ingen kontur på landskap; Kari med grønn jakke, brun bob og ocker hjelm; de tre "kameraavstandene" (Figur, Kart, Nærbilde) gjør kursbildene ulike.
- Regelen om at feil svar vises i bark, riktig i mose, aldri i oransje.

**From 03 Årringer**
- Hele appen er ett tverrsnitt: 12 ringer = 12 kurssteg, fylt fra kjernen og utover; 20 barksegmenter = quizen; kjernen = Felthjelperen (hengelås til alt er fylt, deretter åpen).
- Bom i quizen blir åpninger i barken og knuter i kursringene; trykk på en knute for å lese steget på nytt.
- Glidebryter for hengselbredde som endrer et ocker bånd på tverrsnittet i sanntid; hold-ring i Safety Gate som fylles som en årring; Kurs, Quiz og Felthjelper som lag av samme stubbe (zoom, ikke sidebytte).

**From 02 Feltdagboka**
- Kursoversikten som innholdsfortegnelse ("Innhold"): nummererte steg med prikkete ledelinje til sidetall, blyantaktig hake i margen og "Les igjen" på ferdige steg, grønt bokmerkebånd og "du er her" på nåværende steg, senere steg synlige men låst, strektelling (7 av 12) i toppen, og quiz og Felthjelper som siste rader.

**What had to change to make them fit**
- 03 hadde honning/valnøtt/salvie og ember. Alt er tegnet om i 01-paletten: ringer i eng/sand, ocker for gjeldende ring, mose for riktige segmenter, bark for knuter. Ember er erstattet av signaloransje, og oransje brukes ikke lenger til knuter eller tapte segmenter (det var et brudd på 01-regelen), derfor er knuter mørk bark med sandkant.
- 02 var håndskrift, rutepapir og lapper. Her er innholdet krisp systemsans med serif-overskrifter; håndskrift (`Bradley Hand`/`Segoe Print`-stack) brukes bare til "du er her". Bokmerkebåndet er flyttet utenfor haken så det ikke dekker avkrysningen.
- 02 hadde ingen sirkulær struktur. Innholdsfortegnelsen er derfor koblet til ringdiagrammet over: rad 8 og ring 8 er samme ting (ringen er ocker, med en strek til "Ring 8 · Fellekjeften"). Hintet "Trykk en rad, så lyser ringen" er løsningen på at 12 tynne ringer er vanskelige å treffe med tommel: lista er navigasjonen, ringene er status.
- 03 hadde ingen leselig tekst på ringene. Sidetall (s. 3, 5, 8 ...) er lagt til i lista fordi de gir ledelinjene mening og skiller "steg" fra "side".
- Nettfonter (Fraunces, Nunito, Figtree) er byttet med systemstabler: Georgia/serif til overskrifter og system-ui til UI.
- Rettelser fra tidligere runder: ordet "sertifikat" brukes ikke ("Bestått quiz er ikke et kursbevis og ingen godkjenning."), ingen overskrift lover "trygt".

## The dynamics

**Progression.** "Ferdig, neste ring" fyller gjeldende ring med eng/sand mens den neste ringen får ocker (kort stroke-animasjon eller bare fargeskifte). Hakene i innholdsfortegnelsen tikker av samtidig, og strekene i margen telles opp (4 + diagonal + 2 = 7). En liten ring-ikon i toppen av hvert steg viser hvor man er. "Les igjen" åpner et ferdig steg uten å endre fremgang; knappen heter da "Ferdig, tilbake til Innhold".

**Unlocking.** Ring 12 full: barken går fra stiplet (låst) til åpen, og quizen tilbys. Quiz 19/20: barken lukker seg, kjernen går fra hengelås til ocker med hake. Felthjelperen er åpen. Aldri grå: låst betyr stiplet kant og en liten hengelås.

**Transitions.** S0 til S1: stubben zoomer fra landingen ned i oversikten. S1 til S2: raden trykkes, ringen lyser, bildet vokser ut av ringen. Kurs til Quiz til Felthjelper: zoom ut og inn på samme stubbe. S5 feil: kamera trekker inn på kursringene og knutene lyser. S7: orange sikkerhetsport, så hold-ring; stripen "Motorsagen skal være AV" låses øverst resten av økta.

**Micro-interactions.** Glidebryteren (pilknapper ±1 % for tommel) endrer hengselbredden på tverrsnittet. Rekkefølge: løftet kort med skygge, og pilknapper som alternativ til å dra. Riktig svar fyller et barksegment i mose. Hold-ring fylles som en årring (2 s) og tømmes ved slipp. Advarsler faller ned over samtalen og blir stående. `prefers-reduced-motion`: alle zoomer og fyllinger blir hopp med fargeskifte.

## Palette

| Role | Hex |
|---|---|
| Ground | `#F6F1E4` |
| Surface | `#FCF9F1` |
| Text / outline | `#2B2118`, secondary `#5A4636` |
| Primary, correct answer | `#4F6B3A` (white 5.8:1), deep `#34482A` |
| Rings done | `#C9D6A3`, `#AFC385`, `#F1DCA6` alternating |
| Current ring, hinge, hold-ring | `#E2A93B` (only with dark text) |
| Bark, knots, locked outlines | `#6B4A2F`, `#A57C55` |
| Safety only | `#C4461A`, tint `#F8DDCC`, text `#9C3410` |
| Hard Stop | `#8E2A1E` with birch text |
| Illustration-only skin tone | `#E7BE96` (not used in UI) |

## Type
Overskrifter og tall: `Georgia, 'Times New Roman', serif`. UI og brødtekst: `system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif`. Håndskrift-aksent (bare "du er her"): `'Bradley Hand', 'Segoe Print', 'Comic Sans MS', cursive`. Ingen navngitte nettfonter.

## Illustration style
01s flate tegneserie: 2 px konturer, ingen gradienter. Kari: Figur (Steg 1, ocker bakgrunn), Kart ovenfra (Steg 7, eng, fallsone og 45° rømningsveier), Nærbilde i tverr/side (Steg 8, fellekjeften med ocker hengsel). Tverrsnittet gjenbrukes i quizen.

## Question types
1. Glidebryter: hengselbredde i % på et tverrsnitt som endrer seg (S4, Q7).
2. Rekkefølge: dra eller bruk piler (Q11).
3. Scenario: strømledning 15 m, tre 12 m, med forklaring og lenke til steget (Q15).
Neste i køen: velg riktig bilde 2×2, trykk på kickback-sonen.

## Safety states
Safety Gate: oransje flate over toppen, "SLÅ AV MOTORSAGEN FØR DU BRUKER DETTE.", avkrysning pluss hold-ring. Fast oransje stripe "Motorsagen skal være AV · hele økta" fra S7 til slutt, også på S10. Warnings: egne kort med oransje ramme og trekant, over samtalen. Hard Stop: full dyp rød, kryss over tverrsnittet, "Kontakt netteier. Ikke fell selv." og ingen input.

## The user's journey
Kari åpner landingen, ser en tom stubbe, starter. Hun fyller ringer på telefonen i hagen, og innholdsfortegnelsen viser hvor hun er. 17/20 gir tre knuter (ring 4, 6, 8); hun leser dem på nytt, tar quizen igjen, 19/20, kjernen åpnes, hun går gjennom Safety Gate. Per kan ikke hoppe over ringer; i S9 får han to stablede advarsler for gran 35 cm og skur 4 m. Assessor bruker DEMO-merket.

## Strengths
- Ett system (stubben) bærer fremdrift, lås, feil og belønning; innholdsfortegnelsen gir klar navigasjon og leserutine.
- Knutene gjør feil til en konkret vei tilbake.
- Sikkerhetsfargene står tydelig i en rolig, jordnær palett.
- Lett å bygge: SVG-ringer fra én funksjon, listen er vanlig HTML.

## Risks and weaknesses
- Lite plass til tekst på ringene; ringdiagrammet må være støtte, ikke navigasjon.
- Tett: S1 har ringdiagram + innholdsliste + knapp, tett på mobil.
- Sidetall i listen er en metafor uten egentlige sider; må forklares eller droppes.
- Ufylte ringer med tynn stiplet kant kan bli svake i sterkt lys.
- Lite humor ut over Kari og tegningene.

## Self-critique (1-10)
| | |
|---|---|
| Delight | 7 |
| Clarity | 8 |
| Safety visibility | 9 |
| Dynamics | 9 |
| Feasibility for one student | 8 |
