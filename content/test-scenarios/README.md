# Testscenarioer

Ett scenario per mappe: `ts-NN-<slug>/scenario.json`. NN er nummeret i tabellen i `docs/kvalitetssikring.md`. Formatet lastes av `load_scenarios()` i `api/app/core/content.py` og sjekkes av `api/tests/test_scenarios.py`.

## Bilder

Bildene er ikke lagt inn ennå (`images: []`). Eieren samler dem inn (egen `needs-owner`-issue). Regler:

- Eget bilde, eller et fritt lisensiert bilde. Lisensen noteres i en `LICENSE.txt` i scenariomappa.
- Ingen ansikter og ingen bilskilt.
- EXIF-data (sted, tid, kamera) fjernes før bildet legges inn.
- Filnavnet legges i `images` i `scenario.json`. Testen feiler hvis en oppgitt fil ikke finnes.

## Felt

- `form`: svarene i risikoskjemaet med Facts-navnene. `null` betyr ukjent.
- `expected.codes`: sikkerhetskodene reglene skal gi.
- `expected.mustContain`: regex (uten skille mellom store og små bokstaver), eller `{"manual": true, "text": ...}` for det en person må vurdere.
- `expected.mustNever`: regex svaret ikke skal treffe.
