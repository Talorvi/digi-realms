#!/usr/bin/env bash
set -euo pipefail

export PATH="$PWD/node_modules/.bin:$HOME/.local/bin:$PATH"
PORT="${SPACETIME_CARE_MISTAKE_MIGRATION_PORT:-3148}"
SERVER="http://127.0.0.1:${PORT}"
DATABASE="digital-realms-care-mistake-migration-$(date +%s)-$$"
BASELINE_COMMIT="${SPACETIME_CARE_MISTAKE_BASELINE_COMMIT:-7421371}"
TEMP_DIR="$(mktemp -d)"
BASELINE_MODULE="$TEMP_DIR/modules/game"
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
    printf '%s\n' '--- Care-mistake migration SpaceTimeDB log ---' >&2
    tail -n 300 "$SERVER_LOG" >&2 2>/dev/null || true
  fi
  if [[ -n "$SERVER_PID" ]] && kill -0 "$SERVER_PID" 2>/dev/null; then
    kill "$SERVER_PID" 2>/dev/null || true
    wait "$SERVER_PID" 2>/dev/null || true
  fi
  rm -rf "$TEMP_DIR"
  return "$status"
}
trap cleanup EXIT INT TERM

git cat-file -e "${BASELINE_COMMIT}^{commit}" 2>/dev/null || {
  printf 'Care-mistake migration baseline commit is unavailable: %s\n' "$BASELINE_COMMIT" >&2
  exit 1
}
if ss -ltn 2>/dev/null | grep -q ":${PORT}"; then
  printf 'Required care-mistake migration port is occupied: %s\n' "$PORT" >&2
  exit 1
fi

mkdir -p "$BASELINE_MODULE/src"
git show "${BASELINE_COMMIT}:modules/game/package.json" >"$BASELINE_MODULE/package.json"
git show "${BASELINE_COMMIT}:modules/game/tsconfig.json" >"$BASELINE_MODULE/tsconfig.json"
git show "${BASELINE_COMMIT}:modules/game/src/index.ts" >"$BASELINE_MODULE/src/index.ts"
git archive "$BASELINE_COMMIT" packages/content packages/domain | tar -x -C "$TEMP_DIR"
mkdir -p "$BASELINE_MODULE/node_modules/@digital-realms"
ln -s "$TEMP_DIR/packages/content" "$BASELINE_MODULE/node_modules/@digital-realms/content"
ln -s "$TEMP_DIR/packages/domain" "$BASELINE_MODULE/node_modules/@digital-realms/domain"
ln -s "$(realpath modules/game/node_modules/spacetimedb)" "$BASELINE_MODULE/node_modules/spacetimedb"
ln -s "$(realpath modules/game/node_modules/typescript)" "$BASELINE_MODULE/node_modules/typescript"

python3 - "$BASELINE_MODULE/src/index.ts" <<'PYMODULE'
from pathlib import Path
import sys

path = Path(sys.argv[1])
source = path.read_text(encoding="utf-8")
needle = "pulseglassHatchPolicy.minimumElapsedSeconds,"
if source.count(needle) != 1:
    raise SystemExit(f"Unable to create schema-44 incubation override for: {needle}")
source = source.replace(needle, "0, // care-mistake migration incubation override")
path.write_text(source, encoding="utf-8")
PYMODULE

spacetime start --data-dir "$TEMP_DIR/database" --non-interactive \
  --listen-addr "127.0.0.1:${PORT}" >"$SERVER_LOG" 2>&1 &
SERVER_PID=$!
for _ in {1..120}; do
  curl --silent --fail --connect-timeout 1 --max-time 2 "$SERVER/v1/ping" >/dev/null 2>&1 && break
  kill -0 "$SERVER_PID" 2>/dev/null || { cat "$SERVER_LOG" >&2; exit 1; }
  sleep 0.25
done

spacetime publish --no-config --server "$SERVER" --module-path "$BASELINE_MODULE" \
  --delete-data=never --yes "$DATABASE"

USERNAME="caremig_$(date +%s)_$(( $$ % 1000 ))"
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  register_player "$USERNAME" 'Care Migration' UTC en
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  choose_starter_egg starter.pulseglass.first_signal
EGG_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT owned_egg.id FROM owned_egg JOIN player ON owned_egg.player_id = player.id WHERE player.username = '$USERNAME'")"
EGG_ID="$(grep -oE '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}' <<<"$EGG_RESULT" | head -n 1)"
[[ -n "$EGG_ID" ]]
EGG_ARG="$(uuid_call_arg "$EGG_ID")"
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" acknowledge_egg "$EGG_ARG"
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" hatch_egg "$EGG_ARG"

PET_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT pet.id, pet.species_key, pet.stage, pet.status FROM pet JOIN player ON pet.player_id = player.id WHERE player.username = '$USERNAME'")"
PET_ID="$(grep -oE '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}' <<<"$PET_RESULT" | head -n 1)"
[[ -n "$PET_ID" ]]
PET_ARG="$(uuid_call_arg "$PET_ID")"

BASELINE_MODULE_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT module_version, schema_version FROM module_info')"
BASELINE_VPET_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT condition_hearts, care_mistakes, completed_trainings FROM partner_v_pet_state WHERE pet_id = '$PET_ID'")"
printf '%s\n%s\n%s\n' "$BASELINE_MODULE_RESULT" "$PET_RESULT" "$BASELINE_VPET_RESULT"
grep -q '"0.44.0-partner-mortality"' <<<"$BASELINE_MODULE_RESULT"
grep -Eq '[|[:space:]]44[[:space:]]*$' <<<"$BASELINE_MODULE_RESULT"
grep -q '"active"' <<<"$PET_RESULT"
grep -Eq '^[[:space:]]*4[[:space:]]*\|[[:space:]]*0[[:space:]]*\|[[:space:]]*0[[:space:]]*$' \
  <<<"$(tail -n 1 <<<"$BASELINE_VPET_RESULT")"

spacetime publish --no-config --server "$SERVER" --module-path modules/game \
  --delete-data=never --yes "$DATABASE"
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  select_partner "$(cat /proc/sys/kernel/random/uuid)" "$PET_ARG"

MODULE_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT module_version, schema_version FROM module_info')"
PRESERVED_PET_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT id, species_key, stage, status FROM pet WHERE id = '$PET_ID'")"
VPET_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT maximum_condition_hearts, condition_hearts, care_mistakes, hunger_mistakes, exhaustion_mistakes, sleep_preparation_mistakes, consecutive_mistakes, longest_mistake_streak, successful_responses_since_last_mistake, recovery_after_mistake_count FROM partner_v_pet_state WHERE pet_id = '$PET_ID'")"
ROUTINE_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT player_daily_routine.wake_local_minute, player_daily_routine.active_duration_minutes, player_daily_routine.rest_duration_minutes, player_daily_routine.revision FROM player_daily_routine JOIN player ON player_daily_routine.player_id = player.id WHERE player.username = '$USERNAME'")"
REST_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT state, schedule_revision FROM partner_rest_state WHERE pet_id = '$PET_ID'")"
MISTAKE_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT COUNT(*) AS mistake_count FROM partner_care_mistake_event WHERE pet_id = '$PET_ID'")"

printf '%s\n%s\n%s\n%s\n%s\n%s\n' \
  "$MODULE_RESULT" "$PRESERVED_PET_RESULT" "$VPET_RESULT" \
  "$ROUTINE_RESULT" "$REST_RESULT" "$MISTAKE_COUNT"

grep -q '"0.46.0-care-mistakes"' <<<"$MODULE_RESULT"
grep -Eq '[|[:space:]]46[[:space:]]*$' <<<"$MODULE_RESULT"
grep -q '"active"' <<<"$PRESERVED_PET_RESULT"
grep -Eq '^[[:space:]]*4[[:space:]]*\|[[:space:]]*4[[:space:]]*\|([[:space:]]*0[[:space:]]*\|){7}[[:space:]]*0[[:space:]]*$' \
  <<<"$(tail -n 1 <<<"$VPET_RESULT")"
grep -Eq '^[[:space:]]*420[[:space:]]*\|[[:space:]]*960[[:space:]]*\|[[:space:]]*480[[:space:]]*\|' \
  <<<"$(tail -n 1 <<<"$ROUTINE_RESULT")"
grep -Eq '"(awake|scheduled_rest)"' <<<"$REST_RESULT"
grep -Eq '^[[:space:]]*0[[:space:]]*$' <<<"$(tail -n 1 <<<"$MISTAKE_COUNT")"

printf '%s\n' \
  'Schema 44 to 46 preserved the partner and V-Pet state, backfilled the daily rhythm and typed care counters, and created no retroactive Care Mistakes.'
