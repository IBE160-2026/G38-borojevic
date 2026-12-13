---
topic: Sikker trefelling med motorsag for privatpersoner i Norge
type: domain
decision: Hva Felleklars kursinnhold og KI-regler trygt kan bygge på (input til oppdatert brief og PRD)
preset: standard
updated: 2026-12-11T22:03
---

- (decision) Plan godkjent: Process av kilder.md + targeted Run på 4 hull (a regler/lovtekst, b skadestatistikk, c drivstoff, d kurstilbud). Breadth-first, 3 forskere, maks 2 runder, validation normal, red team av. Språk: norsk, engelske kilder ok ved kvalitet.
- (source) Import: G38-borojevic/docs/kilder.md og kvalitetssikring.md (Claude Code-økt 2026-12-11, egen lesing av 21 kilder via web-fetch og Lovdata)
- (assumption) Uttrekk fra import gjort av lead, ikke frisk subagent: importen er lest direkte fra kildene i samme økt, så risikoen for kontekstlekkasje er lav
- (source) Runde 1 drivstoff/kurs: ~8 kilder (Husqvarna, DSB, Skogkurs, skogeierlag). Lead: 3 m-regel for motorsag ubekreftet
- (source) Runde 1 regler: 8 kilder (Lovdata nml/forskrift hule eiker/FOR utførelse arbeid/aml/skogbrukslova, Arbeidstilsynet, Bærum, Statsforvalteren Innlandet, Elvia)
- (source) Runde 1+2 skade: FHI, SSB, Kompass 3/2025, Skogsstyrelsen 2022, Lindroos 2010, Häggström & Edlund 2022, Özdeş 2025 (utelatt: lav overførbarhet)
- (source) Runde 2 drivstoff: Husqvarna 440 manual via manualslib
- (claim) ref=[1] status=verified class=practice pub=2020-09 — PVU ved motorsag: vernestøvler, vernebukse, hjelm m/hørselvern og visir, signaljakke, førstehjelp (bekreftet av FK og STIHL)
- (claim) ref=[2] status=verified class=practice pub=2017-01 — Brytekant 10–15 % av diameter (bekreftet av STIHL og FK)
- (claim) ref=[5] status=verified class=practice pub=2026-03 — Fluktvei ca. 45 grader skrått bakover (bekreftet av MSK og FK)
- (claim) ref=[5] status=unverified class=practice pub=2026-03 — Ingen andre nærmere enn to trelengder; én trelengde ved alene
- (claim) ref=[6] status=disputed class=practice pub=2026-03 — Felleskår-dybde 20–25 % (STIHL: maks 20 %)
- (claim) ref=[6] status=verified class=practice pub=2026-03 — Felleskår-vinkel overlapper 70–80 grader på tvers av MSK, HQ, STIHL
- (claim) ref=[22] status=verified class=regulatory pub=2011-12 — § 10-1 krever dokumentert sikkerhetsopplæring for arbeidstakere ved utstyr som krever særlig forsiktighet
- (claim) ref=[24] status=unverified class=regulatory pub=2005-06 — Opplæringskravet gjelder ikke privatpersoner på egen eiendom (slutning fra aml § 1-2)
- (claim) ref=[15] status=verified class=regulatory pub=2016-04 — Grannelova § 3 tredjedelsregel målt til naboens hus/hage/tun/dyrka jord
- (claim) ref=[17] status=verified class=regulatory pub=2026-01 — Felling på egen tomt ikke søknadspliktig unntatt vernet i plan/vesentlig terrenginngrep (Oslo)
- (claim) ref=[19] status=unverified class=regulatory pub=2025-07 — Ingen nasjonal hekkeperiode; Bærum anbefaler 1.4.–1.8.
- (claim) ref=[20] status=verified class=regulatory pub=2025-08 — Hule eiker: diameter ≥63 cm eller synlig hul ≥30 cm, målt 1,3 m (bekreftet av Statsforvalteren)
- (claim) ref=[29] status=unverified class=practice pub=2020-01 — Flytt minst 3 m fra fyllestedet før start (én manual, tredjepartsside)
- (claim) ref=[32] status=verified class=statistics pub=2025-01 — Ingen norsk motorsagspesifikk skadestatistikk; 1+1 skogbruksdødsfall 2014–2024 (bekreftet av FHI-mangel)
- (claim) ref=[34] status=unverified class=statistics pub=2010-01 — Fallende trær og usikre metoder viktigere enn utstyret for private skogeiere
- (claim) ref=[35] status=unverified class=statistics pub=2022-04 — Kunnskap svak etter 1 år, ingen videre nedgang; hyppig øving sterkeste prediktor
- (event) Semantisk sitatsjekk (7 bærende kilder): 6 støttet, [6] delvis — tall gjelder bare anbefalt metode; tabellen presisert
- (claim) ref=[5] status=verified class=practice pub=2026-03 — To trelengder bekreftet ordrett ved sitatsjekk
- (event) Ferdig: research.md + research-briefing.html. 9 verifisert, 5 uverifisert. doc_standards (bmad-review) ikke kjørt — tilbys brukeren
