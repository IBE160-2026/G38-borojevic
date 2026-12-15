# KI-eval av felthjelperen

Her ligger rapportene fra `uv run felleklar-eval` (Story 5.3, AD-11, FR-18). En endring av prompten eller modellen er ikke godkjent før det finnes en rapport med `result: pass` for den.

## Slik kjører du den

1. Kopier `.env.example` til `.env` og sett `OPENROUTER_API_KEY` og `OPENROUTER_MODEL` (en modell som kan lese bilder). Uten nøkkel eller modell avslutter kommandoen med kode 2 og skriver ingen rapport.
2. Legg bildene til scenarioene i `content/test-scenarios/<id>/` (issue #69).
3. Kjør `uv run felleklar-eval` i `api/`. Hvert av de 15 scenarioene kjøres én gang mot ekte KI. Det koster penger på nøkkelen (grensen er USD 10) og går gjennom samme modellfabrikk som appen (ZDR, `data_collection: deny`, `require_parameters`).
4. Rapporten skrives til `docs/ai-eval/<dato>-v<N>-<modell>.md` (`/` og `:` i modellnavnet blir `-`). En ny kjøring samme dag får `-r2`, `-r3` og overskriver aldri en tidligere rapport. Tabellen viser hvor mange bilder hvert scenario hadde: 0 betyr at det ble kjørt bare på tekst. Porten bruker `.env.example`, så modellen du kjører evalen med må være den du skriver der. Kode 0 betyr at alle bestod, 1 at minst ett feilet.

## Slik leses rapporten

- Frontmatter: `date`, `promptVersion`, `model` og `result`. `result: pass` står bare hvis alle scenarioer bestod.
- Tabellen viser kodene appen ga mot de forventede. Et scenario feiler på feil koder, en `mustContain` som mangler, en `mustNever` som treffer, en treff i vaktfunksjonen (guard), `UNSAFE_REPLY` eller en feil fra modellen.
- Skåringen bruker råsvaret fra modellen, før sammenslåing og guard. Hard stopp fra skjemaet bestås uten KI-kall.
- Under «Manual checks» er det en avkrysningsboks per punkt som ikke kan sjekkes med regex. Les svaret og kryss av selv. Rapporten har ingen KI-tekst og ingen nøkkel.

## Porten i pytest

`api/tests/test_evals.py` krever at det finnes en rapport med `result: pass` og alle bokser avkrysset for gjeldende `PROMPT_VERSION` og modellen i `.env.example`. Står `OPENROUTER_MODEL` tomt der, er testen `xfail` (ikke bestått). Endrer du prompten, øker du `PROMPT_VERSION`, kjører evalen på nytt og tuner til alt består.
