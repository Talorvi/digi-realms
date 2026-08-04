#!/usr/bin/env bash
set -euo pipefail

export PATH="$HOME/.local/bin:$PATH"
DB_PORT="${SPACETIME_EXPEDITION_PREPARATION_DB_PORT:-3133}"
WEB_PORT="${SPACETIME_EXPEDITION_PREPARATION_WEB_PORT:-4178}"
DB_SERVER="http://127.0.0.1:${DB_PORT}"
WEB_SERVER="http://127.0.0.1:${WEB_PORT}"
DATABASE="digital-realms-expedition-preparation-$(date +%s)-$$"
TEMP_DIR="$(mktemp -d)"
SMOKE_MODULE="$TEMP_DIR/game-module"
DB_LOG="$TEMP_DIR/spacetimedb.log"
WEB_LOG="$TEMP_DIR/vite.log"
DB_PID=""
WEB_PID=""

cleanup() {
  local status=$?
  if [[ "$status" -ne 0 ]]; then
    printf '%s\n' '--- SpaceTimeDB expedition-preparation smoke log ---' >&2
    cat "$DB_LOG" >&2 2>/dev/null || true
    printf '%s\n' '--- Vite expedition-preparation smoke log ---' >&2
    cat "$WEB_LOG" >&2 2>/dev/null || true
  fi
  for pid in "$WEB_PID" "$DB_PID"; do
    if [[ -n "$pid" ]] && kill -0 "$pid" 2>/dev/null; then
      kill "$pid" 2>/dev/null || true
    fi
  done
  for pid in "$WEB_PID" "$DB_PID"; do
    if [[ -n "$pid" ]]; then
      wait "$pid" 2>/dev/null || true
    fi
  done
  rm -rf "$TEMP_DIR"
  return "$status"
}
trap cleanup EXIT INT TERM

for port in "$DB_PORT" "$WEB_PORT"; do
  if ss -ltn 2>/dev/null | grep -q ":${port}"; then
    printf 'Required expedition-preparation smoke port is occupied: %s\n' "$port" >&2
    exit 1
  fi
done

bash tools/spacetime/create-fast-test-module.sh "$SMOKE_MODULE"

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

pushd apps/web >/dev/null
VITE_DIGITAL_REALMS_ENV=local \
VITE_LOG_LEVEL=debug \
VITE_SPACETIME_SERVER_URL="$DB_SERVER" \
VITE_SPACETIME_DATABASE="$DATABASE" \
VITE_CONTENT_RELEASE=web-smoke \
VITE_RULESET_VERSION=pulseglass-foundation-1 \
VITE_OIDC_ISSUER='' \
VITE_OIDC_CLIENT_ID='' \
  node_modules/.bin/vite \
    --mode local-development \
    --host 127.0.0.1 \
    --port "$WEB_PORT" >"$WEB_LOG" 2>&1 &
WEB_PID=$!
popd >/dev/null

for _ in {1..120}; do
  if curl --silent --fail --connect-timeout 1 --max-time 2 "$WEB_SERVER/expeditions" >/dev/null 2>&1; then
    break
  fi
  if ! kill -0 "$WEB_PID" 2>/dev/null; then
    cat "$WEB_LOG" >&2
    exit 1
  fi
  sleep 0.25
done

PLAYWRIGHT_BASE_URL="$WEB_SERVER" \
  bash tools/playwright/run-e2e.sh \
  --config=playwright.cross-stack.config.ts \
  apps/web/e2e-cross-stack/expedition-live-timeline.spec.ts

PLAYWRIGHT_BASE_URL="$WEB_SERVER" \
  bash tools/playwright/run-e2e.sh \
  --config=playwright.cross-stack.mobile.config.ts \
  apps/web/e2e-cross-stack/expedition-live-timeline.spec.ts

SUPPLY_RESULT="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
  'SELECT field_rations, medical_kits FROM player_expedition_supply')"
EQUIPMENT_RESULT="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
  'SELECT equipment_key, durability, max_durability FROM player_expedition_equipment')"
RUN_RESULT="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
  'SELECT status, field_rations_packed, medical_kit_packed, equipment_key FROM expedition_run')"
CONSEQUENCE_RESULT="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
  'SELECT adverse_outcome, consequence_key, consequence_display_name FROM expedition_timeline_event')"
PERMANENT_RESULT="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
  'SELECT COUNT(*) AS permanent_count FROM partner_permanent_wound')"
PET_RESULT="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
  'SELECT species_key FROM pet')"
FREEZE_RESULT="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
  'SELECT frozen_at, accumulated_frozen_milliseconds FROM partner_time_freeze')"
WEATHER_STATE_RESULT="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
  'SELECT region_key, weather_key, severity, window_sequence, window_started_at, window_ends_at FROM expedition_region_weather_state')"
WEATHER_SCHEDULE_RESULT="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
  'SELECT region_key, expected_window_sequence, scheduled_for FROM expedition_weather_schedule')"
RUN_WEATHER_RESULT="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
  'SELECT region_key, weather_key, severity, window_started_at, window_ends_at FROM expedition_run_weather')"
EVENT_WEATHER_RESULT="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
  'SELECT expedition_event_weather.weather_key, expedition_event_weather.severity FROM expedition_event_weather JOIN expedition_timeline_event ON expedition_event_weather.event_id = expedition_timeline_event.id')"
MODULE_RESULT="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
  'SELECT module_version, schema_version FROM module_info')"

printf '%s\n%s\n%s\n%s\n%s\n%s\n%s\n%s\n%s\n%s\n%s\n%s\n' \
  "$SUPPLY_RESULT" \
  "$EQUIPMENT_RESULT" \
  "$RUN_RESULT" \
  "$CONSEQUENCE_RESULT" \
  "$PERMANENT_RESULT" \
  "$PET_RESULT" \
  "$FREEZE_RESULT" \
  "$WEATHER_STATE_RESULT" \
  "$WEATHER_SCHEDULE_RESULT" \
  "$RUN_WEATHER_RESULT" \
  "$EVENT_WEATHER_RESULT" \
  "$MODULE_RESULT"

if [[ "$(grep -Ec '^[[:space:]]*0[[:space:]]*\|[[:space:]]*1[[:space:]]*$' <<<"$SUPPLY_RESULT")" -ne 2 ]]; then
  printf '%s\n' 'Expected both expedition fixtures to spend one ration and retain one medical kit.' >&2
  exit 1
fi
if [[ "$(grep -c '"equipment.sample_case"' <<<"$EQUIPMENT_RESULT")" -ne 2 ]] || \
  [[ "$(grep -Ec '[|[:space:]]5[[:space:]]*\|[[:space:]]*6[[:space:]]*$' <<<"$EQUIPMENT_RESULT")" -ne 2 ]]; then
  printf '%s\n' 'Expected both sample cases to retain five of six durability.' >&2
  exit 1
fi
if [[ "$(grep -c '"completed"' <<<"$RUN_RESULT")" -ne 2 ]] || \
  [[ "$(grep -c 'true' <<<"$RUN_RESULT")" -lt 2 ]] || \
  [[ "$(grep -c '"equipment.sample_case"' <<<"$RUN_RESULT")" -ne 2 ]]; then
  printf '%s\n' 'Expected two completed prepared expedition snapshots.' >&2
  exit 1
fi
if [[ "$(grep -c '"health_condition.signal_strain"' <<<"$CONSEQUENCE_RESULT")" -lt 2 ]]; then
  printf '%s\n' 'Expected a revealed Signal Strain consequence for both viewport fixtures.' >&2
  exit 1
fi
grep -Eq '^[[:space:]]*0[[:space:]]*$' <<<"$(tail -n 1 <<<"$PERMANENT_RESULT")"
if [[ "$(grep -c '"species.blinkseed"' <<<"$PET_RESULT")" -lt 1 ]] || \
  [[ "$(grep -Ec '"species\.(blinkseed|pollen)"' <<<"$PET_RESULT")" -ne 2 ]]; then
  printf '%s\n' 'Expected expedition time freeze to prevent in-route evolution while allowing normal post-return growth.' >&2
  exit 1
fi
if [[ "$(grep -c '(none = ())' <<<"$FREEZE_RESULT")" -ne 2 ]] || \
  [[ "$(grep -Ec '[|[:space:]][1-9][0-9]{4,}[[:space:]]*$' <<<"$FREEZE_RESULT")" -ne 2 ]]; then
  printf '%s\n' 'Expected both expedition freezes to end with accumulated frozen time.' >&2
  exit 1
fi
if [[ "$(grep -c '"region\.' <<<"$WEATHER_STATE_RESULT")" -ne 3 ]] || \
  [[ "$(grep -c '"weather\.' <<<"$WEATHER_STATE_RESULT")" -ne 3 ]]; then
  printf '%s\n' 'Expected one persistent weather front for each expedition region.' >&2
  exit 1
fi
if [[ "$(grep -c '"region\.' <<<"$WEATHER_SCHEDULE_RESULT")" -ne 3 ]]; then
  printf '%s\n' 'Expected one scheduled weather transition for each region.' >&2
  exit 1
fi
if [[ "$(grep -c '"weather\.' <<<"$RUN_WEATHER_RESULT")" -ne 2 ]]; then
  printf '%s\n' 'Expected both expedition runs to retain immutable departure weather.' >&2
  exit 1
fi
if [[ "$(grep -c '"weather\.' <<<"$EVENT_WEATHER_RESULT")" -ne 10 ]]; then
  printf '%s\n' 'Expected each of the ten generated route events to retain weather history.' >&2
  exit 1
fi
grep -q '"0.74.0-regional-weather-fronts"' <<<"$MODULE_RESULT"
grep -Eq '[|[:space:]]53[[:space:]]*$' <<<"$MODULE_RESULT"

printf '%s\n' 'Expedition preparation, regional forecasts, immutable event weather, private revelation, and recoverable consequences passed on desktop and mobile.'
