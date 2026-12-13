# Konsept 02: Feltdagboka (The Field Notebook)

**Navn:** Feltdagboka (norsk) / The Field Notebook (engelsk)

**Ideen:** Felleklar er en skogsarbeiders feltbok. Kurset er sidene du blar og krysser av, eksamenen er en prøveside der svar stemples, og Felthjelperen er en planleggingsside der KI-ens spørsmål står som marginnotater og advarsler er påtapede lapper som stables.

## Filer

- `00-flow.svg` dynamikkartet (S0–S12, Karis vei i grønt)
- `01-landing.svg` forside, PC og mobil
- `02-course.svg` kursoversikt og tre kurssteg
- `03-quiz.svg` tre spørsmålstyper, bestått og ikke bestått
- `04-fieldhelper.svg` sikkerhetsport, risikodialog, stopp

## Dynamikken

**Framdrift.** Ett steg er én side. «Ferdig, neste» får blyanten til å krysse av boksen i margen (ca. 250 ms), så blas siden (ca. 400 ms, skygge glir over papiret). Kursoversikten er innholdsfortegnelsen: avkryssede steg har hake og «Les igjen», nåværende steg har et grønt bokmerkebånd og «du er her», senere steg er synlige men låst. Hakene telles som strek i margen (4 av 12). Ingen snarveier, heller ikke for erfarne som Per.

**Opplåsing.** Siste hake i steg 12 åpner eksamenssiden. På forsiden og i kursoversikten står eksamenen som låst til alle 12 steg er krysset av. Felthjelperen er en side med hengelås. Når quizen er bestått, åpnes hengelåsen og et stempel «BESTÅTT QUIZ» blir stående i kursoversikten.

**Overganger.** Kurs til Quiz: ny side slås opp, kursnotatene blir liggende bak. Quiz til Felthjelper: hengelåsen åpnes, deretter kommer Sikkerhetsporten som et ark som glir inn ovenfra. Planleggingssiden åpnes først når tre kryss står (hver økt, ingen «godta alt»-knapp).

**Mikrointeraksjoner.**
- «Lever svar»: stempelet slår ned (ca. 120 ms, liten risting). Grønt RIKTIG eller grafitt FEIL, forklaringen skyves fram som en lapp med lenke til kurssteget.
- Slider: blyanten dras langs en linjal, pilknapper gir 1 % per trykk (tommelvennlig).
- Hotspot: du setter et merke og kan flytte det før du leverer, med alternativ «Velg fra liste».
- Advarsler tapes på med et lite dunk og blir liggende. Nye legges under, aldri oppå.
- Stopp: rust fyller toppen og skrivefeltet fjernes.
- Retur: «Prøv igjen» gir ca. halvparten nye spørsmål, og resultatsiden lenker rett til kurssteg for hver bom.

**Bevegelse** er beskrevet i ord fordi produktet bruker stillbilder. Ett enkelt grep (kryss + sideblaing) bærer hele følelsen av framdrift. Alt kan kuttes til umiddelbar bytte med `prefers-reduced-motion`.

## Palett

| Rolle | Hex |
|---|---|
| Kraftpapir (bakgrunn rundt boka) | `#C9B48F` |
| Kremside (hovedflate) | `#F4ECDA` |
| Papir, dypere (kort, kryss-felt, rutenett) | `#E2D6BC` |
| Blekk (brødtekst, tittel) | `#2E2A25` |
| Grafitt (blyantstrek, tegnede elementer) | `#3A352F` |
| Dempet tekst | `#5A5248` |
| Skoggrønn (primærknapp, hake, bokmerkebånd, RIKTIG, bestått) | `#2F5D3A` |
| Mørk grønn (hover/trykket) | `#1f3f27` |
| Lauvgrønn (akvarell, terreng) | `#9DBB8E` |
| Oker (akvarell på tre, markør, tape) | `#E3B95F` |
| Oransje (akvarell på utstyr) | `#E58A45` |
| Rust (bare sikkerhet: advarsel, stopp, motorsagen AV) | `#A3361F` |
| Mørk rust (kant og tekst på rustflater) | `#8A3A1E` |
| Rust-tone (bakgrunn bak advarselstekst) | `#F5DCC4` |

Kontrast: blekk på krem ca. 14:1, grønn på krem ca. 6:1, rust på krem ca. 6:1 (alle over 4,5:1). Grønn tekst på kraftbakgrunn brukes ikke; notater legges på kremlapper. Rust er reservert for sikkerhet, og det sies høyt i grensesnittet.

## Typografi

- **Source Serif 4** (fallback Literata, Georgia): overskrifter og brødtekst, varm og lesbar i sol.
- **Caveat** (fallback Bradley Hand, Segoe Print): håndskrevne merknader på illustrasjoner, innholdsfortegnelse, notater. Aldri brødtekst eller advarselstekst.
- **Archivo Narrow** (fallback Arial Narrow): stempler og etiketter (DEMO, BESTÅTT, STOPP).
- **system-ui**: små kontrollelementer og tidslinje, som telefonen allerede kan.

## Illustrasjonsstil

Blyantstrek med jevn linjetykkelse (SVG-filter for litt papirgrain og ujevn strek), akvarellflate med bølget kant, én fargetone per skisse: oransje for utstyr, grønt for terreng, oker for tre. Strekfigurer med hjelm, rennende målelinjer og håndskrevne måleverdier («70–80°», «hengsel 10–15 %», «fallsone ≈ 2 × trelengden»). Hvert kurssteg har sin egen skisse og sin egen akvarellfarge, men samme strek og samme håndskrift.

## Spørsmålstyper

- Finn feilen i skissa (en person står i fallsonen)
- Trykk på hotspot (hengselen på stubben)
- Anslå på linjalen (hengselbredde i prosent)

Planlagt i tillegg: sant/usant med «hvorfor»-lapp, sortering av trinn, scenariovurdering.

## Sikkerhetstilstander

- «Motorsagen skal være AV» er en rust stripe festet øverst på alle Felthjelper-sider, hele økta.
- Sikkerhetsporten: stort «SLÅ AV MOTORSAGEN FØR DU BRUKER DETTE.», ærlig tekst om maskin og eget ansvar, tre egne kryss i blyant. Knappen er grå til alle tre er krysset av.
- Advarsler: separate rustkantede lapper, tapet på, stablet (Per: «Diameter 35 cm: 20 cm eller mer», «Bygning innenfor fallsonen»). De er aldri en del av chatboblene.
- Stopp: hel rustflate, STOPP, henvisning («Kontakt netteier. Ikke fell selv.»), ingen flere råd, skrivefeltet fjernet.
- Demo: lapp «DEMO» teipet fast i toppen, med «lagrede eksempler, ingen KI».
- Ordbruk: «BESTÅTT QUIZ», aldri «sertifikat» eller «du er klarert». Bestått-skjermen sier uttrykkelig at det ikke er en godkjenning av en felling.

## Brukerreisen (Kari)

1. Forsiden: boka ligger åpen med innhold og skisse. Hun trykker «Start kurset» (1).
2. Hun krysser av steg 1–12, én side av gangen (2–3). Siste hake åpner eksamenen (4–5).
3. Første forsøk: 17 av 20, grafittstempel «IKKE BESTÅTT ENNÅ» (6). Resultatsiden lenker til steg 9 og 7 (7). Hun leser dem og prøver igjen med omtrent halvparten nye spørsmål (8).
4. 19 av 20: «BESTÅTT QUIZ» stemples, hengelåsen åpnes (9–10).
5. Sikkerhetsporten med tre kryss (11), så bjørka ved gjerdet (15 cm) med opptil 5 bilder, og dialogen starter med diameter (12).

Per (60) kan ikke hoppe over kurset, og får to stablede advarsler for grana mot boden. Prøvekjøring uten KI-nøkkel går via DEMO-modus og testscenarier (inkludert Stopp for strømledning).

## Styrker

- Én metafor (boka) forklarer alt: framdrift, lås, prøve, stempel, advarsel.
- Varm, vennlig tone uten å bli lekende i sikkerhetsøyeblikk.
- Rust-regelen gjør sikkerhet umiskjennelig i en ellers rolig palett.
- Alt kan bygges med vanlig HTML, CSS og noen få SVG-ressurser.

## Svakheter og risiko

- Mye teksturer og håndskrift: Caveat må testes for lesbarhet i sterkt sollys og på små skjermer. Aldri la den bære kritisk tekst.
- Grain-filtre og SVG-displacement kan være tunge på gamle telefoner. Kan erstattes med forhåndsrendret PNG-tekstur.
- Skisser per steg (12 stykker) tar tid å tegne konsekvent. Kan gjøres med et lite sett gjenbrukbare figurer.
- Boka-metaforen kan bli for søt hvis man overdriver papirdetaljer, og kan virke «tunn» for en alvorlig sikkerhetstjeneste.

## Selvkritikk (1–10)

| Kriterium | Skår | Kommentar |
|---|---|---|
| Delight | 9 | Krysset, sideblaingen og stemplene er minneverdige. |
| Klarhet | 8 | Tydelig struktur, men dekor kan konkurrere med innholdet. |
| Sikkerhetssynlighet | 8 | Rust er reservert og alltid synlig, men håndskrift er et svakere medium for advarsler. |
| Dynamikk | 9 | Sterk, én samlet mekanikk fra kurs til Felthjelper. |
| Gjennomførbarhet for én student | 6 | Illustrasjonene og papirfølelsen krever mye håndverk. |
