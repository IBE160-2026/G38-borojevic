---
topic: Felleklar
updated: 2026-12-11T22:22
---

- (event) Initial concept: interactive web app teaching safe chainsaw tree-felling — an info/animation module plus a quiz; passing the quiz signals readiness to fell a tree. Framed as safety + learning. Context: IBE160 'Programmering med KI' course project, appears solo (Marko).
- (decision) Positioning: NOT a replacement for formal training. Serves 3 user situations (18+): (a) people considering chainsaw work themselves who want a safety primer, (b) working users needing a quick refresher on something they're unsure of, (c) people enrolled in a chainsaw/forestry course wanting info + self-test beforehand. Stretch: could become part of a course exam component.
- (decision) Animation/visuals kept deliberately low-fidelity: simple hand-drawn sketches or even still photos illustrating discrete steps (e.g. safest grip when starting the saw). No 3D/video required.
- (change) Scope expanded mid-discovery. Now two parts: (1) interactive course + quiz with an AI tutor that explains the 'why' behind rules and answers user questions; (2) a 'real application' field-assistant mode launched after passing — user photographs their situation + describes their doubt, AI gives support while they are felling. Content to cover the full felling process, kept light via animations.
- (decision) Content sourcing approach: aggregate widely from public internet sources, synthesize the most common guidance, and anchor to what is standard practice in Norway/Scandinavia.
- (decision) Field-assist mode confirmed IN scope (user's informed call after push-back on safety/liability/practicality). Hard requirement: app opens with blocking safety disclaimers before use, e.g. 'TURN OFF THE CHAINSAW BEFORE USING THIS' and 'This is not reliable support — I am a machine — everything is at your own risk.' User must acknowledge before proceeding. Assistant is positioned as pre-cut planning support, not a live coach; AI never replaces formal training or certified instruction.
- (event) Fast-path full draft written to brief.md; depth + rejected 'live coach' alternative + regulatory context + open questions moved to addendum.md. Grounded against Arbeidstilsynet/Skogkurs/arborist.no. Awaiting user review of [ASSUMPTION] tags.
- (decision) All [ASSUMPTION] tags confirmed correct by user. One tweak: field assistant accepts multiple photos, up to 5 max (was single photo). brief.md + addendum.md updated.
- (event) Finalized: [ASSUMPTION] tags removed (all confirmed), structure/prose polish pass applied, status set to final on brief.md and addendum.md. Memlog audit: all decisions reflected in brief (positioning, low-fi visuals, two-part scope, disclaimers, audience) or addendum (rejected live-coach alt, sourcing method, regulatory context, open questions). No external handoffs configured.
- (event) Update startet 2026-12-11: endringssignal = faglærers tilbakemelding (docs/tilbakemelding-product-brief.md) + domeneresearch (research/domain-sikker-trefelling-...-2026-12-11) + kvalitetssikring.md/kilder.md
- (change) Skadepåstand omformulert: «nettopp denne gruppen som oftest blir skadet» har ingen norsk datastøtte; erstattes med at risikoen er usynlig (verken opplæringskrav eller statistikk), svensk studie 2010 med årstall. Brukerens valg.
- (decision) Faglig kvalitetssikring: egenkontroll mot navngitte kilder (Skogkurs/HMS-utvalg, Motorsagskolen, Husqvarna Chainsaw Academy, Lovdata), kildehenvisning per steg, forsiktigste verdi ved avvik, sjekkliste. Brukerens valg tidligere i økta.
- (decision) Bilder: lagres aldri, sendes kun til KI for det ene svaret, posisjonsdata fjernes før sending, bruker advares mot å fotografere personer/skilt. Brukerens valg.
- (decision) Uten nøkkel: kurs+quiz fullt ut; veileder og felthjelper i demomodus med lagrede svar for faste eksempler; ekte KI med egen nøkkel via .env (.env.example). Brukerens valg.
- (decision) Byggerekkefølge: kurs → quiz → veileder → felthjelper (fra tilbakemeldingen).
- (decision) Arbeidsmodus: fast path med [ASSUMPTION]-tagger.
- (change) Brief: ny seksjon Faglig kvalitetssikring, ny seksjon Kjøring og personvern, testbare KI-kriterier (10 scenarioer, 10/10 og null «aldri»-treff), stoppregler i Løsningen, byggerekkefølge i Omfang, forskriftsreferanse rettet til § 10-1
- (change) Fjernet ukildet påstand «grunneiere ber i økende grad om dokumentasjon» og «kan nesten alltid spores til et hoppet steg»; erstattet med Lindroos & Burström 2010 og Häggström & Edlund 2022
- (change) Addendum: regelverkskontekst skrevet om fra research, ny tabell Stoppregler for felthjelperen, ny seksjon Testscenarioer og demomodus, åpent spørsmål om KI-leverandørens lagring av bilder
- (assumption) [ASSUMPTION] KI-krav 10/10 scenarioer; demomodus bruker testscenarioene; størrelsesgrense for trær settes i PRD
- (decision) Bruker bekreftet utkastet og alle [ASSUMPTION]-er (10/10, demomodus = testscenarioer, størrelsesgrense i PRD); tagger fjernet
- (event) Polish: bmad-review lenses=structure,prose på brief og addendum (4 parallelle reviewere). Brief: Hvem flyttet før Løsningen, regler-punkt flyttet til Løsningen, Omfang/kilder/testkriterier kondensert, språkfikser (1436→~1200 ord). Addendum: omordnet med PRD-krav først, forkastet alternativ sist som begrunnelse, KI-leverandør slått sammen, sagen/saga ensrettet
- (event) Finalisert: status final på brief og addendum; kopiert til G38-borojevic/docs/brief.md
