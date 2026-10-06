# Tilbakemelding på product brief

| | |
|---|---|
| **Gruppe** | G38 – G38-borojevic |
| **Product brief** | `docs/brief.md` (commit `ed54d7e`) |
| **Tilbakemelding fra** | Faglærer i IBE160 (utarbeidet med KI-støtte) |
| **Dato** | 2026-10-06 |

## Samlet vurdering

- **Godt utgangspunkt med justeringer.** Gruppen kan gå videre og innarbeide punktene under.

**Det som er bra:**

1. Problemet er godt begrunnet og konkret. Det finnes ikke krav om opplæring for privatpersoner som feller trær på egen eiendom, og dere peker på et tydelig gap mellom «se en YouTube-video» og «book et todagerskurs». De tre brukersituasjonene (kommende selvfeller, rusten bruker og kursdeltaker) er tydelige og har hvert sitt suksessmål.
2. Dere har tatt sikkerhetsansvaret på alvor. Appen skal aldri si at brukeren er «klarert», felthjelperen skal bare brukes før kuttet med sagen avslått, og listen over hva som er ute (rigging, store eller svekkede trær, kvisting) er tydelig.
3. Omfanget er bevisst dimensjonert: stillbilder og skisser i stedet for video og 3D, ingen brukerkontoer og fremdrift lagret lokalt. Det er fornuftige valg for et lite team.

**De viktigste endringene:**

1. **Beskriv hvordan dere kontrollerer at fagstoffet og KI-rådene er riktige.** Dette er prosjektets største risiko. Både kursinnholdet og svarene fra KI-veilederen og felthjelperen handler om sikkerhet, og feil kan føre til skade. Briefen sier at innholdet skal være «gjennomgått mot vanlig norsk/skandinavisk praksis», men ikke av hvem eller mot hvilke kilder. Angi faglige kilder (for eksempel kursmateriell eller veiledere fra etablerte kurstilbydere) og hvem som kan gå gjennom innholdet.
2. **Gjør suksesskriteriene for KI testbare.** «Ved gjennomgang av eksempeløkter … spør den om fluktvei og helling når de mangler» er et godt utgangspunkt. Lag et fast sett med testscenarioer (bilde + beskrivelse) med forventede påpekninger, og bruk dem hver gang dere endrer prompt eller modell.
3. **Planlegg kjøring uten egen API-nøkkel.** KI-veilederen og felthjelperen med bildeanalyse krever en språkmodell som kan lese bilder. Beskriv hvordan sensor kan kjøre appen, for eksempel med egen nøkkel via `.env.example` og en demomodus med lagrede svar. Kurset og quizen bør fungere helt uten nøkkel.

## Vanskelighetsgrad og gjennomførbarhet

### Vurdert vanskelighetsgrad

- **Middels**

**Sammenlignbart med:** 8) Foredragsnotater – sammendrag og quizgenerator (enkel) for kurs- og quizdelen, men felthjelperen med bildeanalyse og KI-veilederen løfter prosjektet til nivået for 7) Kurs-FAQ-chatbot (middels). Kravene til korrekthet og trygghet i KI-svarene er høyere enn i de fleste forslagene.

**Begrunnelse:**

| Faktor | Nivå (lav / middels / høy) | Kommentar |
|---|---|---|
| Domenelogikk – hvor mange og hvor kompliserte regler og beregninger må stemme? | middels | Lite beregning, men fagstoffet om felling (styrekutt, brytekant, bakkutt, kiler, fluktvei) må være faglig riktig. Quizlogikken med 80 % beståttgrense og opplåsing er enkel. |
| Datamodell – antall entiteter og relasjoner mellom dem | lav | Kurssteg, quizspørsmål og lokal fremdrift. Ingen brukerkontoer eller database er nødvendig. |
| Brukere, roller og innlogging | lav | Ingen kontoer i v1. Det er et godt valg. |
| KI-funksjonalitet i appen, f.eks. kall til språkmodell, prompts i koden og håndtering av usikre svar | høy | To KI-funksjoner: en veileder med fritekst og en felthjelper med inntil fem bilder. Promptene må styre bort fra «du er klarert»-svar og alltid spørre om fluktvei og helling. |
| Integrasjoner og eksterne tjenester, f.eks. API-er, betaling og e-post | middels | Ett API for språkmodell med bildestøtte. |
| Sanntid, samtidighet eller flere brukere som påvirker hverandre | lav | Ingen. |
| Filhåndtering, f.eks. opplasting, PDF-lesing og eksport | middels | Opplasting av inntil fem bilder fra mobil, med størrelsesbegrensning og komprimering. |
| Sikkerhet og personvern | middels | Bilder kan vise eiendom og personer. Avklar at bildene ikke lagres, eller hvor lenge, og hva som sendes til KI-tjenesten. |

**Hva vanskelighetsgraden betyr for dere:**

- _Middels:_ Et godt balansert valg. Pass på at kjerneflyten blir ferdig og stabil før dere legger til mer. For dere betyr det at kurs og quiz bør være ferdig og kvalitetssikret før dere bruker mye tid på felthjelperen.

### Gjennomførbarhet med BMAD og Claude Code

Dere skal planlegge med BMAD (product brief → PRD → arkitektur → epics og stories) og implementere med Claude Code. Vurderingen under tar hensyn til at det må være tid til hele denne flyten, og til testing, retting og README til slutt.

| Spørsmål | Vurdering (OK / risiko / stor risiko) | Kommentar |
|---|---|---|
| **Tid og omfang** – kan v1 realistisk bli ferdig og stabil i løpet av semesteret, med tid til flere iterasjoner? | risiko | Koden er overkommelig. Risikoen ligger i innholdet: tekst, skisser og quizspørsmål for hele felleprosessen, gjennomgått faglig. Det tar tid og bør planlegges som egne oppgaver. |
| **BMAD-flyten** – er briefen konkret nok til at PRD, arkitektur og stories kan lages uten store hull, og blir det overkommelig mange stories? | OK | Briefen er konkret, med tydelige deler og grenser. PRD-en kan bygges direkte på den. |
| **Egnet for Claude Code** – bruker løsningen en vanlig, godt dokumentert teknologistakk som Claude Code håndterer godt, eller krever den nisjeteknologi, spesialmaskinvare eller mye manuell konfigurasjon? | OK | En responsiv webapp med lokal lagring og ett LLM-API er godt egnet. |
| **Kontroll på KI-ens arbeid** – kan gruppen selv avgjøre om koden gjør det riktige? Krever domenet kunnskap gruppen ikke har, f.eks. avanserte beregninger eller fagregler, så er det vanskelig å kvalitetssikre. | stor risiko | Hvis ingen i gruppen har fagkompetanse på felling, er det vanskelig å avgjøre om kursinnholdet og KI-rådene er riktige. Det gjelder også innhold som Claude Code hjelper med å skrive. Beskriv kilder og faglig gjennomgang. |
| **Testbarhet** – finnes det tydelige regler og forventede resultater som tester kan skrives mot? | risiko | Quiz, beståttgrense, opplåsing og advarsler kan testes godt. KI-svarene må testes med faste scenarioer og en sjekkliste for hva svaret skal inneholde og aldri inneholde. |
| **Kjørbar for sensor** – kan appen kjøres lokalt etter README, uten gruppens nøkler, betalte kontoer eller egen infrastruktur? | risiko | Kurs og quiz kan kjøre uten nøkkel. KI-delene trenger en nøkkel. Planlegg `.env.example`, tydelig beskrivelse i README og en demomodus. |
| **Avhengigheter og kostnader** – krever løsningen betalte API-er, f.eks. språkmodeller, og finnes det en plan for kostnad, testmodus eller mock-data? | risiko | Bildeanalyse koster mer enn tekstkall. Planlegg en grense for antall og størrelse på bilder, og lagrede svar for testing. |

**Konklusjon om gjennomførbarhet:**

- **Gjennomførbart med justert omfang.** Se forslagene under.

**Forslag til justering av omfang eller vanskelighetsgrad:**

1. Bygg i denne rekkefølgen: (1) kurs med alle steg og skisser, (2) quiz med beståttgrense og opplåsing, (3) KI-veileder i kurset, (4) felthjelper. Da har dere en komplett app selv om felthjelperen blir enklere enn planlagt.
2. Hvis tiden blir knapp, begrens felthjelperen til ett bilde og et fast sett med oppklaringsspørsmål før KI-svaret, i stedet for inntil fem bilder og fri dialog.

## Hvorfor product brief er viktig for mappen

Product brief er utgangspunktet for PRD, arkitektur, stories og til slutt koden. Del 1 av mappen vurderes blant annet på om sensor kan følge en sporbar vei fra plan til ferdig app. Den vurderes også på om appen gjør det dere har beskrevet, om den er testet, om den er godt designet, og om den kan kjøres etter README. Et uklart, for stort eller for lite brief gjør alt dette vanskeligere senere. Det er mye enklere å rette nå enn sent i semesteret.

## 1. Gjennomgang av briefens deler

| Del av brief | Status | Kommentar |
|---|---|---|
| Executive Summary – er det klart hva appen er, og hvilket problem den løser? | OK | Tydelig: et lær-og-bevis-kurs og en felthjelper, og hva som skiller dem. |
| The Problem – er problemet konkret, med reelle situasjoner og brukere? | OK | Godt begrunnet med regelverk, kursformat og typiske ulykker. Det ville styrket briefen å oppgi en kilde for at privatpersoner «oftest blir skadet». |
| The Solution – beskriver løsningen brukeropplevelsen, ikke bare teknologi? | OK | Begge delene er beskrevet fra brukerens side, inkludert de blokkerende advarslene. |
| What Makes This Different – er vurderingen ærlig og realistisk? | OK | Ærlig: ingen teknisk fordel, verdien ligger i kombinasjonen og innrammingen. |
| Who This Serves – er primærbrukerne tydelige, og vet vi hva de trenger? | OK | Tre konkrete situasjoner med eget suksessmål. Aldersgrensen på 18 år er tydelig. |
| Success Criteria – kan kriteriene faktisk sjekkes eller testes? | Juster | «Quizen skiller» og «KI-en er nyttig og trygg» er gode ideer, men trenger et konkret testoppsett. Hvor mange testscenarioer, og hva må svaret inneholde? |
| Scope – er det klart hva som er med i første versjon, og hva som ikke er det? | OK | Svært tydelig, både med og uten. |
| Vision – henger visjonen sammen med resten uten å blåse opp omfanget? | OK | Visjonen bygger videre på samme idé uten å legge til nye store funksjoner. |

## 2. Utgangspunkt for del 1 av mappen

Punktene følger kriteriene i sensorveiledningen for del 1. Vektene i parentes viser hvor mye hvert kriterium teller i del 1.

| Kriterium i del 1 | Hva briefen bør legge til rette for | Status | Kommentar |
|---|---|---|---|
| **1. Prosess og KI-styring** (30 %) | Brief som er presis nok til at PRD og stories kan bygges direkte på den, slik at krav kan spores fra brief til kode. | Juster | Briefen er presis nok. Repoet har foreløpig bare briefen. Kjør BMAD-flyten videre i repoet, og lagre promptene for KI-veilederen og felthjelperen som versjonerte filer. Endringer i dem er gode spor av KI-styring. |
| **2. Funksjonalitet og omfang** (20 %) | Realistisk omfang for gruppen og semesteret: en tydelig kjerneflyt som kan bli ferdig og stabil, og nok innhold til å vise reell funksjonalitet. | OK | Kjerneflyten lær → quiz → felthjelper er tydelig og har passe omfang. |
| **3. Kvalitetssikring og testing** (15 %) | Suksesskriterier og funksjoner som er konkrete nok til å bli testtilfeller. | Juster | Lag tester for quiz og opplåsing, og et fast sett med KI-scenarioer med forventet innhold. Dokumenter faglig gjennomgang av kursinnholdet. |
| **4. Design og brukeropplevelse** (10 %) | Tydelige brukere og brukssituasjoner som designet kan bygges rundt, gjerne med de viktigste skjermbildene eller flytene skissert. | OK | Klar brukssituasjon, også på mobil ute ved treet. Tenk på lesbarhet i dagslys og store trykkflater. |
| **5. Kodekvalitet og arkitektur** (10 %) | Teknologivalg som er begrunnet og ikke mer komplekse enn appen trenger. | OK | Ingen kontoer og lokal lagring holder arkitekturen enkel. Nøkkelen til språkmodellen må likevel ligge på en server, ikke i nettleserkoden. |
| **6. README og kjørbarhet** (10 %) | Løsning som andre kan kjøre lokalt uten betalte kontoer, og uten tilgang til gruppens egne tjenester og nøkler. | Juster | Beskriv i README hvordan KI-delene kjøres med egen nøkkel, og hva som fungerer uten. |
| **7. Ryddighet i repoet** (5 %) | En plan for hvor hemmeligheter, testdata og dokumentasjon skal ligge. | Juster | Planlegg hvor kursinnhold, skisser, testbilder og prompts skal ligge, og bruk `.env.example` for nøkkelen. |

## 3. Neste steg for gruppen

1. Legg til et avsnitt i briefen om faglig kvalitetssikring: hvilke kilder kursinnholdet bygger på, og hvem som går gjennom det.
2. Lag 8–10 testscenarioer for felthjelperen (for eksempel tre som heller mot hus, manglende fluktvei, råte) med en liste over hva svaret skal og aldri skal inneholde.
3. Lag PRD-en med byggerekkefølgen kurs → quiz → veileder → felthjelper, og en seksjon om kjøring uten nøkkel.

Oppdater product brief i repoet når dere har gjort endringene, slik at historikken viser hvordan planen utviklet seg. Det er en del av prosessen sensor ser etter.
