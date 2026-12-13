#!/usr/bin/env bash
# Kjører én story uten menneske i loopen: bmad-build-auto i en egen Claude-prosess
# (ny kontekst, kan starte egne subagenter), og merger PR-en hvis storyen ble ferdig.
# Se docs/autonom-kjoring.md.
#
# Bruk:
#   scripts/autonom/kjor-story.sh --neste            første story som ikke er done
#   scripts/autonom/kjor-story.sh 1-1-start-felleklar-with-one-command
#
# Miljøvariabler (valgfrie):
#   AUTONOM_PERMISSION_MODE  standard acceptEdits (tillatelser i .claude/settings.local.json)
#   AUTONOM_MODEL            modell for story-prosessen, ellers standardmodellen
#   AUTONOM_INGEN_MERGE=1    lar PR-en stå åpen i stedet for å merge den
#
# Siste linje på stdout er alltid «AUTONOM-RESULTAT: …».
# Exit: 0 done eller ingen stories igjen, 2 feil oppsett, 3 mangler nøkkel, 4 blocked, 5 ukjent utfall.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$ROOT"
STATUS_FIL="sprint/sprint-status.yaml"

stopp() { echo "AUTONOM-RESULTAT: blocked $2"; exit "$1"; }

nokkel="${1:---neste}"
if [ "$nokkel" = "--neste" ]; then
  nokkel=$(grep -E '^  [0-9]+-[0-9]+-[a-z0-9-]+: (backlog|ready-for-dev|in-progress|review)$' "$STATUS_FIL" \
    | head -1 | sed -E 's/^  ([^:]+):.*/\1/' || true)
  if [ -z "$nokkel" ]; then
    echo "AUTONOM-RESULTAT: ferdig (ingen stories igjen)"
    exit 0
  fi
fi
grep -qE "^  $nokkel: " "$STATUS_FIL" || stopp 2 "ukjent story-nøkkel $nokkel"

epic="${nokkel%%-*}"
rest="${nokkel#*-}"
id="$epic.${rest%%-*}"
tittel=$(grep -m1 "^### Story $id: " docs/epics.md | sed "s/^### Story $id: //" || true)
[ -n "$tittel" ] || stopp 2 "fant ikke Story $id i docs/epics.md"

# Epic 5 bruker ekte KI og trenger nøkkelen. Fila leses bare for å se at variabelen har en verdi.
if [ "$epic" = "5" ]; then
  if ! grep -qsE '^OPENROUTER_API_KEY=.+' .env api/.env; then
    stopp 3 "Epic 5 trenger OPENROUTER_API_KEY i .env (og OpenRouter-kontoen satt til ZDR only med kredittgrense USD 10)"
  fi
fi

gren=$(git branch --show-current)
case "$gren" in
  main)
    [ -z "$(git status --porcelain)" ] || stopp 2 "arbeidstreet på main er ikke rent"
    git pull --ff-only -q
    ;;
  "story/$id-"*) ;;  # gjenopptar en avbrutt story
  *) stopp 2 "står på $gren, forventet main eller story/$id-*" ;;
esac

mkdir -p .autonom
logg=".autonom/$(date +%Y%m%d-%H%M%S)-$nokkel.jsonl"
echo "Story $id: $tittel"
echo "Logg: $logg"

ledetekst="Run the bmad-build-auto skill for Story $id: $tittel (sprint key $nokkel in sprint/sprint-status.yaml, story text in docs/epics.md). The project root is $ROOT."

set +e
claude -p "$ledetekst" \
  --permission-mode "${AUTONOM_PERMISSION_MODE:-acceptEdits}" \
  ${AUTONOM_MODEL:+--model "$AUTONOM_MODEL"} \
  --output-format stream-json --verbose > "$logg" 2>&1
kode=$?
set -e

# Siste AUTONOM-RESULTAT-linje i sluttsvaret fra story-prosessen.
resultat=$(python3 -I - "$logg" <<'PY'
import json, sys
svar = ""
for linje in open(sys.argv[1], encoding="utf-8", errors="replace"):
    try:
        hendelse = json.loads(linje)
    except ValueError:
        continue
    if hendelse.get("type") == "result":
        svar = hendelse.get("result") or ""
treff = [l.strip() for l in svar.splitlines() if "AUTONOM-RESULTAT:" in l]
print(treff[-1][treff[-1].index("AUTONOM-RESULTAT:"):] if treff else "")
PY
)

case "$resultat" in
  "AUTONOM-RESULTAT: done"*)
    pr=$(echo "$resultat" | grep -oE 'https://github\.com/[^ )]+/pull/[0-9]+' || true)
    [ -n "$pr" ] || stopp 5 "done uten PR-lenke, se $logg"
    info=$(gh pr view "$pr" --json state,headRefName,baseRefName,comments \
      -q '.state + " " + .headRefName + " " + .baseRefName + " " + (.comments | length | tostring)')
    set -- $info
    [ "$1" = "OPEN" ] && [ "$3" = "main" ] || stopp 5 "PR $pr er ikke åpen mot main ($info)"
    case "$2" in "story/$id-"*) ;; *) stopp 5 "PR $pr kommer fra feil branch ($2)" ;; esac
    [ "$4" -ge 1 ] || stopp 5 "PR $pr mangler kommentaren med kodegjennomgangen"
    git fetch -q origin "$2"
    git show "origin/$2:$STATUS_FIL" | grep -qE "^  $nokkel: done$" \
      || stopp 5 "sprint-status på $2 sier ikke done for $nokkel"
    if [ "${AUTONOM_INGEN_MERGE:-0}" = "1" ]; then
      echo "AUTONOM-RESULTAT: done $pr (ikke merget)"
      exit 0
    fi
    gh pr merge "$pr" --merge --delete-branch
    git switch -q main
    git pull --ff-only -q
    echo "AUTONOM-RESULTAT: done $pr (merget)"
    ;;
  "AUTONOM-RESULTAT: blocked"*)
    echo "$resultat"
    exit 4
    ;;
  *)
    stopp 5 "ingen resultatlinje fra story-prosessen (exit $kode), se $logg"
    ;;
esac
