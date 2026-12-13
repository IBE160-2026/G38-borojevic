# Konsept 07: Årstidene (The Seasons)

**Idé:** En rolig, levende hage der lyset og årstiden bærer fremdriften. Kurs er morgen, Quiz er middag, Felthjelper er kvelden før jobben (Per på verandaen). Sikkerhetsoransje er den ene fargen som aldri skifter.

## Dynamikken

- **Fremdrift:** Sola over kursstien stiger for hvert steg ("Ferdig, neste: sola stiger"). Under quizen vandrer den over himmelen (spørsmål 7 av 20 = tidlig middag, 18 = ettermiddag). Himmelstripen er alltid dekor, aldri eneste fremdriftsindikator (tekst "Steg 6 av 12" står ved siden av).
- **Lås og opplåsing:** Quiz og Felthjelper vises med lås i fanene. Siste kurssteg gjør himmelen lysere og åpner Quizen (S3). Bestått quiz = en rolig soloppgang og en åpnet lås, ikke konfetti. Felthjelperen kommer som kveld: skjermene bytter til lampelys.
- **Overganger:** Hver del har sitt lys (morgen/middag/kveld), og overgangen mellom dem er en langsom toning av himmelbåndet (ca. 600 ms, ease-out). Ved prefers-reduced-motion byttes fargen uten animasjon.
- **Mikrointeraksjoner:** Valgt svar får tykk lingonrød kant og hake. Sant/usant åpner et "hvorfor"-kort som glir ned. Glidebryteren har − og + for tommelen. Ved ikke bestått ligger treet i frostgrått lys med de tapte temaene som lenker. Siste steg viser et lite hekke-reir om våren, frost på støvlene om vinteren.
- **Årstiden** i landskapet følger kalenderen (nå desember: vinter). Kursinnholdet er likevel hele året: sommer = fugler og løv som skjuler råte, vår = hekketid, høst = løvfall, vinter = praktisk felletid, men glatt.
- **Bevegelse i ord:** Alt er stillbilder. "Animasjon" = fargeovergang i himmelbåndet, sola som flytter seg ett hakk, kort som glir inn. Ingen partikler.

## Palett

| Rolle | Navn | Hex |
|---|---|---|
| Bakgrunn | Bjørkepapir | #F7F2E8 |
| Flate | Bjørkebark | #E9E1CF |
| Tekst | Granskog-mørk | #17261F |
| Sekundærtekst | Mose-grå (ikke grå på farge) | #4B5A52 |
| Primærhandling | Tyttebær | #9B2335 (hvit tekst 7,8:1) |
| Merke/komponent | Gran | #2D5546 / #6E9983 |
| Aksent høst | Oker | #C98A1B / #F2DFAE |
| Frost | Frostblågrå | #DCE6EB / #4A6272 |
| **Sikkerhet (fast)** | Signaloransje | #FF7A1A, tint #FFE6D0, svart tekst 7,3:1 |

Oransje brukes bare til varsler, Hard Stop, "Motorsagen skal være AV" og DEMO-merke. Tyttebær er handling og Karis vei, aldri varsel.

## Typografi
Varm humanistisk serif for overskrifter (Fraunces, fallback Georgia). Ren system-sans for UI (system-ui). Sikkerhetsskjermer bruker fet sans, store bokstaver, for at de ikke skal føles "myke".

## Illustrasjonsstil
Myke tegneserie-skisser med jevn mørk strek (3 px), fylte flater, små smådetaljer: reir med egg i våren, meise på grenen i vinteren, ekorn i høstsnittet, kaffekopp med damp hos Per. Samme bjørk i fire årstider er stripen på startsiden (vinter fremhevet). Hvert kurssteg har egen scene og egen årstid (steg 1 vinter, steg 5 vår ovenfra, steg 6 høst i snitt), men samme strek og palett. Ingen solstråler (unngår lastede symboler); sola er en myk sirkel med glød.

## Spørsmålstyper
1. Velg riktig bilde (2×2) med årstidsscener (fluktveier ovenfra, hver på ulik årstid).
2. Sant/usant med "hvorfor" og kilde (sommerløv skjuler råte).
3. Anslå på glidebryter (brudd-listens bredde i % av diameter, med − og +).
4. Vurder situasjonen (Kari og kraftlinjen, 15 m / 12 m).

## Sikkerhetstilstander
- **Fast linje øverst** "Motorsagen skal være AV" (oransje, svart tekst, varseltrekant) i hele Felthjelperen.
- **Varsler** er egne kort utenfor chatten, oransje kant 3 px og lys oransje flate, trekantikon, flere kan stables (Per: diameter 35 cm og bygning i fallsonen).
- **Safety Gate:** mørk grantone, oransje store bokstaver, aktiv avkryssing før knappen virker.
- **Hard Stop:** hel oransje flate, stopp-skilt, "Kontakt netteier. Ikke fell selv.", ingen flere råd, økten låst.
- Aldri "sertifikat", "klarert" eller "det er trygt". Bestått-skjermen sier eksplisitt at det ikke er et sertifikat.

## Brukerreisen
Kari åpner startsiden en vinterkveld på mobilen, ser bjørka i fire årstider, leser at fremdriften bare ligger i nettleseren og trykker Start kurset. Kurset føles som en morgen: sola stiger steg for steg. Quizen er middag; hun får 17/20, ser frostgrå himmel og tre lenker til stegene, prøver igjen med halvparten nye spørsmål og får 19/20: soloppgang, Felthjelperen låses opp. Safety Gate på kveldstid, opplasting av bjørka (15 cm), risikodialog. Per gjør det samme, men får to stablede varsler for granen som heller mot skuret.

## Styrker
- Sterkest følelse og eierskap av de ti: lys og årstid gir ekte dynamikk uten animasjon.
- Fremdrift, lås og bestått får meningsfull metafor (soloppgang).
- Kursinnholdet (hekketid, løv som skjuler råte) får et naturlig sted i designet.
- Sikkerhetsfargen er isolert og tydelig, også mot en myk verden.

## Svakheter og risiko
- Mye illustrasjon: 4 årstidsutgaver av hver scene er kostbart for en student. Tiltak: ett bjørketre i fire varianter som SVG-symboler, kursbilder i samme strek.
- Det myke uttrykket kan bagatellisere alvoret. Tiltak: Safety Gate og Hard Stop bryter uttrykket helt med mørk/oransje flate.
- Lys-per-del kan misforstås som tema (mørk/lys). Tiltak: kontrasten holdes ≥ 4,5:1 i alle lys, og tekst ligger alltid på papirflate, ikke på himmelen.
- Årstid etter kalenderen betyr at sommerutgaven først testes i juni.
- Serif-bredde varierer mellom skrifter: overskrifter må brytes manuelt.

## Selvkritikk (1 til 10)
- Delight: **9**
- Clarity: **8**
- Safety visibility: **8**
- Dynamics: **9**
- Feasibility for one student developer: **6**
