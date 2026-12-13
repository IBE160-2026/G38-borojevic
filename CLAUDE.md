## Sesjonslogg

Ved oppstart av hver økt: kjør `gh issue list --repo IBE160-2026/G38-borojevic --state open` og les den nyeste loggfila i `.logs/<bruker>/`, slik at du vet hva som gjenstår fra forrige økt.

Når en oppgave eller økt avsluttes, før sluttoppsummeringen, bruk `sesjonslogg`-skillen: dokumenter Oppgave + Plan + Resultat + åpne punkter i `.logs/<bruker>/`. Skillen committer loggfila lokalt; push gjør du selv. Gruppens egne regler for commit og språk gjelder foran dette.

## Åpne punkter føres i GitHub Issues

Åpne punkter føres som issues på GitHub (`IBE160-2026/G38-borojevic`) via `gh`, ikke i `.logs/<bruker>/issues.md`. Dette erstatter `issues.md`-delen av `sesjonslogg`-skillen:

- Sjekk først `gh issue list --state open` så du ikke lager duplikater.
- Nytt punkt: `gh issue create --title "<kort tittel>" --body "<detaljer + lenke til loggfila>"`. Skriv issue-nummeret (`#12`) i loggfilas «Åpne punkter».
- Løst punkt: `gh issue close <nr> --comment "<hva som ble gjort>"`, og nevn det i Resultat.
- `issues.md` er arkivert og skal ikke oppdateres lenger.

## Branches og pull requests

Sensorveiledningen (kriterium 1 og 3) ser etter branches, pull requests og spor av kodegjennomgang. Se `docs/leveransekrav.md`.

- Ikke commit endringer i kode eller dokumentasjon rett på `main`. Lag en branch først: `story/<story-id>-<kort-navn>` for stories, `docs/<kort-navn>` for dokumentasjon, `fix/<kort-navn>` for feilrettinger.
- Commit-meldinger nevner story-id eller issue (`#22`) når det finnes.
- Åpne en PR mot `main` med `gh pr create`. Beskrivelsen lister hva som er gjort, FR-numre og story, hvordan det er testet, og `Closes #NN` for issues som løses.
- Funn fra kodegjennomgangen (`bmad-code-review` eller `bmad-build` sin egen gjennomgang) og feil funnet i KI-generert kode skrives som kommentar på PR-en, med hva som ble rettet.
- Lint og tester kjøres før push. PR-en merges når de er grønne og funnene er håndtert.
- Sesjonsloggen committes på samme branch som arbeidet den beskriver.
