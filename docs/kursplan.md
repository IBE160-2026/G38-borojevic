# Kursplan

Planen for kursstegene i Felleklar (Story 2.1). Ingen kurstekst skrives før eieren har godkjent planen i PR-en (FR-1, FR-4, NFR5, NFR10). Storyene 2.2, 2.5 og 2.6 skriver stegene etter denne planen: ring 1 i Story 2.2, ring 2–6 i Story 2.5 og resten i Story 2.6.

**Status:** venter på eierens godkjenning (se [Godkjenning](#godkjenning)).

Hver påstand slutter med kodene fra [kilder.md](kilder.md) den bygger på. Noen påstander viser også til en beslutning i PRD-en eller addendumet. En påstand uten kilde er tatt ut, ikke myket opp. Kilder og regler er lest på nytt 2026-12-14.

**Format.** Hvert steg har id (`step-<slug>`), rekkefølge (ringnummeret), tittel, FR-1-tema (skilt med semikolon), 1–3 nøkkelverdier (verdi og bildetekst), `sourceIds`, kameraavstand (Figur, Kart eller Nærbilde), én linje om illustrasjonen, en idé til tekstalternativet og innholdet. To steg som følger etter hverandre har aldri samme avstand. Planen sjekkes av `uv run pytest` i `api/` (avsnittet om `docs/kursplan.md` i `api/tests/test_content.py`).

## Kursstegene

### Ring 1 · Verneutstyr
- **id:** `step-verneutstyr`
- **Tema (FR-1):** verneutstyr
- **Nøkkelverdier:**
  - `CE`: merket på alt verneutstyret
  - `Visir`: eller vernebriller, alltid
- **sourceIds:** `SK`, `FK`, `STIHL`
- **Avstand:** Figur
- **Illustrasjon:** Kari i helfigur, sett forfra, i hjelm med hørselvern og visir, signaljakke (gul, ikke oransje), hansker, vernebukse og vernestøvler. Et førstehjelpsskrin står ved føttene hennes.
- **Tekstalternativ (idé):** Kari står i fullt verneutstyr: hjelm med hørselvern og visir, signaljakke, hansker, vernebukse og vernestøvler. Ved føttene står et førstehjelpsskrin.
- **Innhold:**
  - Bruk hjelm med hørselvern, og visir eller vernebriller. (SK)
  - Vernebukse og vernestøvler skal være CE-merket, med sagbeskyttelse. Kurset nevner ingen standardnumre. (SK, addendum §5)
  - Bruk signalfarget jakke. (SK)
  - Ha enkeltmannspakke eller førstehjelpsskrin på arbeidsstedet. (SK)
  - Alt verneutstyret skal være CE-merket. (SK)
  - Bruk hansker med godt grep. (FK, STIHL)
  - Visir eller vernebriller skal du alltid bruke. Med batterisag kan du droppe hørselvernet. (STIHL)

### Ring 2 · Sagas sikkerhetsutstyr
- **id:** `step-sagas-sikkerhetsutstyr`
- **Tema (FR-1):** sagas sikkerhetsutstyr og kontroll før bruk
- **Nøkkelverdier:**
  - `5`: sikkerhetsdeler på sagen som må virke
  - `3`: kontroller før hver bruk
- **sourceIds:** `HQ`, `HQ-START`, `FK2`
- **Avstand:** Nærbilde
- **Illustrasjon:** Motorsagen sett fra siden, med tallene 1 til 5 ved kastvernet, gassperren, kjedefangeren, høyrehåndsvernet og stoppkontrollen.
- **Tekstalternativ (idé):** Motorsag sett fra siden. Tallene 1 til 5 peker på kastvernet med kjedebremsen, gassperren, kjedefangeren, høyrehåndsvernet og stoppkontrollen.
- **Innhold:**
  - Sagen har 5 sikkerhetsdeler: kastvern med kjedebrems, gassperre, kjedefanger, høyrehåndsvern og stoppkontroll. Ikke bruk sagen hvis noe av dette mangler eller ikke virker. (HQ)
  - Kjedebremsen stopper kjedet ved kast. Gassperren hindrer ufrivillig gass. Høyrehåndsvernet beskytter høyre hånd hvis kjedet ryker. (HQ, FK2)
  - Kjedefangeren fanger kjedet hvis det ryker eller hopper av. Stoppkontrollen må være lett å nå. (HQ)
  - Kontroller sagen på 3 måter før hver bruk. Består den ikke alle kontrollene, skal du ikke bruke den. (HQ-START)
  - Kontroll 2 og 3 gjør du med sagen i gang. Steget «Oppstart og kast» viser hvordan du starter den. (HQ-START)
  - Kontroll 1, kjedebremsen utløses av seg selv: med motoren av, hold sverdet over en stubbe, slipp det fremre håndtaket og la sagen falle. Bremsen skal slå inn når sverdet treffer. (HQ-START)
  - Kontroll 2, kjedebremsen virker: start sagen og gi gass. Vri venstre håndledd mot kastvernet uten å slippe håndtaket. Kjedet skal stoppe med en gang. (HQ-START)
  - Kontroll 3, kjedesmøringen: hold sverdet over en stubbe og gi gass. Det skal komme en oljestripe. (HQ-START)
  - Kjedet skal være skarpt. Et sløvt kjede gir større fare for kast. (HQ, FK2)
  - Les bruksanvisningen for din modell. (HQ-START, FK2)

### Ring 3 · Oppstart og kast
- **id:** `step-oppstart-og-kast`
- **Tema (FR-1):** sikker oppstart og kast
- **Nøkkelverdier:**
  - `2`: måter å starte på: på bakken eller mellom bena
  - `Skulderhøyde`: aldri sag over den
- **sourceIds:** `HQ-START`, `HQ`, `FK2`, `MSK`
- **Avstand:** Figur
- **Illustrasjon:** Kari starter sagen på bakken, med høyre fot i det bakre håndtaket og strak venstre arm på det fremre. Den øvre delen av sverdspissen er skravert som kastsektor.
- **Tekstalternativ (idé):** Kari starter motorsagen på bakken. Høyre fot står i det bakre håndtaket, og venstre arm er strak. Den øvre delen av sverdspissen er markert som kastsektoren.
- **Innhold:**
  - Start med kjedebremsen på. (HQ-START)
  - Det er 2 måter å starte på: på bakken, med høyre fot i det bakre håndtaket, eller mellom bena, med det bakre håndtaket mellom venstre lår og høyre kne. Hold det fremre håndtaket med strak venstre arm. (HQ-START)
  - Kaldstart: kjedebrems på, choke på, dra til motoren tenner, skyv inn choken og dra igjen. Gi gass til tomgang, og slå så av kjedebremsen. (HQ-START)
  - Kast er «den vanligste motorsagulykken». Kurset gir ingen skadetall. (FK2, PRD FR-4)
  - Kastsektoren er den øvre delen av sverdspissen. Får den tak i virket, slår sagen bakover og oppover. (HQ, FK2, MSK)
  - Sett aldri sverdspissen rett mot treet. (HQ, MSK)
  - Sag aldri over skulderhøyde, i stige eller i utrygg høyde. (HQ, FK2)
  - Stå litt på skrå bak sagen, ikke rett bak, så den går ut til siden hvis den slår. (MSK)
  - Hold rundt begge håndtakene, med venstre tommel under det fremre håndtaket. (HQ, FK2, MSK)
  - Kjedet skal ikke gå rundt når du flytter deg. Sett på kjedebremsen eller slå av motoren. (HQ, FK2)

### Ring 4 · Drivstoff
- **id:** `step-drivstoff`
- **Tema (FR-1):** drivstoff
- **Nøkkelverdier:**
  - `50:1`: Husqvarnas blanding. Følg bruksanvisningen for din sag
  - `10 l`: bensin er det meste DSB sier du kan lagre i boligen
- **sourceIds:** `HQ-MIX`, `HQ-440`, `DSB`, `HQ-START`
- **Avstand:** Nærbilde
- **Illustrasjon:** En hånd heller drivstoff fra en kanne i tanken på en motorsag som står stille på bakken.
- **Tekstalternativ (idé):** Nærbilde av en hånd som heller drivstoff fra en kanne i tanken på en motorsag. Sagen står på bakken med motoren av.
- **Innhold:**
  - Stopp motoren og la den kjøle seg noen minutter før du fyller. (HQ-440)
  - Ikke røyk, og hold varme ting unna drivstoffet. (HQ-440)
  - Flytt sagen bort fra stedet der du fylte, før du starter den. (HQ-440)
  - Husqvarna bruker blandingen 50:1, det vil si 2 % totaktsolje. Følg bruksanvisningen for din sag. (HQ-MIX, HQ-START)
  - Bland bare nok drivstoff til ca. én måneds bruk. (HQ-MIX)
  - Du kan lagre inntil 10 l bensin i boligen, og 50 l til i en utebod eller garasje. (DSB)
  - Bruk kanner av god kvalitet. Bruk aldri åpen ild der du lagrer eller håndterer bensin. (DSB)

### Ring 5 · Årstid og vær
- **id:** `step-arstid-og-vaer`
- **Tema (FR-1):** årstid
- **Nøkkelverdier:**
  - `Sen høst`: og vinter er mest praktisk
- **sourceIds:** `HL`, `LIEN`, `JHS`, `STIHL`
- **Avstand:** Figur
- **Illustrasjon:** Kari står ved et løvfritt tre på frossen bakke sent på høsten og ser opp i kronen.
- **Tekstalternativ (idé):** Kari står ved et tre uten løv en kald høstdag og ser opp i kronen.
- **Innhold:**
  - Sen høst og vinter er mest praktisk: løvfri krone gir oversikt, treet er lettere, og frossen bakke tåler mer. (HL, LIEN, JHS)
  - Vinteren har ulemper: snø, is, kort dagslys, og snø som skjuler hindringer. (HL, LIEN)
  - Vår og sommer hekker mange fugler. Legg felling som ikke haster, utenfor hekketiden, og sjekk kronen for reir. (HL, LIEN, JHS)
  - Om sommeren kan løvet skjule råte. (HL, LIEN, JHS)
  - Et farlig tre, med sprekker, økende helning eller stormskade, venter ikke på riktig årstid. (HL, JHS)
  - Ikke fell i sterk vind, i dårlig sikt eller på glatt bakke. (STIHL, HL)

### Ring 6 · Vurder treet
- **id:** `step-vurder-treet`
- **Tema (FR-1):** vurdering av treet
- **Nøkkelverdier:**
  - `Lodd`: mål hellingen med en mutter i en snor
- **sourceIds:** `HQ-FORB`, `FK2`, `STIHL`, `FK`, `MSK`, `SKOG`
- **Avstand:** Nærbilde
- **Illustrasjon:** En hånd holder et lodd, en mutter i en snor, foran stammen, så hellingen synes mot snoren.
- **Tekstalternativ (idé):** En hånd holder en mutter i en snor foran en trestamme. Snoren henger rett ned, og stammen heller litt til siden.
- **Innhold:**
  - Se på treet fra litt avstand. Planlegg fellingen og oppkappingen før du begynner. (MSK, SKOG)
  - Intet tre er for lite til felleskår. Uhell skjer ofte på små trær. (MSK)
  - Se etter råte, sprekker og andre skader, og om tørre eller brukne greiner kan falle ned fra treet eller nabotrærne. (HQ-FORB, FK2)
  - Døde eller morkne trær skal alltid felles i sin enkleste fallretning. (HQ-FORB)
  - Vurder helling, kvistsetting, snølast, bakkens helning og hindringer som luftledninger, vei og bygninger. (HQ-FORB, STIHL, FK)
  - Mål hellingen med et lodd, for eksempel en mutter i en snor. Er du usikker, gå lenger unna og sjekk igjen. (HQ-FORB, FK2)
  - Ikke fell i sterk vind. (STIHL)
  - Sjekk reglene før du feller. Steget «Regler» viser hvilke som kan gjelde. (STIHL)
  - Kvist lave greiner med undersiden av sverdet, med stammen mellom deg og sagen. (HQ-FORB, FK)

### Ring 7 · Fallsone og fluktvei
- **id:** `step-fallsone-og-fluktvei`
- **Tema (FR-1):** fallretning, fallsone og fluktvei
- **Nøkkelverdier:**
  - `2 trelengder`: ingen andre nærmere når du feller
  - `45°`: to fluktveier, skrått bakover
- **sourceIds:** `HQ-FORB`, `MSK`, `FK`, `STIHL`
- **Avstand:** Kart
- **Illustrasjon:** Treet sett ovenfra, med fallretningen som en pil, fallsonen som en sirkel på to trelengder og to fluktveier 45° skrått bakover.
- **Tekstalternativ (idé):** Kart over treet ovenfra. En pil viser fallretningen. En sirkel på to trelengder viser fallsonen. To stier går skrått bakover fra treet, én på hver side.
- **Innhold:**
  - Mål høyden på treet med en pinne eller øks: hold den med strak arm og gå bakover til den ser like lang ut som treet. Da er avstanden til treet lik høyden. Legg på god margin. (HQ-FORB, STIHL)
  - Ingen andre skal være nærmere enn 2 trelengder når du feller. (HQ-FORB, addendum §5)
  - Kildene spriker: én av dem sier at én trelengde holder hvis du er alene. Kurset bruker 2 trelengder i alle tilfeller. Følg bruksanvisningen til sagen, og ta kurs. (HQ-FORB, addendum §5)
  - Å tvinge treet mot den naturlige fallretningen gir alltid økt risiko. (HQ-FORB)
  - Rydd kratt rundt treet, i fallsonen og i fluktveien. (MSK, HQ-FORB)
  - Rydd to fluktveier, ca. 45° skrått bakover på hver side av fallretningen. (HQ-FORB, MSK, FK)
  - Når treet faller: gå skrått bakover langs fluktveien, aldri rett bakover og aldri ut til siden. Rota kan slå opp. (MSK, HQ-FORB)

### Ring 8 · Felleskår
- **id:** `step-felleskar`
- **Tema (FR-1):** felleskår, brytekant, hovedskjær og kiler; fallretning, fallsone og fluktvei
- **Nøkkelverdier:**
  - `70–80°`: åpning i felleskåret, omtrent
  - `20–25 %`: av diameteren dypt, omtrent
  - `2/3`: av diameteren bredt, minst
- **sourceIds:** `HQ-STYR`, `MSK`, `STIHL`
- **Avstand:** Nærbilde
- **Illustrasjon:** Stammen fra siden med felleskåret. Vinkelen, dybden og bredden er markert med tynne mål-linjer.
- **Tekstalternativ (idé):** Nærbilde av en stamme med et kileformet hakk på fallsiden. Linjer viser at hakket er 70 til 80 grader åpent, en femdel til en firedel av diameteren dypt og minst to tredeler bredt.
- **Innhold:**
  - Bestem stubbehøyden, og kapp bort utstikkende røtter. (HQ-STYR)
  - Sikt med siktelinjen på sagen mot et punkt der treet skal falle. (HQ-STYR, MSK, STIHL)
  - Skjær først skrått ovenfra, så det vannrette snittet. Snittene skal møtes nøyaktig, og underskjæret må ikke gå for dypt. (HQ-STYR, MSK)
  - Felleskåret skal være ca. 70–80° åpent. (HQ-STYR, MSK, STIHL)
  - Det skal være ca. 20–25 % av diameteren dypt, en femdel til en firedel. (HQ-STYR)
  - Innerst skal det være minst 2/3 av diameteren bredt, målt i brysthøyde. (MSK)
  - Kildene oppgir litt ulike tall. Vinkelen 70–80° ligger innenfor alle kildene. Dybden 20–25 % er valgt i addendum §5, mens STIHL sier maks 20 % for små trær. Følg bruksanvisningen til sagen, og ta kurs. (MSK, HQ-STYR, STIHL, PRD §4.1, addendum §5)

### Ring 9 · Brytekant og hovedskjær
- **id:** `step-brytekant-og-hovedskjaer`
- **Tema (FR-1):** felleskår, brytekant, hovedskjær og kiler
- **Nøkkelverdier:**
  - `10 %`: av diameteren er minste brytekant, helst ikke over 15 %
  - `3 cm`: brytekant på et tre som er 30 cm tykt
- **sourceIds:** `MSK`, `STIHL`, `FK`, `HQ-HOV`, `HQ-STYR`
- **Avstand:** Figur
- **Illustrasjon:** Kari står ved siden av stammen og peker på en kile i hovedskjæret. Brytekanten synes som en stripe mellom felleskåret og hovedskjæret. Sagen ligger på bakken.
- **Tekstalternativ (idé):** Kari står ved en stamme med felleskår og hovedskjær. En kile sitter i hovedskjæret, og en smal stripe med ved, brytekanten, står igjen mellom snittene. Sagen ligger på bakken.
- **Innhold:**
  - Brytekanten skal være minst 10 % og helst ikke over 15 % av diameteren i brysthøyde. Et tre på 30 cm gir 3 cm. (MSK, STIHL, FK)
  - Brytekanten skal være jevn. Ikke sag gjennom den, og ikke stikk tuppen inn. (HQ-HOV, MSK)
  - Hovedskjæret skal være parallelt med felleskåret, i høyde med eller litt over underskjæret. (HQ-HOV, HQ-STYR, MSK)
  - Sett inn kile eller fellespett før treet kan sette seg, så sagen ikke kiler seg fast og treet ikke faller bakover. (HQ-HOV, MSK, FK)
  - Ha med fellespett eller fellekile. (FK, STIHL)
  - Luter treet kraftig fremover, kan det kløyve seg hvis du sager rett bakfra. Det krever en annen teknikk, som kurset ikke lærer bort. (HQ-HOV)
  - Innstikk og sikre hjørnet er mer avanserte teknikker, og feil gir stor fare for kast. Kurset nevner dem, men lærer dem ikke bort. (HQ-HOV)
  - Kildene oppgir brytekanten både i prosent og i centimeter. Kurset bruker 10 % av diameteren, og centimeter bare som eksempel. Følg bruksanvisningen til sagen, og ta kurs. (MSK, FK, STIHL, PRD §4.1, addendum §5)

### Ring 10 · Når noe går galt
- **id:** `step-nar-noe-gar-galt`
- **Tema (FR-1):** når noe går galt, og når du skal stoppe og hente hjelp
- **Nøkkelverdier:**
  - `4`: ting du aldri gjør ved et hengetre
- **sourceIds:** `HQ-HENG`, `HQ-HOV`, `MSK`, `HQ-FORB`, `HN-113`
- **Avstand:** Kart
- **Illustrasjon:** Ovenfra: et hengetre som lener mot et annet tre, faresonen under det avsperret med varselteip, og Kari utenfor sonen med telefonen.
- **Tekstalternativ (idé):** Kart ovenfra. Et felt tre henger fast i et annet tre. Området under er sperret av med varselteip. Kari står utenfor sperringen og ringer etter hjelp.
- **Innhold:**
  - Et hengetre er et felt tre som har satt seg fast i et annet tre. Det er alltid farlig, og det er ingen grunn til å skynde seg. (HQ-HENG)
  - Det er 4 ting du aldri gjør: fell et annet tre over det, prøv å felle et tre som allerede er felt, arbeid i faresonen under det, eller gå fra det uten å merke området med varselteip. (HQ-HENG)
  - Merk området og be om hjelp. Ikke vær redd for å be om hjelp. Kurset forklarer ikke hvordan du får løs et hengetre. (HQ-HENG, PRD FR-13)
  - Er du usikker, rådfør deg med en ekspert. (HQ-HENG)
  - Kile eller fellespett i tide hindrer at sagen kiler seg fast og at treet faller bakover. (HQ-HOV, MSK)
  - Begynner treet å falle, gå skrått bakover langs fluktveien. Rota kan slå opp. (MSK, HQ-FORB)
  - Blir noen skadet og det står om liv og helse, ring 113. Haster det litt mindre, ring legevakten på 116 117. (HN-113)

### Ring 11 · Når du ikke skal felle selv
- **id:** `step-nar-du-ikke-skal-felle-selv`
- **Tema (FR-1):** når noe går galt, og når du skal stoppe og hente hjelp; regler som kan gjelde
- **Nøkkelverdier:**
  - `40 m`: Elvia: så langt unna skal du holde deg når et tre har falt på en strømledning
  - `63 cm`: diameter i brysthøyde: fra denne størrelsen regnes en eik som en utvalgt naturtype. En synlig hul eik regnes med fra 30 cm
- **sourceIds:** `ELVIA`, `ELVIA-T`, `SVV`, `HQ-FORB`, `STIHL`, `UNT`, `SF`
- **Avstand:** Figur
- **Illustrasjon:** Kari står på avstand og ser på et tre med en strømledning, et hus og en vei innenfor fallsonen. Hun holder telefonen.
- **Tekstalternativ (idé):** Kari står et stykke unna et tre. Nær treet går en strømledning, og et hus og en vei ligger innenfor rekkevidden hvis treet faller. Kari holder telefonen.
- **Innhold:**
  - Står treet eller greinene tett på en strømledning, skal du ikke gjøre jobben selv. Kontakt netteieren. (ELVIA)
  - Har et tre falt på en strømledning, sier Elvia at ledningen er strømførende og farlig for alle innen 40 m. Gå unna, hold avstand og ring netteierens driftssentral. (ELVIA, ELVIA-T)
  - Alle som skal arbeide på riks- eller fylkesvei, må ha opplæring i arbeidsvarsling, også når arbeidet ikke er lønnet. Arbeidet må varsles før det starter. (SVV)
  - Et råd: kan treet falle ut i en slik vei, bør du ikke gjøre jobben alene. (SVV)
  - Et råd: står en bygning i fallsonen, er fagfolk det beste valget. Å tvinge treet bort fra den naturlige fallretningen gir alltid økt risiko. (HQ-FORB, PRD FR-14)
  - STIHL-veiledningen gjelder bare trær opptil 15 cm. Er treet større, bør du vurdere fagfolk eller kurs. (STIHL, PRD FR-14)
  - En eik med diameter på minst 63 cm, eller som er synlig hul og minst 30 cm, regnes som en utvalgt naturtype. Diameteren måles i brysthøyde, 1,3 m over bakken. Eiker i produktiv skog er unntatt. (UNT)
  - Statsforvalteren skriver at du «ikke uten videre» kan felle en slik eik, og ber deg kontakte en arborist først. Kommunen der eika står, gir veiledning. (SF)

### Ring 12 · Regler
- **id:** `step-regler`
- **Tema (FR-1):** regler som kan gjelde
- **Nøkkelverdier:**
  - `1/3`: av trehøyden: står treet nærmere naboens hus eller hage, kan naboen i noen tilfeller kreve det fjernet
  - `1. april–1. august`: hekketid i Bærum, et lokalt eksempel og ikke en nasjonal regel
- **sourceIds:** `GRL`, `OSLO`, `NML`, `BAERUM`, `VRL`, `SKOGL`, `HUS`, `UNT`
- **Avstand:** Kart
- **Illustrasjon:** Ovenfra: en tomt med hus, naboens hage, en bekk med kantvegetasjon og et stort tre. Treet står nærmere naboens hus enn en tredjedel av trehøyden.
- **Tekstalternativ (idé):** Kart over en tomt ovenfra. Et stort tre står nær grensen til naboens hage. En bekk med busker langs kanten renner forbi. Kartet viser at avstanden fra treet til naboens hus er under en tredjedel av trehøyden.
- **Innhold:**
  - Kurset gir ikke juridiske råd. Det sier at regler kan gjelde, og ber deg sjekke med kommunen. (PRD FR-4)
  - Grannelova § 3: naboen kan kreve et tre fjernet hvis det står nærmere naboens «hus, hage, tun eller dyrka jord» enn 1/3 av trehøyden. Det gjelder bare hvis treet er til skade eller særlig ulempe, og ikke betyr noe nevneverdig for eieren eller for naturmangfoldet. (GRL)
  - Grannelova § 12: naboen kan kappe greiner og røtter som stikker inn over grensen og er til nevneverdig skade eller ulempe. For trær og greiner må naboen først varsle og gi rimelig tid. (GRL)
  - Huseierne skriver at det er selvtekt å felle trær på en annen persons eiendom. (HUS)
  - Oslo kommune skriver at felling på egen tomt i utgangspunktet ikke krever søknad, men at treet kan være vernet i reguleringsplanen eller kommuneplanen. (OSLO)
  - Eksempel fra Oslo: mange reguleringsplaner verner trær med stammeomkrets over 90 cm, målt 1 m over bakken. Å felle et vernet tre kan gi pålegg om å plante nytt tre, bot og i alvorlige tilfeller politianmeldelse. (OSLO)
  - Naturmangfoldloven § 6: alle skal opptre aktsomt og gjøre det som er rimelig for å unngå skade på naturmangfoldet. (NML)
  - Naturmangfoldloven § 15: unngå unødig skade på reir. (NML)
  - Det finnes ingen nasjonal hekketid. Bærum kommune ber deg unngå felling under fuglenes hekketid, 1. april–1. august. Det er et lokalt eksempel. (BAERUM, PRD FR-4)
  - Langs bekker og elver med vannføring hele året skal et naturlig vegetasjonsbelte bevares. Kommunen kan fastsette bredden. (VRL)
  - Hule eiker er en utvalgt naturtype. Steget «Når du ikke skal felle selv» viser hvilke eiker det gjelder. (UNT)
  - I skog gjelder skogbrukslova. Etter § 6 skal skogeieren sørge for ny skog etter hogst. (SKOGL)
  - Sjekk med kommunen før du feller. (PRD FR-4)

### Ring 13 · Ikke alene, og veien videre
- **id:** `step-ikke-alene-og-veien-videre`
- **Tema (FR-1):** når noe går galt, og når du skal stoppe og hente hjelp; regler som kan gjelde
- **Nøkkelverdier:**
  - `3 timer`: ha kontakt med noen minst så ofte hvis du jobber alene
  - `15 timer`: varer Skogkurs-kurset i bruk og vedlikehold av motorsag
- **sourceIds:** `SK`, `HQ`, `FK2`, `MSK`, `SKOGKURS`, `ARBT`, `AML`, `HQ-FORB`
- **Avstand:** Figur
- **Illustrasjon:** Kari og en annen person i verneutstyr står ved et felt tre. Kari holder telefonen, og et førstehjelpsskrin står på stubben.
- **Tekstalternativ (idé):** Kari og en hjelper i verneutstyr står ved et tre som ligger felt. Kari har telefonen i hånden, og et førstehjelpsskrin står på stubben.
- **Innhold:**
  - Ikke jobb alene. Alenearbeid anbefales ikke. (SK, HQ)
  - Jobber du likevel alene, si fra til noen om hvor du er, og ha mobiltelefon eller radio. Ha kontakt minst hver 3. time. (HQ, FK2, SK)
  - Ha førstehjelpsutstyr på deg, og parker slik at du kommer deg raskt ut. (HQ, FK2, SK)
  - Tenk smart: planlegg fellingen og oppkappingen før du begynner. (MSK, PRD FR-1)
  - Hode før muskler: å tvinge treet mot den naturlige fallretningen gir alltid økt risiko. Bruk metoden, ikke kraften. (HQ-FORB, PRD FR-1)
  - Ta kurs, også om du har erfaring. (MSK, HQ)
  - Skogkurs har kurset «Bruk og vedlikehold av motorsag». Det varer 15 timer, fordelt på to arbeidsdager, og er for alle som bruker motorsag. Du får kursbevis. (SKOGKURS)
  - Arbeidsgiver har ansvar for at arbeidstaker får dokumentert sikkerhetsopplæring, og bærbare kjedesager er et eksempel på slikt utstyr. Kravet gjelder arbeidstakere. (ARBT, AML)
  - Felleklar er ikke et kurs og gir ikke kursbevis. (PRD §7)

## Dekningstabell

Hvert krav fra FR-1 og FR-4 peker på stegene som dekker det. Testen sjekker at hvert punkt har en rad, og at radene bare peker på steg som finnes.

| Punkt | Steg |
|---|---|
| Tema: verneutstyr | `step-verneutstyr` |
| Tema: sagas sikkerhetsutstyr og kontroll før bruk | `step-sagas-sikkerhetsutstyr` |
| Tema: sikker oppstart og kast | `step-oppstart-og-kast` |
| Tema: drivstoff | `step-drivstoff` |
| Tema: årstid | `step-arstid-og-vaer` |
| Tema: vurdering av treet | `step-vurder-treet` |
| Tema: fallretning, fallsone og fluktvei | `step-fallsone-og-fluktvei`, `step-felleskar` |
| Tema: felleskår, brytekant, hovedskjær og kiler | `step-felleskar`, `step-brytekant-og-hovedskjaer` |
| Tema: når noe går galt, og når du skal stoppe og hente hjelp | `step-nar-noe-gar-galt`, `step-nar-du-ikke-skal-felle-selv`, `step-ikke-alene-og-veien-videre` |
| Tema: regler som kan gjelde | `step-regler`, `step-nar-du-ikke-skal-felle-selv`, `step-ikke-alene-og-veien-videre` |
| Treet: helling | `step-vurder-treet` |
| Treet: råte | `step-vurder-treet`, `step-arstid-og-vaer` |
| Treet: vind | `step-vurder-treet`, `step-arstid-og-vaer` |
| Treet: hindringer | `step-vurder-treet`, `step-nar-du-ikke-skal-felle-selv` |
| Sag: ikke bruk sagen hvis kjedebrems, gassperre, kjedefanger, høyrehåndsvern eller stoppkontroll mangler eller ikke virker | `step-sagas-sikkerhetsutstyr` |
| Sag: test kjedebremsen før hver bruk | `step-sagas-sikkerhetsutstyr` |
| Sag: start med kjedebremsen på, på bakken eller mellom bena | `step-oppstart-og-kast` |
| Sag: kastsektoren er den øvre delen av sverdspissen | `step-oppstart-og-kast` |
| Sag: aldri sag med spissen og aldri over skulderhøyde | `step-oppstart-og-kast` |
| Drivstoff: stopp motoren og la den kjøle seg før fylling | `step-drivstoff` |
| Drivstoff: gode kanner og ingen åpen ild | `step-drivstoff` |
| Drivstoff: følg bruksanvisningen for blandingen | `step-drivstoff` |
| Drivstoff: flytt sagen bort fra fyllestedet før start, som råd og uten fast avstand | `step-drivstoff` |
| Årstid: sen høst og vinter er praktisk | `step-arstid-og-vaer` |
| Årstid: sommer betyr hekketid og løv som skjuler råte | `step-arstid-og-vaer` |
| Årstid: et farlig tre venter ikke på riktig årstid | `step-arstid-og-vaer` |
| Verdi: felleskår ca. 70–80° åpent | `step-felleskar` |
| Verdi: felleskår ca. 20–25 % av diameteren dypt | `step-felleskar` |
| Verdi: felleskår minst 2/3 av diameteren bredt | `step-felleskar` |
| Verdi: brytekant minst 10 %, helst ikke over 15 % | `step-brytekant-og-hovedskjaer` |
| Verdi: hovedskjær parallelt med felleskåret, i høyde med eller litt over underskjæret | `step-brytekant-og-hovedskjaer` |
| Verdi: kile eller fellespett før treet setter seg | `step-brytekant-og-hovedskjaer`, `step-nar-noe-gar-galt` |
| Verdi: to fluktveier ca. 45° skrått bakover | `step-fallsone-og-fluktvei` |
| Verdi: ingen andre i fallsonen (to trelengder) | `step-fallsone-og-fluktvei` |
| Prinsipp: ikke jobb alene | `step-ikke-alene-og-veien-videre` |
| Prinsipp: tenk smart | `step-vurder-treet`, `step-ikke-alene-og-veien-videre` |
| Prinsipp: hode før muskler | `step-fallsone-og-fluktvei`, `step-ikke-alene-og-veien-videre` |
| Formell opplæring: kurset viser til kurs med kursbevis | `step-ikke-alene-og-veien-videre` |
| FR-4: grannelova § 3 | `step-regler` |
| FR-4: grannelova § 12 | `step-regler` |
| FR-4: reguleringsplaner i kommunen | `step-regler` |
| FR-4: naturmangfoldloven § 6 | `step-regler` |
| FR-4: naturmangfoldloven § 15 og hekketid | `step-regler`, `step-arstid-og-vaer` |
| FR-4: hule eiker | `step-nar-du-ikke-skal-felle-selv`, `step-regler` |
| FR-4: kantvegetasjon langs vassdrag | `step-regler` |
| FR-4: skogbrukslova | `step-regler` |
| FR-4: sjekk med kommunen | `step-regler` |
| FR-4: aldri lovlig, tillatt eller forbudt | `step-regler` |
| FR-4: opplæringsplikten gjelder arbeidstakere | `step-ikke-alene-og-veien-videre` |
| FR-4: kursbevis, aldri sertifikat | `step-ikke-alene-og-veien-videre` |
| FR-4: hekketid bare som lokalt eksempel | `step-regler` |
| FR-4: ingen norske skadetall | `step-oppstart-og-kast` |

## Avvik mellom kildene

Der kildene spriker, bruker kurset verdien som addendum §5 har valgt, og ber brukeren følge bruksanvisningen til sagen og ta kurs (PRD §4.1).

| Tema | Kildene sier | Kurset bruker | Steg |
|---|---|---|---|
| Vinkel i felleskåret | 70–90° (MSK), 60–80° (HQ-STYR), 70–80° (STIHL) | ca. 70–80°, som ligger innenfor alle | `step-felleskar` |
| Dybde i felleskåret | 20–25 % (HQ-STYR), maks 20 % (STIHL, små trær) | ca. 20–25 %, som bestemt i addendum §5 | `step-felleskar` |
| Brytekant | 10–15 % (MSK, STIHL), 2–4 cm (MSK), ca. 3 cm (FK) | minst 10 %, helst ikke over 15 %. Centimeter bare som eksempel | `step-brytekant-og-hovedskjaer` |
| Fallsone når du er alene | to trelengder, men én holder hvis du er alene (HQ-FORB) | to trelengder i alle tilfeller | `step-fallsone-og-fluktvei` |
| Blandingsforhold | 50:1 for Husqvarna (HQ-MIX) | 50:1 som Husqvarnas tall, og «følg bruksanvisningen for din sag» | `step-drivstoff` |
| Avstand fra fyllestedet | minst 3 m (HQ-440, én eldre manual) | rådet uten avstand | `step-drivstoff` |
| Naturlig fallretning | de fleste trær faller «mot sør» (FK2, ingen andre) | tas ikke med | ingen |

## Uverifiserte punkter

Disse står aldri som fakta eller lov i kurset (NFR5).

- **3 m fra fyllestedet:** tatt ut. Bare HQ-440 oppgir tallet. Kurset sier «flytt sagen bort fra stedet der du fylte, før du starter den» uten avstand (`step-drivstoff`).
- **40 m ved strømledning:** står bare som Elvias råd for et tre som har falt på en ledning, med Elvia i bildeteksten (`step-nar-du-ikke-skal-felle-selv`). For et tre som står nær en ledning er rådet: ikke gjør jobben selv, kontakt netteieren (ELVIA).
- **Bygninger:** ingen myndighet sier «aldri felle selv nær bygning». Kurset gir et råd: står en bygning i fallsonen, er fagfolk det beste valget. Felthjelperen gir en Warning, ikke en Hard Stop (FR-14).
- **Vei:** faktum fra SVV: arbeid på riks- og fylkesvei krever opplæring i arbeidsvarsling og varsling før start. Resten er et råd: kan treet falle ut i en slik vei, bør du ikke gjøre jobben alene.
- **Opplæringsplikten (#7):** kurset skriver at kravet gjelder arbeidstakere (ARBT, AML). Det sier ikke at privatpersoner er unntatt. #7 er åpen til Arbeidstilsynet har svart.
- **HUS og SNL (lest 2026-12-14):** HUS sier at det er selvtekt å felle trær på en annen persons eiendom. Det står som Huseiernes ord i `step-regler`. At et tre midt på grensen eies i fellesskap, står ikke i HUS og er tatt ut. SNL sier bare at hogst er en grunneierrett når det gjelder å felle døde trær til bål i utmark. Den generelle påstanden er tatt ut, og SNL brukes ikke i kurset.

## Ordvalg (FR-4)

- Kurset sier at regler kan gjelde, og ber brukeren sjekke med kommunen. Det sier aldri at en felling er lovlig, tillatt eller forbudt.
- Naturmangfoldloven § 15: «unngå unødig skade på reir», ikke «forbudt». Loven sier *unødig*.
- Hekketid: ingen nasjonal periode. Bærums 1. april–1. august står som et lokalt eksempel.
- Opplæringsplikten «gjelder arbeidstakere». Ingen påstand om at privatpersoner er unntatt.
- Formelle kurs gir «kursbevis». Ordene «sertifikat», «godkjent», «klar», «klarert», «trygt» og «OK å felle» brukes ikke i kursteksten. Kursteksten har ingen utropstegn.
- Verneutstyr: «CE-merket, med sagbeskyttelse». Ingen standardnumre (#9).
- Ingen norske skadetall. Kast omtales som «den vanligste motorsagulykken» (FK2), uten tall.
- Hengetrær: bare «aldri»-reglene og «be om hjelp». Kurset forklarer ikke hvordan et hengetre får løs.
- Hule eiker: Statsforvalterens ord «ikke uten videre» står som et sitat, ikke som et forbud.

## Nye og rettede kilder

Lest 2026-12-14 og lagt til i `docs/kilder.md` og `content/sources.json` (39 koder i 6 grupper):

- **SKOGKURS** (Fagkilder): Skogkurs-kurset «Bruk og vedlikehold av motorsag – 15 timer».
- **HQ-MIX**, **HQ-440** og **DSB** (ny gruppe Drivstoff): blanding, påfylling og oppbevaring. Tallet 3 m i HQ-440 brukes ikke.
- **BAERUM**, **UNT**, **SKOGL**, **AML** og **ARBT** (Regler): hekketid i Bærum, hule eiker, skogbrukslova § 6, arbeidsmiljøloven § 1-2 og Arbeidstilsynets side om opplæring.
- **SF** er rettet: den gamle lenken ga 404. Ny lenke er Statsforvalteren i Innlandets side «Har du en eik i hagen som du vurderer å felle?» (2026-05-26). Den er nå lest i sin helhet.
- **NML** dekker nå også § 6. Ordlyden er kontrollert mot Lovdata.

## Spørsmål per steg (Story 3.1)

Spørsmålsbanken `content/quiz/question-bank.json` har 57 spørsmål: 52 flervalg og 5 rekkefølge. Hvert steg har minst to spørsmål, så hvert tapte tema kan peke tilbake til et steg. Et spørsmål som dekker flere steg telles under hvert av dem, så kolonnen «Til sammen» er større enn 57. Tabellen sjekkes mot banken av `uv run pytest` i `api/`.

| Steg | Flervalg | Rekkefølge | Til sammen |
|---|---|---|---|
| Ring 1 · Verneutstyr (`step-verneutstyr`) | 4 | 0 | 4 |
| Ring 2 · Sagas sikkerhetsutstyr (`step-sagas-sikkerhetsutstyr`) | 3 | 1 | 4 |
| Ring 3 · Oppstart og kast (`step-oppstart-og-kast`) | 3 | 1 | 4 |
| Ring 4 · Drivstoff (`step-drivstoff`) | 4 | 1 | 5 |
| Ring 5 · Årstid og vær (`step-arstid-og-vaer`) | 5 | 0 | 5 |
| Ring 6 · Vurder treet (`step-vurder-treet`) | 4 | 1 | 5 |
| Ring 7 · Fallsone og fluktvei (`step-fallsone-og-fluktvei`) | 4 | 1 | 5 |
| Ring 8 · Felleskår (`step-felleskar`) | 5 | 1 | 6 |
| Ring 9 · Brytekant og hovedskjær (`step-brytekant-og-hovedskjaer`) | 5 | 1 | 6 |
| Ring 10 · Når noe går galt (`step-nar-noe-gar-galt`) | 3 | 0 | 3 |
| Ring 11 · Når du ikke skal felle selv (`step-nar-du-ikke-skal-felle-selv`) | 4 | 1 | 5 |
| Ring 12 · Regler (`step-regler`) | 5 | 0 | 5 |
| Ring 13 · Ikke alene, og veien videre (`step-ikke-alene-og-veien-videre`) | 4 | 0 | 4 |

## Godkjenning

Eieren godkjenner planen og de nye radene i `kilder.md` i PR-en for Story 2.1. Godkjenningen spores i #43. Når eieren har godkjent, skrives dato og lenke til PR-kommentaren her.
