# 09 Fortellingen (The Story / Comic Strip)

**Navn:** Fortellingen. **Engelsk:** The Story.

**Idé i én linje:** Kurset er en tegneserie om Kari (med naboen Per som mentor: «ikke jobb alene»). Hver Course Step er ett panel. Når du består prøven, er historien kommet til «dagen før», Kari går ut av bildet, og Felthjelperen blir din egen historie med ditt tre og dine bilder.

## Dynamikken

- **Fremgang:** «Stripa» (S1) viser 12 ruter. Ferdige ruter er fargelagt, neste er en skisse, resten er blanke. «Ferdig, neste rute» fargelegger ruta og vender siden. Rutene åpnes én og én; ingen hopper over, heller ikke Per.
- **Opplåsing:** Etter rute 12 ligger stafettpinnen klar og prøven åpnes. Etter 19 av 20 går Kari ut av bildet. Siste panel viser Kari og Per, og ved siden av et tomt, stiplet panel merket «Rute 13. Ditt tre.». Det tomme panelet er Felthjelperen.
- **Overganger (stille bilder, ingen video):** sidevending med en kort glidning på 250 ms (ease-out) mellom ruter. Fargen «fylles» i ruta på 400 ms. Hengelåsen vippes opp (to bilder) når prøven eller Felthjelperen åpnes. Ved overgangen til sikkerhetsbekreftelsen skifter tonen brått: tegneserien forsvinner og flate rødoransje flater tar over.
- **Mikrointeraksjoner:** svaralternativ som «tennes» i sennep, svarforklaring som glir opp med lenke til ruta, knapp som er låst til avhuking på Safety Gate, varselkort som stables ett og ett, «Motorsagen skal være AV»-stripe som ligger fast.
- **Feil svar** er ull-grå og nøytrale. Rødoransje brukes bare til fare.

## Palett

| Hex | Rolle |
|---|---|
| #F6F0E4 | bakgrunn (varm krem) |
| #FFFDF8 | kort og papir |
| #2B2A26 | strek, tekst (varm nesten-svart) |
| #6A645A | sekundærtekst |
| #56693F / #3B4A2B | primærknapp og kant (mosegrønn) |
| #9DB36A / #AFBF8C / #DCE6D6 | løv, bakke, himmel i panelene |
| #E2B33C / #F6E3A6 | sennep: Karis vei, valgt svar, bildetekster |
| #B5694A / #7A4A32 | Karis jakke, tre og tak (aldri i UI) |
| #C63D16 | **bare fare:** Safety Gate, «AV»-stripe, varsler, Hard Stop (hvit tekst ca. 5:1) |
| #D6D0C3 | linjer, låste elementer |

## Typografi

Overskrifter: Bricolage Grotesque 700–800. Brødtekst og UI: Atkinson Hyperlegible (høy lesbarhet i sol). Bildetekster og bobler: Patrick Hand, bare i tegneseriepanelene og aldri i varsler. Fallback: Avenir Next / system-ui.

## Illustrasjonsstil

Enkel tegneserie: tykk mørk strek (2,5–5 px), flate farger, få hovedfarger. Hver rute har sin egen «kameravinkel»: totalbilde, sett ovenfra, nærbilde. Tallverdier står under bildet, aldri i en snakkeboble. Kari og Per er de samme figurene overalt. Brukerens egne bilder i Felthjelperen vises som ekte foto med hvit ramme, ikke som tegning, slik at det er tydelig hva som er din virkelighet.

## Spørsmålstyper (se 03-quiz.svg)

Scenario i Karis verden, sett rutene i rekkefølge, finn feilen i ruta, anslå på skala (hengsel i prosent).

## Sikkerhetstilstander (se 04-fieldhelper.svg)

- **Safety Gate (S7):** øvre del i rødoransje, «SLÅ AV MOTORSAGEN FØR DU BRUKER DETTE.» i 33 px, ingen figurer eller bobler. Avhukingsboksen må trykkes; «Start økten» er låst til da.
- **Fast stripe:** «Motorsagen skal være AV» i rødoransje på alle skjermer i økta, med av-symbol.
- **Varsler (S9):** egne kort utenfor chatten, rødoransje ramme og ikonfelt, stables. Eksempel: «Diameter 35 cm ≥ 20 cm» og «Bygning innenfor fallsonen».
- **AI-chatten:** flat tekst i rette bokser merket «FELTHJELPER · MASKIN». Ingen figur, ingen avatar. Planen gjentas tilbake, med «Jeg godkjenner ikke dette».
- **Hard Stop (S10):** hele skjermen skifter til rødoransje med stoppskilt: «Strømledning innenfor fallsonen. Kontakt netteier. Ikke fell selv.» Ingen chat og ingen flere råd.

## Brukerens reise

Kari: forsiden («Hvor begynner jeg?») → 12 ruter → prøven 17/20 → les rute 6, 8, 11 → 19/20 → overlevering → sikkerhetsbekreftelse → tre bilder av bjørka og en plan → risikosamtale. Per: samme kurs, ingen snarvei; grana hans gir to stablede varsler. Assessor: Demo-modus (S12) erstatter bilder med et testscenario, merket DEMO.

## Styrker

- Tydelig tone og egen identitet: fortellingen gjør kurset lett å huske og gir fremdrift å se.
- Overleveringen er en dramaturgisk hendelse, ikke bare en opplåst knapp.
- Sikkerhetsskjermene bryter bevisst stilen og blir derfor umulige å overse.

## Risiko og svakheter

- Mye tegnet innhold: 12 originale illustrasjoner pluss figurer i prøven. Det er det tyngste for én student.
- Tegneserietonen kan få noen til å ta faget lett; derfor kuttes den helt i Felthjelperen.
- Rødoransje (#C63D16) ligger nær rustjakka (#B5694A); jakka brukes aldri i UI.
- Patrick Hand er en nettfont; uten den faller bildetekstene tilbake til en annen karakter.

## Selvkritikk (1–10)

| Mål | Poeng |
|---|---|
| Delight | 9 |
| Klarhet | 8 |
| Sikkerhetssynlighet | 9 |
| Dynamikk | 8 |
| Gjennomførbarhet for én student | 6 |
