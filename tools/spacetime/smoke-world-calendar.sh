#!/usr/bin/env bash
set -euo pipefail

export PATH="$HOME/.local/bin:$PATH"
DB_PORT="${SPACETIME_WORLD_CALENDAR_DB_PORT:-3136}"
WEB_PORT="${SPACETIME_WORLD_CALENDAR_WEB_PORT:-4179}"
DB_SERVER="http://127.0.0.1:${DB_PORT}"
WEB_SERVER="http://127.0.0.1:${WEB_PORT}"
DATABASE="digital-realms-world-calendar-$(date +%s)-$$"
TEMP_DIR="$(mktemp -d)"
DB_LOG="$TEMP_DIR/spacetimedb.log"
WEB_LOG="$TEMP_DIR/vite.log"
DB_PID=""
WEB_PID=""

cleanup() {
  local status=$?
  if [[ "$status" -ne 0 ]]; then
    printf '%s\n' '--- SpaceTimeDB world-calendar smoke log ---' >&2
    cat "$DB_LOG" >&2 2>/dev/null || true
    printf '%s\n' '--- Vite world-calendar smoke log ---' >&2
    cat "$WEB_LOG" >&2 2>/dev/null || true
  fi
  for pid in "$WEB_PID" "$DB_PID"; do
    if [[ -n "$pid" ]] && kill -0 "$pid" 2>/dev/null; then
      kill "$pid" 2>/dev/null || true
    fi
  done
  for pid in "$WEB_PID" "$DB_PID"; do
    if [[ -n "$pid" ]]; then wait "$pid" 2>/dev/null || true; fi
  done
  rm -rf "$TEMP_DIR"
  return "$status"
}
trap cleanup EXIT INT TERM

for port in "$DB_PORT" "$WEB_PORT"; do
  if ss -ltn 2>/dev/null | grep -q ":${port}"; then
    printf 'Required world-calendar smoke port is occupied: %s\n' "$port" >&2
    exit 1
  fi
done

spacetime start --data-dir "$TEMP_DIR/database" --non-interactive \
  --listen-addr "127.0.0.1:${DB_PORT}" >"$DB_LOG" 2>&1 &
DB_PID=$!
for _ in {1..120}; do
  curl --silent --fail --connect-timeout 1 --max-time 2 "$DB_SERVER/v1/ping" >/dev/null 2>&1 && break
  kill -0 "$DB_PID" 2>/dev/null || { cat "$DB_LOG" >&2; exit 1; }
  sleep 0.25
done

spacetime publish --no-config --server "$DB_SERVER" --module-path modules/game \
  --delete-data=on-conflict --yes "$DATABASE"
spacetime call --no-config --server "$DB_SERVER" --yes "$DATABASE" \
  development_ping "world-calendar-smoke-$(date +%s)"

pushd apps/web >/dev/null
VITE_DIGITAL_REALMS_ENV=local \
VITE_LOG_LEVEL=debug \
VITE_SPACETIME_SERVER_URL="$DB_SERVER" \
VITE_SPACETIME_DATABASE="$DATABASE" \
VITE_CONTENT_RELEASE=web-smoke \
VITE_RULESET_VERSION=pulseglass-foundation-1 \
VITE_OIDC_ISSUER='' \
VITE_OIDC_CLIENT_ID='' \
  node_modules/.bin/vite --mode local-development --host 127.0.0.1 --port "$WEB_PORT" \
  >"$WEB_LOG" 2>&1 &
WEB_PID=$!
popd >/dev/null

for _ in {1..120}; do
  curl --silent --fail --connect-timeout 1 --max-time 2 "$WEB_SERVER/calendar" >/dev/null 2>&1 && break
  kill -0 "$WEB_PID" 2>/dev/null || { cat "$WEB_LOG" >&2; exit 1; }
  sleep 0.25
done

PLAYWRIGHT_BASE_URL="$WEB_SERVER" bash tools/playwright/run-e2e.sh \
  --config=playwright.cross-stack.config.ts \
  apps/web/e2e-cross-stack/world-calendar.spec.ts

PLAYWRIGHT_BASE_URL="$WEB_SERVER" bash tools/playwright/run-e2e.sh \
  --config=playwright.cross-stack.mobile.config.ts \
  apps/web/e2e-cross-stack/world-calendar.spec.ts

CALENDAR_RESULT="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
  'SELECT date_key, display_name, month_display_name, day_of_month, weekday_display_name, season_key, season_display_name, special_day_key, day_started_at, day_ends_at, revision FROM world_calendar_state')"
CALENDAR_COUNT="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
  'SELECT COUNT(*) AS calendar_count FROM world_calendar_state')"
SCHEDULE_RESULT="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
  'SELECT expected_date_key, scheduled_for FROM world_calendar_schedule')"
SCHEDULE_COUNT="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
  'SELECT COUNT(*) AS schedule_count FROM world_calendar_schedule')"
WEATHER_COUNT="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
  'SELECT COUNT(*) AS weather_count FROM expedition_region_weather_state')"
MODULE_RESULT="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
  'SELECT module_version, schema_version FROM module_info')"

printf '%s\n%s\n%s\n%s\n%s\n%s\n' \
  "$CALENDAR_RESULT" "$CALENDAR_COUNT" "$SCHEDULE_RESULT" "$SCHEDULE_COUNT" \
  "$WEATHER_COUNT" "$MODULE_RESULT"

grep -q '"world-date:' <<<"$CALENDAR_RESULT"
grep -q '"season\.' <<<"$CALENDAR_RESULT"
grep -Eq '^[[:space:]]*1[[:space:]]*$' <<<"$(tail -n 1 <<<"$CALENDAR_COUNT")"
grep -q '"world-date:' <<<"$SCHEDULE_RESULT"
grep -Eq '^[[:space:]]*1[[:space:]]*$' <<<"$(tail -n 1 <<<"$SCHEDULE_COUNT")"
grep -Eq '^[[:space:]]*3[[:space:]]*$' <<<"$(tail -n 1 <<<"$WEATHER_COUNT")"
grep -q '"0.76.0-world-calendar-seasons"' <<<"$MODULE_RESULT"
grep -Eq '[|[:space:]]54[[:space:]]*$' <<<"$MODULE_RESULT"

printf '%s\n' 'World calendar, thirteen-month UI, five seasons, regional expressions, and schema-54 scheduling passed on desktop and mobile.'
