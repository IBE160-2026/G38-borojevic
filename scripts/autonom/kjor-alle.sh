#!/usr/bin/env bash
# Kjører alle stories etter hverandre med kjor-story.sh, uten en Claude-økt som orkestrator.
# Når Claude-kvoten er brukt opp, venter skriptet til den er tilbake og kjører samme story videre.
# Se docs/autonom-kjoring.md.
#
# Start (fra repoet, på main eller en story/X.Y-*-branch):
#   cp scripts/autonom/kjor-alle.sh .autonom/ && nohup caffeinate -i .autonom/kjor-alle.sh >/dev/null 2>&1 &
#   tail -f .autonom/kjor-alle.log
# Kopien i .autonom/ (gitignorert) gjør at skriptet ikke endres under kjøring når branchene byttes.
#
# Stopp pent mellom to stories: touch .autonom/STOPP
#
# Miljøvariabler (valgfrie, i tillegg til de kjor-story.sh leser):
#   AUTONOM_VENT_SEK        sekunder mellom hver sjekk av kvoten (standard 900)
#   AUTONOM_MAKS_VENT_SEK   lengste samlede venting på kvoten per story (standard 36000 = 10 t)
#   AUTONOM_MAKS_FORSOK     flest kjøringer av samme story etter kvotestopp (standard 6)
set -uo pipefail

ROOT="$(git -C "$(dirname "$0")" rev-parse --show-toplevel)"
cd "$ROOT"
LOGG=".autonom/kjor-alle.log"
mkdir -p .autonom
VENT="${AUTONOM_VENT_SEK:-900}"
MAKS_VENT="${AUTONOM_MAKS_VENT_SEK:-36000}"
MAKS_FORSOK="${AUTONOM_MAKS_FORSOK:-6}"
# Tekst som betyr at Claude-kvoten eller API-et sa stopp, ikke at storyen feilet.
KVOTE_MONSTER='usage limit|hit your limit|limit reached|resets at|resets [0-9]|rate.?limit|overloaded|API Error: (429|529)'

logg() { echo "$(date '+%Y-%m-%d %H:%M:%S') $*" >> "$LOGG"; }
varsle() { osascript -e "display notification \"$1\" with title \"Felleklar autonom\"" >/dev/null 2>&1 || true; }
slutt() { logg "SLUTT: $1"; varsle "$1"; rm -f .autonom/STOPP; exit "$2"; }

# Ser etter kvotestopp i slutten av den nyeste story-loggen (sluttsvaret og feilen står sist).
kvotestopp() {
  local siste
  siste=$(ls -t .autonom/*.jsonl 2>/dev/null | head -1)
  [ -n "$siste" ] && tail -n 3 "$siste" | grep -qiE "$KVOTE_MONSTER"
}

# Ett lite kall for å se om kvoten er tilbake.
kvote_tilbake() {
  local svar
  svar=$(claude -p "Svar bare: OK" ${AUTONOM_MODEL:+--model "$AUTONOM_MODEL"} --output-format json 2>&1)
  echo "$svar" | grep -qiE "$KVOTE_MONSTER" && return 1
  echo "$svar" | grep -q '"is_error":false'
}

logg "START (pid $$, branch $(git branch --show-current))"
forrige_nokkel=""
forsok=0
ventet=0

while true; do
  [ -f .autonom/STOPP ] && slutt "stoppet av .autonom/STOPP" 0

  nokkel=$(grep -E '^  [0-9]+-[0-9]+-[a-z0-9-]+: (backlog|ready-for-dev|in-progress|review)$' sprint/sprint-status.yaml \
    | head -1 | sed -E 's/^  ([^:]+):.*/\1/')
  if [ "$nokkel" != "$forrige_nokkel" ]; then
    forsok=0; ventet=0; forrige_nokkel="$nokkel"
  fi

  logg "STORY ${nokkel:-ingen} (forsøk $((forsok + 1)))"
  utdata=$(scripts/autonom/kjor-story.sh --neste 2>&1)
  kode=$?
  echo "$utdata" | sed 's/^/    /' >> "$LOGG"
  resultat=$(echo "$utdata" | grep 'AUTONOM-RESULTAT:' | tail -1)
  logg "RESULTAT exit $kode: $resultat"

  case "$kode:$resultat" in
    0:*ferdig*) slutt "alle stories er ferdige" 0 ;;
    0:*merget*) varsle "Story ferdig: ${nokkel}"; continue ;;
    0:*) slutt "story ferdig uten merge: $resultat" 0 ;;
  esac

  if [ "$kode" = "5" ] && kvotestopp; then
    forsok=$((forsok + 1))
    [ "$forsok" -lt "$MAKS_FORSOK" ] || slutt "kvotestopp $forsok ganger på $nokkel, gir opp" 6
    logg "KVOTE brukt opp under $nokkel. Venter, sjekker hvert $((VENT / 60)). minutt."
    varsle "Kvoten er brukt opp. Venter og fortsetter med $nokkel."
    until kvote_tilbake; do
      [ "$ventet" -lt "$MAKS_VENT" ] || slutt "ventet over $((MAKS_VENT / 3600)) t på kvoten under $nokkel" 6
      [ -f .autonom/STOPP ] && slutt "stoppet av .autonom/STOPP mens den ventet på kvoten" 0
      sleep "$VENT"
      ventet=$((ventet + VENT))
    done
    logg "KVOTE tilbake. Fortsetter $nokkel."
    continue
  fi

  slutt "stoppet på $nokkel: exit $kode ${resultat:-uten resultatlinje}. Se $LOGG og .autonom/" "$kode"
done
