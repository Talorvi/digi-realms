#!/usr/bin/env bash
set -euo pipefail

export PATH="$HOME/.local/bin:$PATH"
PORT="${SPACETIME_BATTLE_RECORD_PORT:-3143}"
SERVER="http://127.0.0.1:${PORT}"
DATABASE="digital-realms-battle-record-$(date +%s)-$$"
TEMP_DIR="$(mktemp -d)"
MODULE="$TEMP_DIR/game-module"
SERVER_LOG="$TEMP_DIR/spacetimedb.log"
SERVER_PID=""

uuid_call_arg() {
  local decimal
  decimal="$(python3 -c "print(int('$1'.replace('-', ''), 16))")"
  printf '[%s]' "$decimal"
}

cleanup() {
  local status=$?
  if [[ "$status" -ne 0 ]]; then
    printf '%s\n' '--- Partner battle-record SpaceTimeDB log ---' >&2
    cat "$SERVER_LOG" >&2 2>/dev/null || true
  fi
  if [[ -n "$SERVER_PID" ]] && kill -0 "$SERVER_PID" 2>/dev/null; then
    kill "$SERVER_PID" 2>/dev/null || true
    wait "$SERVER_PID" 2>/dev/null || true
  fi
  rm -rf "$TEMP_DIR"
  return "$status"
}
trap cleanup EXIT INT TERM

bash tools/spacetime/create-fast-test-module.sh "$MODULE"
python3 - "$MODULE/src/index.ts" <<'PYMODULE'
from pathlib import Path
import sys

path = Path(sys.argv[1])
source = path.read_text(encoding="utf-8")
needle = "evaluationAfterSeconds: form.sourceSpeciesKey === blinkseedPollenPolicy.fromSpeciesKey ? 8 : form.sourceSpeciesKey === pollenCinderlynPolicy.fromSpeciesKey ? 30 : 20, // fast-test automatic growth override"
replacement = "evaluationAfterSeconds: form.sourceSpeciesKey === blinkseedPollenPolicy.fromSpeciesKey ? 2 : form.sourceSpeciesKey === pollenCinderlynPolicy.fromSpeciesKey ? 2 : 12, // battle-record smoke growth override"
if source.count(needle) != 1:
    raise SystemExit("Unable to apply battle-record growth override")
path.write_text(source.replace(needle, replacement), encoding="utf-8")
PYMODULE

if ss -ltn 2>/dev/null | grep -q ":${PORT}"; then
  printf 'Required battle-record smoke port is occupied: %s\n' "$PORT" >&2
  exit 1
fi

spacetime start --data-dir "$TEMP_DIR/database" --non-interactive \
  --listen-addr "127.0.0.1:${PORT}" >"$SERVER_LOG" 2>&1 &
SERVER_PID=$!
for _ in {1..120}; do
  curl --silent --fail --connect-timeout 1 --max-time 2 "$SERVER/v1/ping" >/dev/null 2>&1 && break
  kill -0 "$SERVER_PID" 2>/dev/null || { cat "$SERVER_LOG" >&2; exit 1; }
  sleep 0.25
done

spacetime publish --no-config --server "$SERVER" --module-path "$MODULE" \
  --delete-data=on-conflict --yes "$DATABASE"
USERNAME="battle_$(date +%s)_$(( $$ % 1000 ))"
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  register_player "$USERNAME" 'Battle Keeper' UTC en
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  choose_starter_egg starter.pulseglass.first_signal

EGG_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT owned_egg.id FROM owned_egg JOIN player ON owned_egg.player_id = player.id WHERE player.username = '$USERNAME'")"
EGG_ID="$(grep -oE '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}' <<<"$EGG_RESULT" | head -n 1)"
[[ -n "$EGG_ID" ]]
EGG_ARG="$(uuid_call_arg "$EGG_ID")"
sleep 2
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" acknowledge_egg "$EGG_ARG"
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" hatch_egg "$EGG_ARG"

PET_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT pet.id FROM pet JOIN player ON pet.player_id = player.id WHERE player.username = '$USERNAME'")"
PET_ID="$(grep -oE '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}' <<<"$PET_RESULT" | head -n 1)"
[[ -n "$PET_ID" ]]
PET_ARG="$(uuid_call_arg "$PET_ID")"

for _ in {1..80}; do
  PET_STAGE_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
    "SELECT species_key, stage FROM pet WHERE id = '$PET_ID'")"
  grep -q '"Rookie"' <<<"$PET_STAGE_RESULT" && break
  sleep 0.25
done
printf '%s\n' "$PET_STAGE_RESULT"
grep -q '"Rookie"' <<<"$PET_STAGE_RESULT"

INITIAL_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT form_sequence, current_form_battles, lifetime_battles FROM partner_battle_record WHERE pet_id = '$PET_ID'")"
printf '%s\n' "$INITIAL_RESULT"
grep -Eq '[|[:space:]]2[[:space:]]*\|[[:space:]]*0[[:space:]]*\|[[:space:]]*0[[:space:]]*$' <<<"$INITIAL_RESULT"

spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  start_practice_battle "$(cat /proc/sys/kernel/random/uuid)" encounter.practice.signal_droid
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  start_team_practice_battle "$(cat /proc/sys/kernel/random/uuid)" "[$PET_ARG]" break_frontline '["front_1"]' 1

RECORD_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT form_sequence, current_form_battles, current_form_wins, current_form_losses, current_form_draws, lifetime_battles, lifetime_wins, lifetime_losses, lifetime_draws FROM partner_battle_record WHERE pet_id = '$PET_ID'")"
EVENT_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT battle_kind, outcome, form_sequence FROM partner_battle_record_event WHERE pet_id = '$PET_ID'")"
printf '%s\n%s\n' "$RECORD_RESULT" "$EVENT_RESULT"
grep -Eq '[|[:space:]]2[[:space:]]*\|[[:space:]]*2[[:space:]]*\|' <<<"$RECORD_RESULT"
grep -Eq '\|[[:space:]]*2[[:space:]]*\|' <<<"$RECORD_RESULT"
[[ "$(grep -c '"practice"' <<<"$EVENT_RESULT")" -eq 1 ]]
[[ "$(grep -c '"team_pve"' <<<"$EVENT_RESULT")" -eq 1 ]]
[[ "$(grep -cE '"win"|"loss"|"draw"' <<<"$EVENT_RESULT")" -eq 2 ]]

for _ in {1..100}; do
  CHAMPION_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
    "SELECT species_key, stage FROM pet WHERE id = '$PET_ID'")"
  grep -q '"Champion"' <<<"$CHAMPION_RESULT" && break
  sleep 0.25
done
printf '%s\n' "$CHAMPION_RESULT"
grep -q '"Champion"' <<<"$CHAMPION_RESULT"

RESET_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT form_sequence, current_form_battles, lifetime_battles FROM partner_battle_record WHERE pet_id = '$PET_ID'")"
printf '%s\n' "$RESET_RESULT"
grep -Eq '[|[:space:]]3[[:space:]]*\|[[:space:]]*0[[:space:]]*\|[[:space:]]*2[[:space:]]*$' <<<"$RESET_RESULT"

printf '%s\n' \
  'Partner battle-record smoke passed: practice and team PvE were counted once, then evolution reset only the current-form total.'
