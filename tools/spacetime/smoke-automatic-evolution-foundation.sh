#!/usr/bin/env bash
set -euo pipefail

export PATH="$HOME/.local/bin:$PATH"
DB_PORT="${SPACETIME_AUTOMATIC_EVOLUTION_DB_PORT:-3114}"
DB_SERVER="http://127.0.0.1:${DB_PORT}"
DATABASE="digital-realms-automatic-evolution-$(date +%s)-$$"
TEMP_DIR="$(mktemp -d)"
SMOKE_MODULE="$TEMP_DIR/game-module"
DB_LOG="$TEMP_DIR/spacetimedb.log"
DB_PID=""

uuid_call_arg() {
  local uuid="$1"
  local decimal
  decimal="$(python3 -c "print(int('$uuid'.replace('-', ''), 16))")"
  printf '[%s]' "$decimal"
}

cleanup() {
  local status=$?
  if [[ "$status" -ne 0 ]]; then
    printf '%s\n' '--- automatic evolution SpaceTimeDB log ---' >&2
    cat "$DB_LOG" >&2 2>/dev/null || true
  fi
  if [[ -n "$DB_PID" ]] && kill -0 "$DB_PID" 2>/dev/null; then
    kill "$DB_PID" 2>/dev/null || true
    wait "$DB_PID" 2>/dev/null || true
  fi
  rm -rf "$TEMP_DIR"
  return "$status"
}
trap cleanup EXIT INT TERM

bash tools/spacetime/create-fast-test-module.sh "$SMOKE_MODULE"

if ss -ltn 2>/dev/null | grep -q ":${DB_PORT}"; then
  printf 'Required automatic-evolution smoke port is occupied: %s\n' "$DB_PORT" >&2
  exit 1
fi

spacetime start \
  --data-dir "$TEMP_DIR/database" \
  --non-interactive \
  --listen-addr "127.0.0.1:${DB_PORT}" >"$DB_LOG" 2>&1 &
DB_PID=$!

for _ in {1..120}; do
  if curl --silent --fail --connect-timeout 1 --max-time 2 "$DB_SERVER/v1/ping" >/dev/null 2>&1; then
    break
  fi
  if ! kill -0 "$DB_PID" 2>/dev/null; then
    cat "$DB_LOG" >&2
    exit 1
  fi
  sleep 0.25
done

spacetime publish \
  --no-config \
  --server "$DB_SERVER" \
  --module-path "$SMOKE_MODULE" \
  --delete-data=on-conflict \
  --yes \
  "$DATABASE"

USERNAME="auto_$(date +%s)_$(( $$ % 1000 ))"
spacetime call --no-config --server "$DB_SERVER" --yes "$DATABASE" \
  register_player "$USERNAME" 'Automatic Evolution' UTC en
spacetime call --no-config --server "$DB_SERVER" --yes "$DATABASE" \
  choose_starter_egg starter.pulseglass.first_signal

EGG_QUERY="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
  "SELECT owned_egg.id FROM owned_egg JOIN player ON owned_egg.player_id = player.id WHERE player.username = '$USERNAME'")"
EGG_ID="$(grep -oE '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}' <<<"$EGG_QUERY" | head -n 1)"
test -n "$EGG_ID"
EGG_ARG="$(uuid_call_arg "$EGG_ID")"

sleep 2
spacetime call --no-config --server "$DB_SERVER" --yes "$DATABASE" acknowledge_egg "$EGG_ARG"
spacetime call --no-config --server "$DB_SERVER" --yes "$DATABASE" hatch_egg "$EGG_ARG"

PET_QUERY="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
  "SELECT pet.id FROM pet JOIN player ON pet.player_id = player.id WHERE player.username = '$USERNAME'")"
PET_ID="$(grep -oE '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}' <<<"$PET_QUERY" | head -n 1)"
test -n "$PET_ID"

for _ in {1..80}; do
  SPECIES_RESULT="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
    "SELECT species_key FROM pet WHERE id = '$PET_ID'")"
  if grep -q '"species.pollen"' <<<"$SPECIES_RESULT"; then
    break
  fi
  sleep 0.25
done
printf '%s\n' "$SPECIES_RESULT"
grep -q '"species.pollen"' <<<"$SPECIES_RESULT"

WINDOW_RESULT="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
  "SELECT outcome, selected_route_key, target_species_key, selection_reason FROM partner_evolution_window_result WHERE pet_id = '$PET_ID'")"
printf '%s\n' "$WINDOW_RESULT"
[[ "$(grep -c '"evolved"' <<<"$WINDOW_RESULT")" -eq 1 ]]
[[ "$(grep -c '"route.blinkseed.pollen"' <<<"$WINDOW_RESULT")" -eq 1 ]]
grep -q '"species.pollen"' <<<"$WINDOW_RESULT"
grep -q '"single_route_due"' <<<"$WINDOW_RESULT"

HISTORY_RESULT="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
  "SELECT species_key, stage, sequence, entered_at, exited_at FROM pet_form_history WHERE pet_id = '$PET_ID'")"
printf '%s\n' "$HISTORY_RESULT"
[[ "$(grep -c '"species.blinkseed"' <<<"$HISTORY_RESULT")" -eq 1 ]]
[[ "$(grep -c '"species.pollen"' <<<"$HISTORY_RESULT")" -eq 1 ]]

CLOCK_RESULT="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
  "SELECT source_species_key, source_stage, state, natural_evolution_available FROM partner_evolution_clock WHERE pet_id = '$PET_ID'")"
printf '%s\n' "$CLOCK_RESULT"
grep -q '"species.pollen"' <<<"$CLOCK_RESULT"
grep -q '"growing"' <<<"$CLOCK_RESULT"

SCHEDULE_RESULT="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
  "SELECT schedule_key FROM partner_evolution_schedule WHERE pet_id = '$PET_ID'")"
printf '%s\n' "$SCHEDULE_RESULT"
grep -q 'evolution-schedule:' <<<"$SCHEDULE_RESULT"

MANUAL_RESULT="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
  "SELECT reducer_name FROM processed_command WHERE reducer_name = 'evolve_partner'")"
printf '%s\n' "$MANUAL_RESULT"
if grep -q '"evolve_partner"' <<<"$MANUAL_RESULT"; then
  printf '%s\n' 'Automatic Blinkseed evolution unexpectedly used the manual reducer ledger.' >&2
  exit 1
fi

for _ in {1..280}; do
  CHAIN_SPECIES_RESULT="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
    "SELECT species_key FROM pet WHERE id = '$PET_ID'")"
  if grep -q '"species.patchmire"' <<<"$CHAIN_SPECIES_RESULT"; then
    break
  fi
  sleep 0.25
done
printf '%s\n' "$CHAIN_SPECIES_RESULT"
grep -q '"species.patchmire"' <<<"$CHAIN_SPECIES_RESULT"

CHAIN_WINDOW_RESULT="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
  "SELECT form_sequence, selected_route_key, target_species_key, selection_reason FROM partner_evolution_window_result WHERE pet_id = '$PET_ID'")"
printf '%s\n' "$CHAIN_WINDOW_RESULT"
[[ "$(grep -c '"route.blinkseed.pollen"' <<<"$CHAIN_WINDOW_RESULT")" -eq 1 ]]
[[ "$(grep -Ec '"route\.pollen\.(cinderlyn|mirebit)"' <<<"$CHAIN_WINDOW_RESULT")" -eq 1 ]]
[[ "$(grep -Ec '"route\.(cinderlyn|mirebit)\.patchmire"' <<<"$CHAIN_WINDOW_RESULT")" -eq 1 ]]
grep -Eq '"deadline_(highest_score|route_priority|stable_route_key)"' <<<"$CHAIN_WINDOW_RESULT"
grep -q '"fallback_route_due"' <<<"$CHAIN_WINDOW_RESULT"

CHAIN_HISTORY_RESULT="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
  "SELECT species_key, stage, sequence FROM pet_form_history WHERE pet_id = '$PET_ID'")"
printf '%s\n' "$CHAIN_HISTORY_RESULT"
[[ "$(grep -c '"species.blinkseed"' <<<"$CHAIN_HISTORY_RESULT")" -eq 1 ]]
[[ "$(grep -c '"species.pollen"' <<<"$CHAIN_HISTORY_RESULT")" -eq 1 ]]
[[ "$(grep -Ec '"species\.(cinderlyn|mirebit)"' <<<"$CHAIN_HISTORY_RESULT")" -eq 1 ]]
[[ "$(grep -c '"species.patchmire"' <<<"$CHAIN_HISTORY_RESULT")" -eq 1 ]]

MANUAL_RESULT="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
  "SELECT reducer_name FROM processed_command WHERE reducer_name = 'evolve_partner'")"
if grep -q '"evolve_partner"' <<<"$MANUAL_RESULT"; then
  printf '%s\n' 'The automatic early-stage chain unexpectedly used the manual reducer ledger.' >&2
  exit 1
fi

printf '%s\n' 'Automatic Blinkseed, Pollen, and Rookie evolution chain smoke passed.'
