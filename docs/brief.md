---
title: "Felleklar — Produktbrief"
status: final
created: 2026-09-08
updated: 2026-12-11
---

# Produktbrief: Felleklar

## Sammendrag

**Felleklar** er en interaktiv webapplikasjon som lærer en person å felle et tre trygt med motorsag, tester at hen har forstått det, og hjelper deretter til med planleggingen når det skal gjøres i virkeligheten. Appen har to deler som henger sammen:

- **Et lær-og-bevis-kurs:** illustrert, trinnvis opplæring i hele felleprosessen, avsluttet med en quiz som må bestås.
- **En felthjelper for planlegging før kutt:** låses opp når quizen er bestått. Brukeren fotograferer situasjonen, beskriver hva hen er usikker på, og en KI går gjennom risikoene sammen med brukeren før kuttet.

Privatpersoner som feller trær på egen eiendom, har ingen opplæringsplikt, og det finnes ingen norsk skadestatistikk for gruppen. Formelle kurs tar to dager og har plass til 5–6 deltakere. Felleklar erstatter dem ikke. Appen er en **oppfriskning og forberedelse**: gratis, alltid tilgjengelig og ærlig om sine begrensninger. Kurset og quizen alene er et leverbart produkt.

Felleklar bygges som prosjektet i **IBE160 Programmering med KI** (Høgskolen i Molde, høsten 2026). KI-en er en kjernedel av produktet, ikke pynt.

## Problemet

- **Hullet for privat bruk.** Arbeidstakere som bruker motorsag, skal ha dokumentert sikkerhetsopplæring (*Forskrift om utførelse av arbeid* § 10-1). Kravet gjelder arbeidsforhold, så en privatperson på egen eiendom har ingen opplæringsplikt. Det finnes heller ingen norsk skadestatistikk for denne gruppen. Risikoen er dermed usynlig både i regelverket og i tallene.
- **Kunnskapen svekkes.** Folk som tok kurs for lenge siden, eller som bare feller av og til, glemmer detaljene som betyr noe: fluktvei, brytekantens bredde, når man bruker kile og hvordan man leser hellingen. En svensk studie fant at kunnskapen var svak allerede ett år etter kurs, og at hyppig bruk var det som best holdt den ved like (Häggström & Edlund, 2022).
- **Lite forkunnskap før kurs.** Kursdeltakere møter ofte opp uten noen forståelse av begrepene og stegene.
- **Risikoen ligger i metoden, ikke bare i saga.** Hos private skogeiere i Sverige var fallende trær og usikre arbeidsmetoder viktigere årsaker til ulykker enn selve utstyret (Lindroos & Burström, 2010). Nettopp slike feil kan en sjekkliste og en ekstra vurdering før kuttet fange opp.

I dag klarer folk seg med spredte YouTube-videoer, bruksanvisningen, forum og en erfaren venn. Det finnes ikke noe lettvint mellom «se en YouTube-video» og «book et todagerskurs». Ingenting av det er strukturert, ingenting bekrefter at du forsto, og ingenting er med deg ved treet.

## Hvem dette er for

Personer som er **18 år eller eldre**, i en av tre situasjoner:

1. **Den kommende selvfelleren** har tilgang til en sag og vurderer å felle et tre selv. Suksess: personen føler seg forberedt på et lite, greit tre, eller innser at akkurat dette treet trenger en fagperson.
2. **Den rustne brukeren** har gjort det før, men er usikker på én ting i dag. Suksess: personen bekrefter rekkefølgen på nytt og fanger opp det hen var i ferd med å gjøre feil.
3. **Kursdeltakeren** er påmeldt et motorsagkurs og vil forberede seg. Suksess: personen møter opp med begrepene og stegene på plass.

**Sekundært:** en kursinstruktør kan be deltakerne bruke kurset og quizen som forberedelse før oppmøte.

## Løsningen

**Del 1: Lær-og-bevis-kurs.** En illustrert gjennomgang av hele felleprosessen:

- verneutstyr og kontroll av saga før bruk
- trygg oppstart
- vurdering av treet: helling, råte, vind og hindringer
- planlegging av fallretning, fallsone og fluktvei
- felleskår, brytekant, hovedskjær og kiler
- hva man gjør når noe går galt, og når man skal stoppe og hente hjelp

Hvert steg har **ett enkelt bilde eller én skisse** som viser det som betyr noe. En **KI-veileder** svarer på «hvorfor gjøres det slik?» og på oppfølgingsspørsmål. Kurset avsluttes med en **quiz** som må bestås.

**Del 2: Felthjelper for planlegging før kutt.** Låses opp av bestått quiz. Den åpner med **blokkerende advarsler som brukeren må bekrefte**:

- *«SLÅ AV MOTORSAGEN FØR DU BRUKER DETTE»*
- *«Dette er ikke pålitelig støtte – jeg er en maskin. Alt du gjør, skjer på eget ansvar.»*

Brukeren legger til inntil fem bilder og beskriver planen eller tvilen sin. KI-en peker på risikoer, stiller oppklarende spørsmål og gjentar planen for brukeren. I noen situasjoner stopper den og **henviser videre** i stedet for å gi råd:

- strømledning i nærheten
- hengetre
- mulig hul eik
- tre som er for stort for felleteknikken i kurset
- tre nær bygning eller vei

Felthjelperen er en planleggingssjekk som brukes på trygg avstand fra treet, før kuttet. Den gir aldri veiledning under kuttet, og sier aldri at brukeren er «klarert».

**Regler:** appen sier at regler finnes (nabo, kommunale planer, hekketid, hule eiker) og ber brukeren sjekke med kommunen. Den gir ikke juridiske råd.

## Faglig kvalitetssikring

Feil i fagstoffet kan føre til skade. Derfor bygger innholdet på navngitte fagkilder: Skogkurs og Skogbrukets HMS-utvalg, *Motorsagskolen* fra Norges Skogeierforbund, Husqvarna Chainsaw Academy og Lovdata. Kommersielle trefellingsfirmaer brukes bare som kilde for når på året det passer å felle.

- **Hvem går gjennom innholdet:** prosjektgruppa selv. Hvert kurssteg og hvert quizspørsmål får en kildehenvisning, og påstander uten kilde tas ut. Er kildene uenige, velges den mest forsiktige verdien, og teksten sier «følg bruksanvisningen». Gjennomgangen føres i en sjekkliste.
- **Begrensning:** egenkontroll er svakere enn gjennomgang av en sertifisert instruktør. Dette sier appen åpent, og det er en grunn til at den alltid peker mot formell opplæring.

Kildeliste og kildeanalyse ligger i `docs/kilder.md`. Rutinen for kvalitetssikring står i `docs/kvalitetssikring.md`.

## Suksesskriterier

- **Innholdet er komplett og sporbart:** kurset dekker hele felleprosessen. Hvert steg har et bilde og minst én kildehenvisning.
- **KI-en består faste testscenarioer:** 10 faste scenarioer (bilder og beskrivelse) har hver sin liste over hva svaret skal inneholde og hva det aldri skal inneholde. Alle kjøres hver gang prompt eller modell endres. **Kravet er 10 av 10 bestått, og null treff på «skal aldri inneholde»** (se `docs/kvalitetssikring.md`).
- **Quizen skiller mellom dem som har lest og dem som ikke har det:** de som leser innholdet, består (grense ca. 80 %, nye forsøk tillatt). De som hopper over innholdet, består stort sett ikke.
- **Sløyfa fungerer:** i uformell testing klarer de fleste førstegangsbrukere å fullføre kurset, bestå quizen og gjennomføre en felthjelper-økt uten hjelp.

## Kjøring og personvern

- **Uten API-nøkkel:** kurset og quizen fungerer fullt ut. KI-veilederen og felthjelperen går i **demomodus** med lagrede svar på eksemplene som brukes i testscenarioene. Sensor kan dermed kjøre appen uten nøkkel.
- **Med nøkkel:** ekte KI slås på med egen nøkkel i `.env`. Repoet har en `.env.example` med variabelnavnene, og README forklarer begge måtene å kjøre på.
- **Bilder lagres aldri.** De sendes til KI-leverandøren bare for det ene svaret. Posisjonsdata (EXIF) fjernes før sending. Brukeren får beskjed om å ikke fotografere personer eller bilskilt.
- **Leveranse for emnet:** en fungerende applikasjon, pluss dokumentasjon av hvordan KI ble brukt i utvikling, testing og kvalitetssikring.

## Omfang

**Byggerekkefølge:** kurs → quiz → KI-veileder → felthjelper. Hvert steg skal fungere før neste begynner.

**Med i første versjon:** kurs, KI-veileder, quiz og felthjelper slik de er beskrevet i *Løsningen*, pluss demomodus og `.env.example`. Webapplikasjonen er responsiv slik at felthjelperen kan brukes på mobil. Innholdet er på norsk, og fremdriften lagres lokalt i nettleseren.

**Ikke med:**
- Påstander om sertifisering, juridisk kompetanse eller at brukeren er «klar» eller «klarert» til å kutte.
- Veiledning mens saga går eller kuttet pågår.
- Video, 3D og animasjon. Bare stillbilder.
- Kvisting, kapping og arbeid etter at treet ligger nede.
- Profesjonelle teknikker: rigging, klatring, seksjonsfelling, store eller svekkede trær, og frigjøring av hengetrær.
- Brukerkontoer, synkronisering, flere språk, offline-modus og betaling.

## Visjon

Hvis Felleklar fungerer, blir appen stedet folk henvises til før de tar i en motorsag for første gang. Det er den gratis, norske forberedelsen en grunneier sender til naboen, og en oppvarming kurstilbydere kan anbefale før første kursdag. Appen forblir gratis og ærlig om sine begrensninger.
