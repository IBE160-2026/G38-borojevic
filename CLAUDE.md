## Sesjonslogg

Ved oppstart av hver økt: kjør `gh issue list --repo IBE160-2026/G38-borojevic --state open` og les den nyeste loggfila i `.logs/<bruker>/`, slik at du vet hva som gjenstår fra forrige økt.

Når en oppgave eller økt avsluttes, før sluttoppsummeringen, bruk `sesjonslogg`-skillen: dokumenter Oppgave + Plan + Resultat + åpne punkter i `.logs/<bruker>/`. Skillen committer loggfila lokalt; push gjør du selv. Gruppens egne regler for commit og språk gjelder foran dette.

## Åpne punkter føres i GitHub Issues

Åpne punkter føres som issues på GitHub (`IBE160-2026/G38-borojevic`) via `gh`, ikke i `.logs/<bruker>/issues.md`. Dette erstatter `issues.md`-delen av `sesjonslogg`-skillen:

- Sjekk først `gh issue list --state open` så du ikke lager duplikater.
- Nytt punkt: `gh issue create --title "<kort tittel>" --body "<detaljer + lenke til loggfila>"`. Skriv issue-nummeret (`#12`) i loggfilas «Åpne punkter».
- Løst punkt: `gh issue close <nr> --comment "<hva som ble gjort>"`, og nevn det i Resultat.
- `issues.md` er arkivert og skal ikke oppdateres lenger.
