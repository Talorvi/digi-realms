#!/usr/bin/env bash
set -euo pipefail

export PATH="$HOME/.local/bin:$PATH"
PORT="${SPACETIME_AUTOMATIC_EVOLUTION_PAUSE_PORT:-3141}"
SERVER="http://127.0.0.1:${PORT}"
DATABASE="digital-realms-automatic-evolution-pause-$(date +%s)-$$"
TEMP_DIR="$(mktemp -d)"
SMOKE_MODULE="$TEMP_DIR/game-module"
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

bash tools/spacetime/create-fast-test-module.sh "$SMOKE_MODULE"
python3 - "$SMOKE_MODULE/src/index.ts" <<'PYMODULE'
from pathlib import Path
import sys

path = Path(sys.argv[1])
source = path.read_text(encoding="utf-8")
needle = "tutorialStep: Math.max(currentPlayer.tutorialStep, 4),"
if source.count(needle) != 1:
    raise SystemExit(f"Unable to create pause-smoke tutorial override for: {needle}")
source = source.replace(
    needle,
    "tutorialStep: Math.max(currentPlayer.tutorialStep, 5), // pause-smoke companion slot override",
)
path.write_text(source, encoding="utf-8")
PYMODULE

if ss -ltn 2>/dev/null | grep -q ":${PORT}"; then
  printf 'Required automatic evolution pause port is occupied: %s\n' "$PORT" >&2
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

spacetime publish --no-config --server "$SERVER" --module-path "$SMOKE_MODULE" \
  --delete-data=on-conflict --yes "$DATABASE"

USERNAME="aep_$(date +%s)_$(( $$ % 1000 ))"
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  register_player "$USERNAME" 'Automatic Evolution Pause' UTC en
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  choose_starter_egg starter.pulseglass.first_signal

FIRST_EGG_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT owned_egg.id FROM owned_egg JOIN player ON owned_egg.player_id = player.id WHERE player.username = '$USERNAME'")"
FIRST_EGG_ID="$(grep -oE '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}' <<<"$FIRST_EGG_RESULT" | head -n 1)"
FIRST_EGG_ARG="$(uuid_call_arg "$FIRST_EGG_ID")"
sleep 2
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" acknowledge_egg "$FIRST_EGG_ARG"
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" hatch_egg "$FIRST_EGG_ARG"

for _ in {1..80}; do
  FIRST_SPECIES="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
    "SELECT species_key FROM pet WHERE origin_egg_id = '$FIRST_EGG_ID'")"
  grep -q '"species.pollen"' <<<"$FIRST_SPECIES" && break
  sleep 0.25
done
grep -q '"species.pollen"' <<<"$FIRST_SPECIES"
FIRST_PET_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT id FROM pet WHERE origin_egg_id = '$FIRST_EGG_ID'")"
FIRST_PET_ID="$(grep -oE '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}' <<<"$FIRST_PET_RESULT" | head -n 1)"
[[ -n "$FIRST_PET_ID" ]]
FIRST_PET_ARG="$(uuid_call_arg "$FIRST_PET_ID")"

spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  claim_tutorial_companion_egg "$(cat /proc/sys/kernel/random/uuid)"
SECOND_EGG_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT id FROM owned_egg WHERE status = 'incubating'")"
SECOND_EGG_ID="$(grep -oE '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}' <<<"$SECOND_EGG_RESULT" | head -n 1)"
[[ -n "$SECOND_EGG_ID" ]]
SECOND_EGG_ARG="$(uuid_call_arg "$SECOND_EGG_ID")"
sleep 2
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" acknowledge_egg "$SECOND_EGG_ARG"
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" hatch_egg "$SECOND_EGG_ARG"

SECOND_PET_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT id FROM pet WHERE origin_egg_id = '$SECOND_EGG_ID'")"
SECOND_PET_ID="$(grep -oE '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}' <<<"$SECOND_PET_RESULT" | head -n 1)"
[[ -n "$SECOND_PET_ID" ]]
SECOND_PET_ARG="$(uuid_call_arg "$SECOND_PET_ID")"

spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  set_partner_library_state "$(cat /proc/sys/kernel/random/uuid)" "$SECOND_PET_ARG" resting

PAUSED_CLOCK="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT state, evaluation_due_at, remaining_milliseconds FROM partner_evolution_clock WHERE pet_id = '$SECOND_PET_ID'")"
PAUSED_SCHEDULE="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT schedule_key FROM partner_evolution_schedule WHERE pet_id = '$SECOND_PET_ID'")"
printf '%s\n%s\n' "$PAUSED_CLOCK" "$PAUSED_SCHEDULE"
grep -q '"paused"' <<<"$PAUSED_CLOCK"
if grep -q 'evolution-schedule:' <<<"$PAUSED_SCHEDULE"; then
  printf '%s\n' 'Paused partner retained an active evolution schedule.' >&2
  exit 1
fi

spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  set_partner_library_state "$(cat /proc/sys/kernel/random/uuid)" "$FIRST_PET_ARG" resting
ZERO_RAISING_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT COUNT(*) AS raising_count FROM pet JOIN player ON pet.player_id = player.id WHERE player.username = '$USERNAME' AND pet.status = 'active'")"
ZERO_FOCUS_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT COUNT(*) AS focus_count FROM active_partner JOIN player ON active_partner.player_id = player.id WHERE player.username = '$USERNAME'")"
FROZEN_REST_BEFORE="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT state, next_transition_at, routine_offset_milliseconds FROM partner_rest_state WHERE pet_id = '$FIRST_PET_ID'")"
FROZEN_AGE_BEFORE="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT biological_age_milliseconds FROM partner_lifecycle_state WHERE pet_id = '$FIRST_PET_ID'")"
printf '%s\n%s\n%s\n%s\n' \
  "$ZERO_RAISING_RESULT" "$ZERO_FOCUS_RESULT" "$FROZEN_REST_BEFORE" "$FROZEN_AGE_BEFORE"
grep -Eq '^[[:space:]]*0[[:space:]]*$' <<<"$(tail -n 1 <<<"$ZERO_RAISING_RESULT")"
grep -Eq '^[[:space:]]*0[[:space:]]*$' <<<"$(tail -n 1 <<<"$ZERO_FOCUS_RESULT")"

sleep 2
FROZEN_REST_AFTER="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT state, next_transition_at, routine_offset_milliseconds FROM partner_rest_state WHERE pet_id = '$FIRST_PET_ID'")"
FROZEN_AGE_AFTER="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT biological_age_milliseconds FROM partner_lifecycle_state WHERE pet_id = '$FIRST_PET_ID'")"
[[ "$FROZEN_REST_AFTER" == "$FROZEN_REST_BEFORE" ]]
[[ "$FROZEN_AGE_AFTER" == "$FROZEN_AGE_BEFORE" ]]

spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  set_partner_library_state "$(cat /proc/sys/kernel/random/uuid)" "$FIRST_PET_ARG" raising
RESTORED_FOCUS_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT active_partner.pet_id FROM active_partner JOIN player ON active_partner.player_id = player.id WHERE player.username = '$USERNAME'")"
RESUMED_REST_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT routine_offset_milliseconds FROM partner_rest_state WHERE pet_id = '$FIRST_PET_ID'")"
printf '%s\n%s\n' "$RESTORED_FOCUS_RESULT" "$RESUMED_REST_RESULT"
grep -q "$FIRST_PET_ID" <<<"$RESTORED_FOCUS_RESULT"
RESUMED_ROUTINE_OFFSET="$(tail -n 1 <<<"$RESUMED_REST_RESULT" | tr -d '[:space:]')"
[[ "$RESUMED_ROUTINE_OFFSET" =~ ^[0-9]+$ ]]
[[ "$RESUMED_ROUTINE_OFFSET" -ge 1900 ]]

sleep 9
RESTING_SPECIES="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT species_key, status FROM pet WHERE id = '$SECOND_PET_ID'")"
printf '%s\n' "$RESTING_SPECIES"
grep -q '"species.blinkseed"' <<<"$RESTING_SPECIES"
grep -q '"resting"' <<<"$RESTING_SPECIES"

spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  set_partner_library_state "$(cat /proc/sys/kernel/random/uuid)" "$SECOND_PET_ARG" raising
RESUMED_CLOCK="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT state, evaluation_due_at, remaining_milliseconds FROM partner_evolution_clock WHERE pet_id = '$SECOND_PET_ID'")"
RESUMED_SCHEDULE="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT schedule_key FROM partner_evolution_schedule WHERE pet_id = '$SECOND_PET_ID'")"
printf '%s\n%s\n' "$RESUMED_CLOCK" "$RESUMED_SCHEDULE"
grep -q '"growing"' <<<"$RESUMED_CLOCK"
grep -q 'evolution-schedule:' <<<"$RESUMED_SCHEDULE"

for _ in {1..80}; do
  RESUMED_SPECIES="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
    "SELECT species_key, status FROM pet WHERE id = '$SECOND_PET_ID'")"
  grep -q '"species.pollen"' <<<"$RESUMED_SPECIES" && break
  sleep 0.25
done
printf '%s\n' "$RESUMED_SPECIES"
grep -q '"species.pollen"' <<<"$RESUMED_SPECIES"
grep -q '"active"' <<<"$RESUMED_SPECIES"

WINDOW_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT outcome, selected_route_key FROM partner_evolution_window_result WHERE pet_id = '$SECOND_PET_ID'")"
printf '%s\n' "$WINDOW_RESULT"
[[ "$(grep -c '"evolved"' <<<"$WINDOW_RESULT")" -eq 1 ]]
grep -q '"route.blinkseed.pollen"' <<<"$WINDOW_RESULT"

printf '%s\n' \
  'Library storage allowed zero raising partners, removed focus, froze lifecycle and daily-rest time, restored focus with a virtual-time offset, and resumed the exact remaining Blinkseed evolution window.'
