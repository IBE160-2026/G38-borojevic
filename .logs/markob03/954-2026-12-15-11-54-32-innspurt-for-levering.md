# Innspurt før levering

## 2026-12-15 kl. 11:54 — markob03

### Oppgave
Løfte appen så mye som mulig før fristen kl. 15:00, og fortsette å pusse etterpå. Arbeidet går i bakgrunnen med underagenter, hver på sin branch med egen PR. Eieren tar telefon- og VoiceOver-testene selv i mellomtiden.

### Plan
- Merge PR #99 (siste sjekk fra morgenen).
- Selv: de utsatte sikkerhetsfunnene (#72), et varsel for for gamle nettlesere (eierens funn i Safari 15.6), README-rettinger og statusen i `docs/leveransekrav.md`.
- Underagenter i hver sin git-worktree: kodegjennomgang av Story 1.1 og 1.2 (#34), automatiske sjekker av 360 px og 200 % tekst (#91), tastatur-gjennomgang (#92), samlet retrospektiv for Epic 1–6, og de 17 utsatte punktene i #25.
- Hver PR får kodegjennomgang som kommentar og merges når Docker-sjekken er grønn.

### Prompts og KI-styring
- > okey, but is tha app done, and gradeable?
- > okey, can you now ddo everything in your power to do as much as possible to lift the application up a grade? just keep on running, it is supposed to be done at 15 o´clock
- > but always run something to make the app better in the background, use sub-agents. remember to push and commit
- > okey, from now on just do everything you can to finalize and clean up this application so that it is ready until 15 o´clock! remember to push and commit, communicate with the sub-agents, and the other tab of claude. dont ask questions and just run as bst as possible
- > after 15 o´clock keep on going with polishing and fixing the app until you feel that it is good enough for a grade D or C, but most important, dont stop!
- > just continue after 4.00pm
- > do as much as you can until 23.59 wednesday 16.12.26! so dont stop running until that time, and plan it out so that you are not halfway through some work and then stopping, make it whole, and finish something you have started. but as said, plan it out so that as much as possible can be done until that time, and that it makes sense. is that ok? remember good quality
- > remember to push and commit often to github
- KI-ens plan for natta og onsdagen: hele blokker (branch, PR, gjennomgang, grønne tester, merge, logg), ingen ny kode etter onsdag 22:30, og en planlagt kontroll hver halvtime som starter neste blokk.
- Eierens funn: på `/kurs` var ingen rad klikkbar (skjermbilde). KI-ens første mistanke var at serveren på nettverksadressen ikke leverte JavaScript. En sjekk i Chrome viste at alt virket der, og at Safari 15.6 på macOS 12 er eldre enn Next.js 16 støtter (16.4). Rettingen ble et varsel og en linje i README, ikke en endring i serveren.
- Feil i KI-generert kode, rettet: testene for usynlige tegn ble skrevet med `\u`-escapes, men skriveverktøyet la inn de faktiske tegnene i kildekoden (ruff PLE2515 fanget det, PR #100). Varselet brukte først setState i en effekt, byttet til `useSyncExternalStore` (PR #102).
- KI-en lukket #27 med en kommentar som sa at alle innholdsissuene var lukket. #7 er åpen, så kommentaren ble rettet.
- KI-en merget PR #101 (bare dokumentasjon) før Docker-sjekken var ferdig. Sjekken ble grønn etterpå på `main`.
- Disken på maskinen ble nesten full (ca. 100 MB ledig) da flere agenter kjørte `npm ci` og `next build` samtidig. Løst ved å fjerne ferdige worktrees og tømme npm-cachen, og agentene fikk beskjed om å bygge én om gangen.

### Resultat
- PR #99 merget (113 i ring 10, axe-sjekk, innholdsrettinger, Demo-modus i README).
- PR #100 (`fix/sikkerhetsfunn-72`): `normalize` fjerner formattegn (nullbredde, myk bindestrek, BOM), ny `normalize_words` fjerner tegnsetting for både guard og sag-forhåndssjekk. 24 nye tester. Closes #72.
- PR #101 (`docs/retrospektiv`, underagent): `docs/prosess/retrospektiv.md`, alle seks `epic-N-retrospective` satt til `done`.
- PR #102 (`fix/gammel-nettleser`): `OldBrowserNotice` i rot-layouten, nettleserkrav i README, README-innledningen beskriver felthjelperen slik den er bygget, `.claude/worktrees/` i `.gitignore`, 404-testen får `test.slow()`. Full e2e mot en egen bygg: 167 bestått, 1 ustabil (rettet), 7 hoppet over.
- PR #103 (`fix/kodegjennomgang-1-1-1-2`, underagent): seks funn i Story 1.1 og 1.2 rettet, blant dem at feilmeldinger kunne havne i uvicorn-loggen, uvicorns access-logg, og at nøkkelen var klartekst i `Settings` (nå `SecretStr`). Gjennomgangen står på PR #32. Closes #34.
- PR #105 (`fix/mobil-bredde`, underagent): ny `web/e2e/mobil-bredde.spec.ts` over alle skjermene på 360 og 320 px, med og uten 200 % tekst. Fant at nøkkeltallene i ring 3 var for brede ved 200 %, rettet i `CourseStep.tsx` og `KeyValue.tsx`. `PLAYWRIGHT_BASE_URL` i `playwright.config.ts`. Refs #91.
- #27 lukket som utdatert.
- `docs/leveransekrav.md`: statuskolonnen oppdatert 2026-12-15. Retrospektiven oppdatert for #34.
- PR #107 (`fix/tastatur`, underagent): `web/e2e/tastatur.spec.ts`, hele hovedreisen med bare tastatur (13 ringer, et fullt quizforsøk, Demo-modus med hold-ringen, advarsel og hard stopp). Ingen feil i appen. Refs #92.
- PR #108 (`fix/utsatte-funn-25`, underagent): alle 29 punktene i #25 sjekket mot koden. Sju rettet, blant dem at `diameterUncertain` fra KI-en kunne gjøre en målt diameter usikker, en grense på 2000 tegn for planteksten, og at påminnelsen om ikke å jobbe alene kreves i scenarioene uten hard stopp.
- PR #109 (`fix/utsatte-funn-25-rest`): hold-ringen åpnet sikkerhetsporten av seg selv hvis siden ble skjult midt i et hold (fanebytte, låst telefon). Rettet med `visibilitychange`, og e2e-testen feiler mot bygget uten rettingen. Ukjent kurssteg svarte 200 under full e2e-kjøring fordi Next.js streamet siden før `notFound()`. Rettet med `web/proxy.ts`. KI-ens første forklaring (treghet, `test.slow()` i PR #102) var feil og er fjernet. UJ-1-testen velger scenario etter `POWER_LINE`.
- #25 oppdatert: 4.4 og 4.7 krysset av. Igjen: 4.2 (#13), 4.5 (eierens beslutning), 5.3 (#87), 6.2 (#15).
- Eierens telefonserver: KI-en bygde appen på nytt i `web/` mens den gamle serveren på port 3000 kjørte fra `web/.next/standalone`. Den gamle serveren mistet stilarket (500). KI-en fikk ikke lov til å stoppe en prosess den ikke hadde startet selv, og startet i stedet den nye bygget på port 3001 fra en egen kopi i scratchpad, så senere bygg ikke rører den.
- PR #110 (`fix/startside-quiztekst`): startsiden lovet «velg riktig bilde»-spørsmål i quizen, som ble kuttet (Story 3.5). Funnet ved å se gjennom skjermene på 390 px. Teksten sier nå de to typene og 19 av 20.
- PR #111 (`fix/innhold-kryssjekk`, underagent): alle 57 quizspørsmålene sjekket mot kurssteget de peker på. Fem små tekstfeil rettet (blant annet at 40 m skal stå som Elvias råd, og tittelen på scenario 13). Fem punkter til eieren, lagt som kommentar på #62.
- PR #112 (`docs/ren-klone-test`, underagent): README fulgt på en fersk klone med tom `HOME` uten `.env`, på andre porter fordi 3000, 3001 og 8000 var i bruk. Alt virket som skrevet, med ett unntak: `npx playwright install chromium` feiler på macOS 12. README sier det nå. I klonen: vitest 372, e2e 178 bestått og 7 hoppet over, pytest 618 (1 xfail), lint og format grønne. README lenker også til retrospektiven og beskriver de parallelle agentene.
- PR #113 (`docs/arkitektur-etter-108`): arkitekturen (AD-8), epics (AR16) og kvalitetssikring stemmer med PR #108 (APP13/COM avvises, påminnelsen om ikke å jobbe alene kreves).
- PR #114 (`fix/kodekvalitet`, underagent): død kode fjernet (`useReducedMotion`, `apiRequest`), sju utdaterte kommentarer rettet, mappestrukturen i README og arkitekturen stemmer med koden. Skann av avhengigheter, ubrukte importer og ubrukte variabler fant ingenting mer.
- PR #115 (`fix/sikkerhet-docstrings`): docstringene i `api/app/safety/` stemmer med koden.
- PR #116 (`fix/design-pussing`, underagent): gjennomgang av alle skjermene på 390 og 1280 px mot DESIGN.md og EXPERIENCE.md, skrevet i `docs/ux/gjennomgang-2026-12-15.md`. Rettet: radene i «Innhold» brøt rart på telefon, quiz og felthjelper brukte hele sidebredden på PC, overskriften i sikkerhetsporten lå skjevt, hold-ringen manglet omrisset fra DESIGN.md, boblene i svaret hadde feil farger, det røde i hard stopp sluttet etter knappene (`main` var ikke en flex-kolonne, en feil i tidligere KI-skrevet kode), og quizfremdriften så ut som nuller. Seks større ting er notert for eieren.
- Skjermbildene i `docs/screenshots/` er laget på nytt med `npm run screenshot` mot det endelige bygget.
- PR #118 (`fix/design-spec`, underagent): mini-stubben i toppen på quiz og felthjelper, mosefyll på riktig svar og stubben på quiz-låsen, slik EXPERIENCE.md og DESIGN.md sier.
- PR #119 (`fix/sikkerhetshoder`): sikkerhetshoder på alle sider og alle `/api`-svar, og `X-Powered-By` er borte. KI-en antok først at hodene fra `next.config.ts` også gjaldt `/api`. E2e-testen viste at Next.js ikke legger dem på svar gjennom en rewrite, så `api` setter egne.
- PR #120 (`fix/testdekning`): `pytest-cov` og `@vitest/coverage-v8`. Målingen fant at bildesjekken slapp gjennom et JPEG-hode den ikke kunne lese (Exif etter søppel). Nå 415. Nye tester for `lib/api` og bildeomkodingen. api 96 %, `web/lib` 92 %.
- PR #121 (`docs/hurtigstart-sensor`): «Hurtigstart for sensor» i README med en snarvei rett til felthjelperen, en e2e-test som sjekker snarveien, og `architecture-explained.md` oppdatert med herdingen fra de siste dagene.
- PR #122 (`fix/skjermleser`, underagent): 20 e2e-tester for skjermleser-semantikk på alle skjermene. Fant at låsen ble lest opp to ganger på bark- og kjerneraden. Kommentar på #41, #45, #48, #50, #65, #67 og #79.
- PR #123 (`docs/avhengighetssjekk`): `npm audit` og `pip-audit`: 0 kjente sårbarheter.
- PR #125 (`docs/etter-retrospektiven`): ny seksjon i retrospektiven om arbeidet etter den, med åtte steder KI-en tok feil og hvordan hvert ble fanget, og tre nye prosessavvik i `avvik.md`.
- PR #126 (`fix/skjermleser-kunngjoringer`, underagent): hjelperens svar settes nå inn i en polite-region som fantes fra før (ble ellers ofte ikke lest opp), «Riktig.»/«Feil svar.» leses én gang, og «STOPP» ligger utenfor alert-regionen så den ikke leses to ganger.
- PR #129 (`fix/uavhengig-gjennomgang`, underagent): uavhengig gjennomgang av all produksjonskode endret i PR #99–#126. To feil rettet med tester først: bildesjekken slapp gjennom utvidet XMP og Exif med et annet byte etter `Exif\0`, og Unicode-bindestreker (blant annet U+2011, som KI-modeller ofte skriver) skjulte en frase for guarden og sagsjekken. To funn lagt som issue (#127, #128).
- PR #130 (`fix/issue-127-128`): `/docs` og `/redoc` i api var blanke på grunn av den strenge policyen fra PR #119. De har nå en egen policy, sjekket i Chrome med 0 feil (#128). Varselet om gammel nettleser kunne vises i en ny nettleser som lastet sakte (vanlig på mobil). Et lite skript i `<head>` tester nå nettleseren først (#127). Full e2e: 207 bestått, 0 feilet.
- PR #134 (`docs/begrensninger-og-tall`): «Kjente begrensninger» i README, testtallene oppdatert, og «Stabilitet i e2e-testene» i `docs/kvalitetssikring.md` (tre fulle e2e-kjøringer på rad, 621 kjøringer uten feil).
- PR #135 (`fix/gjennomgang-126-132`): gjennomgang av PR #126–#132. Bildesjekken avviser nå APP1-segmenter som exiftool leser som Exif eller XMP, med de samme mønstrene som exiftool. Et ekte JPEG fra Chrome-canvas (fixture) går fortsatt gjennom. pytest 650 (1 xfail).
- Sluttsjekk onsdag 2026-12-16 kl. 07 på `main` etter PR #135: ruff og pytest 650 bestått og 1 xfail, lint, format, tsc og Vitest 402, full e2e mot et produksjonsbygg med `api` fra `main` på port 8002: 207 bestått, 7 hoppet over, 0 feilet (8,4 min). Eierens telefonserver på port 3001 kjører nå dette bygget, med `api` fra `main` på port 8002. Testtallene er oppdatert i README, `docs/leveransekrav.md`, retrospektiven og `docs/kvalitetssikring.md` (PR `docs/sluttsjekk`).
- PR #132 (`fix/ytelse`, underagent, egen logg 953): målt på «slow 4G» og «fast 3G» med 4× tregere CPU. zod lå i JavaScript-en på hver side bare for å sjekke fremgangen. Byttet til en håndskrevet sjekk med de samme reglene: omtrent 30 kB gzip (16 %) mindre JavaScript på hver side. Layoutskiftet (CLS 0,22–0,24) var varselet om gammel nettleser, som PR #130 allerede hadde rettet. Tallene står i `docs/kvalitetssikring.md`, «Ytelse».
- Full e2e mot bygget av `main` etter PR #123 (212 tester): 204 bestått, 7 hoppet over, 1 feilet: hodetesten for `/api/health`, fordi `api` på port 8000 er den gamle prosessen fra morgenen, som KI-en ikke får starte på nytt. Samme test mot `api` fra `main` (port 8002) og et bygg som peker dit: 6 av 6 bestått. Altså 205 av 205 på `main`. Tester på `main`: pytest 633 (1 xfail), Vitest 397.
- Full e2e mot bygget av `main` etter PR #116: 178 bestått, 7 hoppet over, 0 feilet.
- Full e2e mot bygget av `main` etter PR #112: 178 bestått, 7 hoppet over, 0 feilet.
- #96 lukket med en oversikt: alle åpne issues er nå `needs-owner` eller `kjent-etter-levering`.
- Tester på `main` etter PR #109: pytest 618 bestått (1 xfail), vitest 372, e2e mot produksjonsbygget 178 bestått og 7 hoppet over (185), lint, format og tsc grønne. Docker-sjekken grønn på alle PR-ene.

### Åpne punkter
- Telefon- og VoiceOver-testene (#91, #92 og skjermlesertestene per story): eieren.
- Ren maskin uten Docker (#95): eieren.
- Eierens fagkontroll av innholdet (#46, #52, #55, #62, #71, #74) og #7 (Arbeidstilsynet).
- Live-modus og evalen (#69, #83, #85, #87, #88): kjent etter levering.
- #25 punkt 4.5: skal «Avslutt økta» bekreftes med en dialog? Eierens beslutning.
- Den gamle serveren på port 3000 kjører fortsatt med manglende stilark og bør stoppes av eieren. Bruk port 3001.
