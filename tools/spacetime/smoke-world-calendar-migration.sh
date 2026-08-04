#!/usr/bin/env bash
set -euo pipefail

export PATH="$HOME/.local/bin:$PATH"
PORT="${SPACETIME_WORLD_CALENDAR_MIGRATION_PORT:-3137}"
SERVER="http://127.0.0.1:${PORT}"
DATABASE="digital-realms-world-calendar-migration-$(date +%s)-$$"
TEMP_DIR="$(mktemp -d)"
BASELINE_MODULE="$TEMP_DIR/game-module"
SERVER_LOG="$TEMP_DIR/spacetimedb.log"
SERVER_PID=""

cleanup() {
  local status=$?
  if [[ "$status" -ne 0 ]]; then
    printf '%s\n' '--- SpaceTimeDB world-calendar migration log ---' >&2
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

if ss -ltn 2>/dev/null | grep -q ":${PORT}"; then
  printf 'Required world-calendar migration port is occupied: %s\n' "$PORT" >&2
  exit 1
fi

mkdir -p "$BASELINE_MODULE/src" "$BASELINE_MODULE/node_modules/.bin"
cp modules/game/tsconfig.json "$BASELINE_MODULE/tsconfig.json"
cat >"$BASELINE_MODULE/package.json" <<'JSON'
{
  "name": "digital-realms-schema-53-calendar-baseline",
  "version": "0.0.0",
  "private": true,
  "type": "module",
  "dependencies": { "spacetimedb": "2.6.1" },
  "devDependencies": { "typescript": "5.9.3" }
}
JSON
ln -s "$(realpath modules/game/node_modules/spacetimedb)" "$BASELINE_MODULE/node_modules/spacetimedb"
ln -s "$(realpath modules/game/node_modules/typescript)" "$BASELINE_MODULE/node_modules/typescript"
ln -s "$(realpath node_modules/.bin/tsc)" "$BASELINE_MODULE/node_modules/.bin/tsc"

cat >"$BASELINE_MODULE/src/index.ts" <<'TS'
import { schema, table, t } from 'spacetimedb/server';

const player = table({}, {
  id: t.uuid().primaryKey(), identity: t.identity().unique(), username: t.string().unique(),
  displayName: t.string(), timezone: t.string(), locale: t.string(), status: t.string(),
  tutorialStep: t.u16(), createdAt: t.timestamp(), updatedAt: t.timestamp(), lastSeenAt: t.timestamp(),
});
const playerExpeditionSupply = table({}, {
  playerId: t.uuid().primaryKey(), revision: t.u32(), fieldRations: t.u16(), medicalKits: t.u16(),
  starterGrantAt: t.timestamp(), updatedAt: t.timestamp(),
});
const expeditionRegionWeatherState = table({}, {
  regionKey: t.string().primaryKey(), weatherKey: t.string(), weatherDisplayName: t.string(),
  weatherSummary: t.string(), severity: t.string(), windowSequence: t.u32(),
  windowStartedAt: t.timestamp(), windowEndsAt: t.timestamp(), revision: t.u32(),
  updatedAt: t.timestamp(), contentRelease: t.string(), rulesetVersion: t.string(),
});
const spacetimedb = schema({
  moduleInfo: table({ public: true }, {
    id: t.u8().primaryKey(), moduleName: t.string(), moduleVersion: t.string(),
    schemaVersion: t.u32(), pingCount: t.u32(), lastPingRequestId: t.string(),
  }),
  player,
  playerExpeditionSupply,
  expeditionRegionWeatherState,
});
export default spacetimedb;
export const init = spacetimedb.init((ctx) => {
  ctx.db.moduleInfo.insert({ id: 1, moduleName: 'digital-realms-game', moduleVersion: '0.75.0-seeded-climate-fields', schemaVersion: 53, pingCount: 0, lastPingRequestId: '' });
});
export const registerCalendarMigrationFixture = spacetimedb.reducer({ username: t.string() }, (ctx, { username }) => {
  const currentPlayer = ctx.db.player.insert({
    id: ctx.newUuidV7(), identity: ctx.sender, username, displayName: 'Calendar Migration Keeper',
    timezone: 'Europe/Warsaw', locale: 'pl-PL', status: 'active', tutorialStep: 5,
    createdAt: ctx.timestamp, updatedAt: ctx.timestamp, lastSeenAt: ctx.timestamp,
  });
  ctx.db.playerExpeditionSupply.insert({ playerId: currentPlayer.id, revision: 4, fieldRations: 9, medicalKits: 6, starterGrantAt: ctx.timestamp, updatedAt: ctx.timestamp });
  for (const regionKey of ['region.mosslight_shallows', 'region.rootglass_ravine', 'region.windscar_canopy']) {
    ctx.db.expeditionRegionWeatherState.insert({
      regionKey, weatherKey: 'weather.clear_skies', weatherDisplayName: 'Clear Skies',
      weatherSummary: 'Migration fixture weather.', severity: 'calm', windowSequence: 1,
      windowStartedAt: ctx.timestamp, windowEndsAt: ctx.timestamp, revision: 2, updatedAt: ctx.timestamp,
      contentRelease: 'expeditions-weather-2', rulesetVersion: 'expeditions-weather-2',
    });
  }
});
TS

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
USERNAME="calendar_migration_$(date +%s)_$(( $$ % 100 ))"
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  register_calendar_migration_fixture "$USERNAME"

spacetime publish --no-config --server "$SERVER" --module-path modules/game \
  --delete-data=never --yes "$DATABASE"
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  development_ping "calendar-migration-$USERNAME"

snapshot() {
  spacetime sql --no-config --server "$SERVER" "$DATABASE" \
    "SELECT username, display_name, timezone, locale, tutorial_step FROM player WHERE username = '$USERNAME'" | tail -n 1
  spacetime sql --no-config --server "$SERVER" "$DATABASE" \
    'SELECT revision, field_rations, medical_kits FROM player_expedition_supply' | tail -n 1
  spacetime sql --no-config --server "$SERVER" "$DATABASE" \
    'SELECT COUNT(*) AS weather_count FROM expedition_region_weather_state' | tail -n 1
  spacetime sql --no-config --server "$SERVER" "$DATABASE" \
    'SELECT COUNT(*) AS weather_schedule_count FROM expedition_weather_schedule' | tail -n 1
  spacetime sql --no-config --server "$SERVER" "$DATABASE" \
    'SELECT COUNT(*) AS calendar_count FROM world_calendar_state' | tail -n 1
  spacetime sql --no-config --server "$SERVER" "$DATABASE" \
    'SELECT COUNT(*) AS calendar_schedule_count FROM world_calendar_schedule' | tail -n 1
  spacetime sql --no-config --server "$SERVER" "$DATABASE" \
    'SELECT module_version, schema_version FROM module_info' | tail -n 1
}

FIRST_SNAPSHOT="$(snapshot)"
printf '%s\n' "$FIRST_SNAPSHOT"
grep -q "$USERNAME" <<<"$(sed -n '1p' <<<"$FIRST_SNAPSHOT")"
grep -Eq '^[[:space:]]*4[[:space:]]*\|[[:space:]]*9[[:space:]]*\|[[:space:]]*6[[:space:]]*$' <<<"$(sed -n '2p' <<<"$FIRST_SNAPSHOT")"
grep -Eq '^[[:space:]]*3[[:space:]]*$' <<<"$(sed -n '3p' <<<"$FIRST_SNAPSHOT")"
grep -Eq '^[[:space:]]*3[[:space:]]*$' <<<"$(sed -n '4p' <<<"$FIRST_SNAPSHOT")"
grep -Eq '^[[:space:]]*1[[:space:]]*$' <<<"$(sed -n '5p' <<<"$FIRST_SNAPSHOT")"
grep -Eq '^[[:space:]]*1[[:space:]]*$' <<<"$(sed -n '6p' <<<"$FIRST_SNAPSHOT")"
grep -q '"0.76.1-world-calendar-seasons"' <<<"$(sed -n '7p' <<<"$FIRST_SNAPSHOT")"
grep -Eq '[|[:space:]]54[[:space:]]*$' <<<"$(sed -n '7p' <<<"$FIRST_SNAPSHOT")"

spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  development_ping "calendar-migration-repeat-$USERNAME"
SECOND_SNAPSHOT="$(snapshot)"
if [[ "$SECOND_SNAPSHOT" != "$FIRST_SNAPSHOT" ]]; then
  printf '%s\n' 'Schema-54 calendar reconciliation was not idempotent.' >&2
  printf '%s\n' '--- first snapshot ---' "$FIRST_SNAPSHOT" >&2
  printf '%s\n' '--- second snapshot ---' "$SECOND_SNAPSHOT" >&2
  exit 1
fi

printf '%s\n' 'Schema 53 to 54 preserved player supplies and regional weather while creating exactly one world date and midnight schedule.'
