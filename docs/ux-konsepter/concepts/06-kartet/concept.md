# Konsept 06: Kartet / The Orienteering Map

**Norsk:** Kartet. **English:** The Orienteering Map.

**Ideen i én setning:** Felleklar er en topografisk kartverden sett ovenfra, og brukeren tegner opp *sitt eget kart* lag for lag (fallretning, fallsone på to trelengder, fluktveier på 45°) før sagen noen gang startes.

Filer: `00-flow.svg` (dynamikk S0–S12), `01-landing.svg`, `02-course.svg`, `03-quiz.svg`, `04-fieldhelper.svg`.

## Dynamikken

- **Fremdriftsmekanikk:** Hvert kurssteg legger ett lag på kartet. Start med blankt papir, ferdig kart etter steg 13. Kurset er en løype, ikke en liste.
- **Låsing og opplåsing:** Bare ett steg er åpent, resten er lysegrå. Fullført steg tegner laget og åpner neste. Quizen åpner når siste lag er tegnet. Felthjelperen er en låst fane som viser et kart over det som mangler (S6), med vei tilbake til kurs og quiz.
- **Quizen er en orienteringsløype:** 20 poster med start (trekant), kontroller (sirkler) og mål (dobbel sirkel). Riktig svar stempler posten og tegner svaret inn på kartet. Bommede poster blir røde kryss og lenker til kurslagene (S5 fail).
- **Overganger (beskrevet, siden produktet bruker stillbilder):** Nytt lag «tegnes» ved at linjen vises med en rask kant-for-kant-avdekking, ca. 300 ms med ease-out. Ved bestått heises et flagg og låsen på Felthjelper-fanen åpnes. Ingen konfetti. Ved Hard Stop fylles hele skjermen oransje uten animasjon, og chatten forsvinner.
- **Mikro-interaksjoner:** Fluktvei-punkter snapper til hele 5°, med vinkelen live. Sjekkbokser i Sikkerhetssjekken våkner knappen først når begge er krysset av. Skissen i Felthjelperen oppdateres i det AI-en har forstått noe (diameter, avstand), og det nye elementet får en ring en kort stund.
- **Felthjelperen:** AI-ens forståelse tegnes på en enkel planskisse ved siden av samtalen. Advarsler vises som farekart-symbol på skissen OG som egne kort som stables. Eldre kort kollapser til én linje, nyeste er åpent. Planen gjentas i en egen boks, og «Motorsagen skal være AV» ligger festet øverst hele økten.

## Palett

| Hex | Rolle |
|---|---|
| `#E9E3D3` | Arbeidsflate / bakgrunn rundt presentasjon |
| `#F6F2E7` | Papir, hovedflate i appen |
| `#ECE5D2` | Sekundærflate (chatboble, boks) |
| `#F1DC98` | Åpent lende (kartgrunn), brukes på kart |
| `#BC7A41` | Høydekurver (50 % opasitet) |
| `#26221C` | Tekst, ikoner, strek |
| `#5E5345` | Sekundærtekst (≥ 4.5:1 mot papir) |
| `#1E4A78` | Kartblå: handling, fallretning, Kari sin vei, lenker |
| `#3D6A2E` / `#A8CB8A` | Trær og vegetasjon |
| `#D9A52E` | Gul sag, advarselsaksent på mørk bunn |
| `#A63D0C` | Fare: fallsone, Advarsel, Hard Stop. Brukes aldri til noe annet |
| `#FBE4D4` | Advarselskort-bunn |

Fare er alltid brent oransje på en jordfarget flate, som orienteringskartets «forbudt»-farge. Kontrast for tekst er ≥ 4.5:1 (hvit på `#A63D0C` ca. 6.5:1).

## Typografi

Barlow Condensed (overskrifter, kartmerking, etiketter) og Barlow (brødtekst), med systemfallbacks (Avenir Next, Roboto Condensed, system-ui). Smal, teknisk, lesbar ute i sol. Tabulære tall for tellere (Post 4 av 20).

## Illustrasjonsstil

Ovenfra-kart i enkel kartografisk tegneserie: jevn linjetykkelse, kurvelinjer som underlag, trær som grønne sirkler, bygninger som mørke firkanter, ett symbolspråk (trekant start, sirkel kontroll, dobbel sirkel mål, oransje trekant fare). Hvert kurssteg har sin egen tegning (verneutstyr, hakk, fluktveier), men alle deler kart-DNA. Fallretning er alltid blå pil, fallsone alltid stiplet oransje sirkel.

## Spørsmålstyper brukt

Plasser fluktveiene på kart (dra-og-slipp, 45°), anslag på kart (står boden i fallsonen?), trykk på hotspot (kastsektoren, sett fra siden). Resultatskjerm i bestått- og ikke bestått-variant.

## Sikkerhetstilstander

- **Sikkerhetssjekk:** helside, stor «SLÅ AV MOTORSAGEN FØR DU BRUKER DETTE.», to aktive avkrysninger, deaktivert knapp til begge er satt.
- **Fast påminnelse:** mørk stripe med «Motorsagen skal være AV» under toppfeltet på alle Felthjelper-skjermer.
- **Advarsel:** oransje kort med trekant og kilde, pluss samme fare som trekant-symbol på skissen. Kort stables.
- **Hard Stop:** hele flaten oransje, «STOPP», «Kontakt netteier. Ikke fell selv.», ingen flere råd, chatten lukket, kun henvisning og «Avslutt økten». Strømledning tegnes på skissen.
- Aldri «sertifikat», «du er klarert» eller «det er trygt». Bestått-skjermen sier eksplisitt at det ikke er et sertifikat.

## Brukerreisen (Kari)

Kari åpner startsiden på mobilen i hagen og ser et ferdig tegnet eksempelkart for bjørka ved gjerdet. Hun starter kurset på blankt kart, tegner et lag per steg og kommer til quizen. Første forsøk: 17/20, tre bommede poster lenker til steg 8, 11 og 3. Hun leser dem, tar «Prøv igjen» (ny løype, halvparten byttes) og får 19/20. Felthjelperen åpnes, hun bekrefter Sikkerhetssjekken og laster opp bilder. Per sin reise følger samme vei, men han møter to stablede advarsler (diameter 35 cm, uthus 4 m unna) og et Hard Stop når han nevner strømledningen.

## Styrker

- Én metafor bærer alt: kurs = tegne kart, quiz = løype, Felthjelper = plan på kartet. Det gir en følt fremdrift uten poeng og merker.
- Sikkerhet er strukturelt: fallsone og fare er faktisk innhold i kartet, ikke pynt.
- AI-ens forståelse er synlig og kan korrigeres (skissen).
- Edru tone: kart og kompass passer til alvoret.

## Risikoer og svakheter

- Mange egentegnede kart-SVG-er (en per steg, en per spørsmål) er mye illustrasjonsarbeid.
- Brukere uten orienteringsvane må lære symbolene; tegnforklaring trengs.
- Planskissen i Felthjelperen er generert fra AI-svar, og feil tolkning kan gi feil skisse. Må kunne rettes («Nei, rett opp») og merkes som AI-forståelse, ikke fasit.
- Ovenfra-perspektivet passer dårlig for noen temaer (hakk og hengsel sees best fra siden), så noen steg trenger sideriss.
- Skisse i Felthjelperen er ikke i full målestokk i alle tilfeller; må merkes tydelig.

## Selvkritikk (1–10)

| Kriterium | Score | Kommentar |
|---|---|---|
| Delight | 8 | Kartet som vokser er genuint gledelig, uten å bli barnslig |
| Clarity | 8 | Tydelig struktur; symbolspråket krever liten læring |
| Safety visibility | 9 | Fast stripe, dobbel koding (symbol + kort), full-flate Hard Stop |
| Dynamics | 8 | Lag, løype, låser og skisse som oppdateres gir tydelig bevegelse |
| Feasibility (én student) | 6 | Kartlogikk og snapping i SVG er gjennomførbart, men mange tegninger og en dynamisk skisse er krevende |
