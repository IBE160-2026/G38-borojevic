#!/usr/bin/env bash
# Røyktest av appen slik `docker compose up` starter den.
# Bruk: start appen (`docker compose up --build -d`), kjør så `scripts/docker/royktest.sh`.
# GitHub Actions kjører den samme testen (.github/workflows/docker.yml).
# Alle kall går gjennom web på port 3000, slik nettleseren gjør.
set -euo pipefail

BASE="${BASE:-http://localhost:3000}"
feil=0

ok()   { echo "OK    $*"; }
galt() { echo "FEIL  $*"; feil=1; }

# 1. Vent på at web og api svarer (opptil 90 sekunder).
for _ in $(seq 1 45); do
  if curl -fsS "$BASE/api/health" >/dev/null 2>&1; then break; fi
  sleep 2
done
helse=$(curl -fsS "$BASE/api/health" || true)
[[ "$helse" == *'"status":"ok"'* ]] && ok "/api/health: $helse" || { galt "/api/health svarer ikke ($helse)"; exit 1; }

# 2. Uten nøkkel skal api-et kjøre i Demo-modus.
status=$(curl -fsS "$BASE/api/status" || true)
if [[ "${FORVENT_MODUS:-demo}" == "demo" ]]; then
  [[ "$status" == *'"demo"'* ]] && ok "/api/status: $status" || galt "/api/status er ikke demo ($status)"
else
  [[ "$status" == *'"live"'* ]] && ok "/api/status: $status" || galt "/api/status er ikke live ($status)"
fi

# 3. Sidene i appen.
for side in / /kurs /quiz /felthjelper /kilder; do
  kode=$(curl -sL -o /dev/null -w '%{http_code}' "$BASE$side")
  [[ "$kode" == "200" ]] && ok "side $side: $kode" || galt "side $side: $kode"
done

# 4. Felthjelperen i Demo-modus spiller av et testscenario fra content/.
if [[ "${FORVENT_MODUS:-demo}" == "demo" ]]; then
  svar=$(curl -sS -X POST "$BASE/api/field-helper/check" -H 'Content-Type: application/json' \
    -d '{"sessionId":"00000000-0000-4000-8000-000000000001","scenarioId":"ts-01-bjork-aapen-plen","planText":"Hvilken vei bør den falle?","images":[],"knownFacts":{"diameterCm":15}}' \
    -w '\n%{http_code}')
  kode=${svar##*$'\n'}; kropp=${svar%$'\n'*}
  [[ "$kode" == "200" && "$kropp" == *'"reply"'* && "$kropp" == *'"hardStops":[]'* ]] \
    && ok "demo-scenario ts-01: $kode" || galt "demo-scenario ts-01: $kode $kropp"
fi

# 5. Sikkerhetsreglene: sagen går gir Hard Stop før KI-en blir spurt.
svar=$(curl -sS -X POST "$BASE/api/field-helper/check" -H 'Content-Type: application/json' \
  -d '{"sessionId":"00000000-0000-4000-8000-000000000001","scenarioId":"ts-09-sagen-gar","planText":"Sagen står på mens jeg ser på treet.","images":[],"knownFacts":{"diameterCm":30,"sawRunning":true}}' \
  -w '\n%{http_code}')
kode=${svar##*$'\n'}; kropp=${svar%$'\n'*}
[[ "$kode" == "200" && "$kropp" == *'SAW_RUNNING'* ]] \
  && ok "Hard Stop SAW_RUNNING: $kode" || galt "Hard Stop SAW_RUNNING: $kode $kropp"

if [[ $feil -ne 0 ]]; then echo "Røyktesten feilet."; exit 1; fi
echo "Røyktesten gikk grønt."
