---
title: "Felleklar — Tillegg til brief"
status: final
created: 2026-09-08
updated: 2026-12-11
---

# Felleklar — Tillegg til brief

Dette tillegget samler detaljer fra kartleggingen. De hører enten hjemme senere i løpet (PRD, arkitektur, kursinnhold), eller får ikke plass i en brief på 1–2 sider. Hver seksjon er merket med hvem den er for. Tall i hakeparentes, som [22], viser til kildelisten i `docs/research/domain-sikker-trefelling-motorsag-privatpersone-2026-12-11/research.md`.

## Felthjelperen: sikkerhetskrav (for PRD)

Begrunnelsen for kravene står i *Forkastet alternativ* nederst.

### Advarsler og sperre

- Felthjelperen er utilgjengelig til quizen er bestått.
- Hver gang brukeren åpner felthjelperen, vises en modal som må bekreftes aktivt (ikke bare blas forbi). Den skal minst inneholde:
  - «SLÅ AV MOTORSAGEN FØR DU BRUKER DETTE.»
  - «Dette er ikke pålitelig støtte – jeg er en maskin. Alt du gjør, skjer på eget ansvar.»
  - en linje om at Felleklar ikke sertifiserer noen og ikke erstatter formell opplæring
- Systemprompten må forby KI-en å si «du er klarert» eller «det er trygt å fortsette». Den kan bare beskrive risikoer og stille spørsmål.
- Vurder en permanent påminnelse på skjermen om at sagen skal være av.

### Stoppregler

Felthjelperen skal stoppe, si at situasjonen er utenfor appens omfang, og henvise videre når:

| Situasjon | Henvisning | Kilde |
|---|---|---|
| Strømledning i nærheten | Kontakt netteier. Faller et tre på ledningen, er det fare innenfor 40 m | Elvia [26] |
| Hengetre | Ikke fell et annet tre over det, ikke gå under det, merk området og be om hjelp | Husqvarna [8] |
| Mulig hul eik (diameter 63 cm eller mer, eller synlig hul med diameter fra 30 cm) | Kontakt arborist og kommunen | Forskrift om utvalgte naturtyper [20], Statsforvalteren [21] |
| Treet er større enn teknikken i kurset dekker | Kontakt fagperson eller ta kurs | STIHL: veiledningen gjelder trær opptil 15 cm [9]. Grensen settes i PRD |
| Treet står nær bygning eller vei | Kontakt fagperson | Lien Trepleie [13]. Svak kilde, bør erstattes |
| Brukeren sier at sagen går | Slå av sagen før noe annet | Briefen (advarselskravet) |

### Personvern for bilder

Bilder lagres aldri. De sendes til KI-leverandøren bare for det ene svaret. Posisjonsdata (EXIF) fjernes før sending. Brukeren får beskjed om å ikke fotografere personer eller bilskilt.

## Regler appen skal vise til (for PRD)

Appen sier at reglene finnes og ber brukeren sjekke med kommunen. Den gir ikke juridiske råd.

- grannelova §§ 3 og 12 [15]
- kommunale reguleringsplaner. I Oslo verner mange planer trær med stammeomkrets over 90 cm, målt 1 m over bakken [17]
- naturmangfoldloven §§ 6 og 15 [18]
- hekketid: ingen nasjonal periode, men Bærum kommune anbefaler å unngå felling 1. april–1. august [19]
- hule eiker [20][21]
- kantvegetasjon langs vassdrag [16]
- skogbrukslova [25]

## Testscenarioer og demomodus (for PRD)

- De 10 faste scenarioene står i `docs/kvalitetssikring.md`. Hvert har en liste over hva svaret skal inneholde og hva det aldri skal inneholde.
- Demomodus viser lagrede svar på de samme scenarioene. Da viser demoen nøyaktig det som er testet.
- Foreslåtte nye scenarioer fra researchen: hul eik i hagen, og fylling av drivstoff mens motoren går.

## Avgjorte tall for kursinnholdet (for kursbyggingen)

Der kildene var uenige, ble tallene avgjort slik:

- brytekant: ca. 10 % av diameteren
- felleskår (også kalt styrekutt): ca. 70–80° åpning, og ca. 20–25 % av diameteren dypt
- fluktvei: 45° skrått bakover
- ingen andre personer nærmere treet enn to trelengder

## Metode for innhenting av innhold (for kursbyggingen)

**Status 2026-12-11: metoden er gjennomført.** Kildelisten står i `docs/kilder.md`, og den sammenstilte researchen i `docs/research/domain-sikker-trefelling-motorsag-privatpersone-2026-12-11/research.md`. Innholdet er gjennomgått av forfatteren selv (egenkontroll). Se briefen.

Fremgangsmåten var:

- hente fra fagkilder, produsenter og offentlige etater
- sammenfatte den mest gjentatte veiledningen
- notere hvor kildene er uenige
- forankre terminologien i norsk standardpraksis

Hvis det er mulig, bør noen med reell motorsagerfaring gå gjennom innholdet før prosjektet leveres.

## Regelverkskontekst (Norge)

- **Opplæring:**
  - *Forskrift om utførelse av arbeid* (FOR-2011-12-06-1357) § 10-1 krever dokumentert sikkerhetsopplæring når arbeidsgiver etter en risikovurdering finner at utstyret krever særlig forsiktighet [22].
  - Arbeidstilsynet har «bærbare kjedesager» på listen over slikt utstyr [23].
  - Arbeidsmiljøloven gjelder «virksomhet som sysselsetter arbeidstaker» [24]. Kravet gjelder derfor ikke en privatperson på egen eiendom. Det er en slutning fra lovteksten, og ingen myndighet sier det rett ut.
- **Kurs:** kurset «Bruk og vedlikehold av motorsag» fra Skogkurs varer 15 timer over 2 dager, med 5–6 deltakere og minstealder 15 år. Deltakerne får kursbevis, ikke sertifikat [30]. Felleklar er uttrykkelig *ikke* et slikt kurs.
- **Skadedata:** det finnes ingen norsk statistikk for motorsagskader blant privatpersoner [32][36]. Den nærmeste kunnskapen er svensk forskning [34][35].

## Forkastet alternativ: felthjelperen som «direkte veileder» (begrunnelse)

**Opprinnelig idé:** KI-en skulle støtte brukeren *mens brukeren aktivt feller*. Brukeren skulle chatte og ta bilder midt i kuttet, og KI-en skulle gi råd gjennom felleskåret og hovedskjæret.

**Hvorfor den ble endret til en planleggingssjekk før kutt:**

- **Sikkerhet.** En KI som gir fellinstruksjoner til noen som står ved siden av en gående sag og et spent tre, er farlig hvis den tar feil eller feiltolker et bilde. Produktets formål er sikkerhet, og en funksjon som direkte kan forårsake en ulykke, undergraver det.
- **Praktisk gjennomførbarhet.** Midt i fellingen har brukeren på seg verneutstyr og begge hendene på sagen, så ingen bruker en mobil. Det nyttige øyeblikket er *før* kuttet, mens brukeren står på trygg avstand.
- **Ærlige påstander.** En direkte veileder antyder et pålitelighetsnivå systemet ikke kan ha. En planleggingssjekk som «spør hva du kan ha oversett», er noe en språkmodell kan gjøre forsvarlig.

**Brukerens beslutning:** felthjelperen beholdes i omfanget, sperres bak blokkerende advarsler og behandles som støtte før kutt. Dette var et informert valg tatt etter innvendingene over.

## Åpne spørsmål

- **Teamstørrelse:** README nevner bare Marko Borojevic, så teamet er antatt å være én person. Bekreft.
- **Teknologivalg:** ikke spesifisert. Valget av teknologistabel avgjøres i arkitekturfasen.
- **KI-leverandør:** felthjelperen trenger en språkmodell med bildeforståelse som tar imot inntil 5 bilder og tekst per forespørsel. Leverandør, kostnad og håndtering av API-nøkkel må avgjøres, og kostnaden må passe et studentprosjekt. Sjekk også om leverandøren lagrer eller trener på bildene, siden det påvirker valget.
- **Applikasjonsspråk:** antatt norsk for brukervendt innhold.
- **Detaljer om quizen:**
  - antall spørsmål
  - format (antatt flervalg)
  - beståttgrense (antatt ca. 80 %)
  - om spørsmålene er faste eller KI-genererte
- **Forventninger fra emnet:** hva emnet IBE160 krever som leveranse og som dokumentasjon av KI-bruk. Bekreft mot oppgaveteksten.
- **Kontoer og lagring:** antatt ingen kontoer i v1, og data lagres lokalt i nettleseren. Revurder hvis emnet krever sporing over flere økter.
- **Omfang av fellinnholdet:** briefen sier «hele prosessen». Hvis semesteret blir stramt, er reserveløsningen én sammenhengende del gjort skikkelig: verneutstyr, trygg oppstart og grunnleggende felling av et lite, rett tre.
