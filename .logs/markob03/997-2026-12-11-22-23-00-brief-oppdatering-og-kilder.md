# Brief-oppdatering og kilder

## 2026-12-11 kl. 22:23 — markob03

### Oppgave
Svare på faglærers tilbakemelding på product brief. Først avklare hvem som går gjennom fagstoffet og hvilke kilder kurset bygger på, og lage testscenarioer for felthjelperen. Deretter samle og kontrollere fagkilder, kjøre en domeneresearch (BMad Deep Recon) og oppdatere briefen med BMad.

### Plan
- Avklare gjennomgang og kildegrunnlag med brukeren, og skrive `docs/kvalitetssikring.md` med 10 testscenarioer.
- Lese kildene brukeren ga og tette hull med flere kilder. Sammenstille i `docs/kilder.md` med kildehenvisning per punkt.
- Kontrollere brukerens innlimte tekst om naboregler mot Lovdata og kommunale sider.
- Deep Recon (domain): `.docs/planning-artifacts/research/domain-sikker-trefelling-motorsag-privatpersone-2026-12-11/research.md`, med HTML-briefing ved siden av.
- `bmad-product-brief` (update, fast path): `.docs/planning-artifacts/briefs/brief-Felleklar-2026-09-08/brief.md` og `addendum.md`, med polering fra `bmad-review` (structure og prose).

### Resultat
- **Gjennomgang:** brukeren valgte egenkontroll mot kilder.
- **Kilder:** Skogkurs, Motorsagskolen/Skog.no, Husqvarna Chainsaw Academy, STIHL, Felleskjøpet, kommersielle sider (bare om årstid), Lovdata og kommunale sider.
- `docs/kilder.md` har 37 kilder i research-rapporten. Avvikene er avgjort slik:
  - felleskår 70–80°, ca. 20–25 % dypt
  - brytekant ca. 10 %
  - fluktvei 45°
  - to trelengders avstand
- **Innlimt tekst om naboregler:** «1/3-regelen målt fra nabogrensen» var feil. Grannelova § 3 måler til naboens hus, hage, tun eller dyrka jord. Rødlistearter og et generelt skadeansvar ble utelatt fordi ingen kilde ble funnet.
- **Deep Recon:** 9 påstander er verifisert og 5 er uverifiserte. Stikkprøvesjekk av sitater: 6 av 7 ble støttet, og én ble presisert (Husqvarnas tall gjelder bare den anbefalte metoden). Viktigste funn:
  - Opplæringskravet gjelder arbeidstakere, ikke privatpersoner. Det er en slutning fra lovteksten.
  - Det finnes ingen norsk skadestatistikk for privatpersoner.
  - Svensk forskning viser at metoden betyr mer enn saga.
- **Brief (status final):**
  - nye seksjoner om faglig kvalitetssikring og om kjøring og personvern
  - testbare KI-kriterier: 10 av 10 og null «aldri»-treff
  - demomodus som bruker testscenarioene
  - bilder lagres aldri, og EXIF fjernes
  - byggerekkefølge og stoppregler for felthjelperen
  - skadepåstanden er omformulert ærlig
- **Addendum:** omordnet med PRD-krav først.
- **Commit `e24da74`:** `docs/brief.md` (kopiert fra `.docs`), `docs/kilder.md` og `docs/kvalitetssikring.md`. Pushet til `origin/main` sammen med loggen etter at brukeren ba om det.
- **Issues lukket:** #1, #2, #3, #4 og #5.
- **Kopiert inn i repoet,** siden `.docs/` ligger utenfor repoet og ikke har remote. Filene er committet og pushet:
  - `docs/brief-addendum.md`, med stier tilpasset repoet
  - `docs/research/domain-sikker-trefelling-motorsag-privatpersone-2026-12-11/research.md` og `research-briefing.html`
- **Ligger fortsatt bare lokalt i `.docs/`:** memlogger og digests for research og brief. Det er prosesslogger, ikke leveranser.

### Åpne punkter
- Lag PRD basert på oppdatert brief (#6).
- Bekreft med Arbeidstilsynet at opplæringskravet ikke gjelder privatpersoner (#7).
- Finn en bedre kilde for «ikke fell selv nær bygning eller vei» (#8).
- Sjekk at EN-standardene for verneutstyr fortsatt gjelder (#9).
- Legg til testscenarioer for hul eik og fylling med motoren i gang (#10).
- Velg KI-leverandør, inkludert om leverandøren lagrer eller trener på bilder (#11).
