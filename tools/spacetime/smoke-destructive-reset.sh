#!/usr/bin/env bash
set -euo pipefail

export PATH="$HOME/.local/bin:$PATH"

DB_PORT="${SPACETIME_RESET_SMOKE_DB_PORT:-3138}"
SERVER="http://127.0.0.1:${DB_PORT}"
DATABASE="digital-realms-reset-smoke-$(date +%s)-$$"
TEMP_DIR="$(mktemp -d)"
MODULE_COPY="$TEMP_DIR/game-module"
DB_LOG="$TEMP_DIR/spacetimedb.log"
DB_PID=""

cleanup() {
  local status=$?
  if [[ "$status" -ne 0 ]]; then
    printf '%s\n' '--- destructive reset smoke SpaceTimeDB log ---' >&2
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

if ss -ltn 2>/dev/null | grep -q ":${DB_PORT}"; then
  printf 'Required destructive-reset smoke port is occupied: %s\n' "$DB_PORT" >&2
  exit 1
fi

bash tools/spacetime/create-fast-test-module.sh "$MODULE_COPY"

spacetime start \
  --data-dir "$TEMP_DIR/database" \
  --non-interactive \
  --listen-addr "127.0.0.1:${DB_PORT}" >"$DB_LOG" 2>&1 &
DB_PID=$!

for _ in {1..120}; do
  if curl --silent --fail --connect-timeout 1 --max-time 2 "$SERVER/v1/ping" >/dev/null 2>&1; then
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
  --server "$SERVER" \
  --module-path "$MODULE_COPY" \
  --delete-data=on-conflict \
  --yes \
  "$DATABASE"

USERNAME="reset_$(( $(date +%s) % 1000000 ))_$(( $$ % 1000 ))"
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  register_player "$USERNAME" 'Reset Smoke Keeper' UTC en
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  choose_starter_egg starter.pulseglass.first_signal

PLAYER_COUNT_BEFORE="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT COUNT(*) AS player_count FROM player')"
EGG_COUNT_BEFORE="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT COUNT(*) AS egg_count FROM owned_egg')"
grep -Eq '^[[:space:]]*1[[:space:]]*$' <<<"$PLAYER_COUNT_BEFORE"
grep -Eq '^[[:space:]]*1[[:space:]]*$' <<<"$EGG_COUNT_BEFORE"

SPACETIME_RESET_SERVER="$SERVER" \
SPACETIME_RESET_DATABASE="$DATABASE" \
SPACETIME_RESET_MODULE_PATH="$MODULE_COPY" \
SPACETIME_ALLOW_DESTRUCTIVE_RESET=true \
SPACETIME_RESET_CONFIRM_DATABASE="$DATABASE" \
  bash tools/spacetime/reset-staging-data.sh

PLAYER_COUNT_AFTER="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT COUNT(*) AS player_count FROM player')"
EGG_COUNT_AFTER="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT COUNT(*) AS egg_count FROM owned_egg')"
CALENDAR_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT COUNT(*) AS calendar_count FROM world_calendar_state')"
WEATHER_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT COUNT(*) AS weather_count FROM expedition_region_weather_state')"

grep -Eq '^[[:space:]]*0[[:space:]]*$' <<<"$PLAYER_COUNT_AFTER"
grep -Eq '^[[:space:]]*0[[:space:]]*$' <<<"$EGG_COUNT_AFTER"
grep -Eq '^[[:space:]]*1[[:space:]]*$' <<<"$CALENDAR_COUNT"
grep -Eq '^[[:space:]]*3[[:space:]]*$' <<<"$WEATHER_COUNT"

printf '%s\n' 'Destructive reset smoke removed seeded player data and retained only canonical global state.'
