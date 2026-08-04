#!/usr/bin/env bash
set -euo pipefail

export PATH="$HOME/.local/bin:$PATH"
PORT="${SPACETIME_EXPEDITION_WEATHER_MIGRATION_PORT:-3135}"
SERVER="http://127.0.0.1:${PORT}"
DATABASE="digital-realms-expedition-weather-migration-$(date +%s)-$$"
TEMP_DIR="$(mktemp -d)"
BASELINE_MODULE="$TEMP_DIR/game-module"
SERVER_LOG="$TEMP_DIR/spacetimedb.log"
SERVER_PID=""

cleanup() {
  local status=$?
  if [[ "$status" -ne 0 ]]; then
    printf '%s\n' '--- SpaceTimeDB expedition-weather migration log ---' >&2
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
  printf 'Required expedition-weather migration port is occupied: %s\n' "$PORT" >&2
  exit 1
fi

mkdir -p "$BASELINE_MODULE/src" "$BASELINE_MODULE/node_modules"
cp modules/game/tsconfig.json "$BASELINE_MODULE/tsconfig.json"
cat >"$BASELINE_MODULE/package.json" <<'JSON'
{
  "name": "digital-realms-schema-52-weather-baseline",
  "version": "0.0.0",
  "private": true,
  "type": "module",
  "dependencies": {
    "spacetimedb": "2.6.1"
  },
  "devDependencies": {
    "typescript": "5.9.3"
  }
}
JSON
ln -s "$(realpath modules/game/node_modules/spacetimedb)" \
  "$BASELINE_MODULE/node_modules/spacetimedb"
ln -s "$(realpath modules/game/node_modules/typescript)" \
  "$BASELINE_MODULE/node_modules/typescript"
mkdir -p "$BASELINE_MODULE/node_modules/.bin"
ln -s "$(realpath node_modules/.bin/tsc)" "$BASELINE_MODULE/node_modules/.bin/tsc"

cat >"$BASELINE_MODULE/src/index.ts" <<'TS'
import { schema, table, t } from 'spacetimedb/server';

const player = table(
  {},
  {
    id: t.uuid().primaryKey(),
    identity: t.identity().unique(),
    username: t.string().unique(),
    displayName: t.string(),
    timezone: t.string(),
    locale: t.string(),
    status: t.string(),
    tutorialStep: t.u16(),
    createdAt: t.timestamp(),
    updatedAt: t.timestamp(),
    lastSeenAt: t.timestamp(),
  },
);

const playerExpeditionSupply = table(
  {},
  {
    playerId: t.uuid().primaryKey(),
    revision: t.u32(),
    fieldRations: t.u16(),
    medicalKits: t.u16(),
    starterGrantAt: t.timestamp(),
    updatedAt: t.timestamp(),
  },
);

const spacetimedb = schema({
  moduleInfo: table(
    { public: true },
    {
      id: t.u8().primaryKey(),
      moduleName: t.string(),
      moduleVersion: t.string(),
      schemaVersion: t.u32(),
      pingCount: t.u32(),
      lastPingRequestId: t.string(),
    },
  ),
  player,
  playerExpeditionSupply,
});

export default spacetimedb;

export const init = spacetimedb.init((ctx) => {
  ctx.db.moduleInfo.insert({
    id: 1,
    moduleName: 'digital-realms-game',
    moduleVersion: '0.73.0-expedition-preparation-risk',
    schemaVersion: 52,
    pingCount: 0,
    lastPingRequestId: '',
  });
});

export const registerWeatherMigrationFixture = spacetimedb.reducer(
  { username: t.string() },
  (ctx, { username }) => {
    const currentPlayer = ctx.db.player.insert({
      id: ctx.newUuidV7(),
      identity: ctx.sender,
      username,
      displayName: 'Weather Migration Keeper',
      timezone: 'Europe/Warsaw',
      locale: 'pl-PL',
      status: 'active',
      tutorialStep: 5,
      createdAt: ctx.timestamp,
      updatedAt: ctx.timestamp,
      lastSeenAt: ctx.timestamp,
    });
    ctx.db.playerExpeditionSupply.insert({
      playerId: currentPlayer.id,
      revision: 3,
      fieldRations: 7,
      medicalKits: 4,
      starterGrantAt: ctx.timestamp,
      updatedAt: ctx.timestamp,
    });
  },
);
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

USERNAME="weather_migration_$(date +%s)_$(( $$ % 100 ))"
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  register_weather_migration_fixture "$USERNAME"

BASELINE_PLAYER="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT username, display_name, timezone, locale, tutorial_step FROM player WHERE username = '$USERNAME'")"
BASELINE_SUPPLY="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT revision, field_rations, medical_kits FROM player_expedition_supply')"
printf '%s\n%s\n' "$BASELINE_PLAYER" "$BASELINE_SUPPLY"
grep -q "$USERNAME" <<<"$BASELINE_PLAYER"
grep -Eq '^[[:space:]]*3[[:space:]]*\|[[:space:]]*7[[:space:]]*\|[[:space:]]*4[[:space:]]*$' \
  <<<"$(tail -n 1 <<<"$BASELINE_SUPPLY")"

spacetime publish --no-config --server "$SERVER" --module-path modules/game \
  --delete-data=never --yes "$DATABASE"
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  development_ping "weather-migration-$USERNAME"

snapshot() {
  spacetime sql --no-config --server "$SERVER" "$DATABASE" \
    "SELECT username, display_name, timezone, locale, tutorial_step FROM player WHERE username = '$USERNAME'" | tail -n 1
  spacetime sql --no-config --server "$SERVER" "$DATABASE" \
    'SELECT revision, field_rations, medical_kits FROM player_expedition_supply' | tail -n 1
  spacetime sql --no-config --server "$SERVER" "$DATABASE" \
    'SELECT COUNT(*) AS weather_count FROM expedition_region_weather_state' | tail -n 1
  spacetime sql --no-config --server "$SERVER" "$DATABASE" \
    'SELECT COUNT(*) AS schedule_count FROM expedition_weather_schedule' | tail -n 1
  spacetime sql --no-config --server "$SERVER" "$DATABASE" \
    'SELECT COUNT(*) AS run_weather_count FROM expedition_run_weather' | tail -n 1
  spacetime sql --no-config --server "$SERVER" "$DATABASE" \
    'SELECT module_version, schema_version FROM module_info' | tail -n 1
}

FIRST_SNAPSHOT="$(snapshot)"
printf '%s\n' "$FIRST_SNAPSHOT"
grep -q "$USERNAME" <<<"$(sed -n '1p' <<<"$FIRST_SNAPSHOT")"
grep -Eq '^[[:space:]]*3[[:space:]]*\|[[:space:]]*7[[:space:]]*\|[[:space:]]*4[[:space:]]*$' \
  <<<"$(sed -n '2p' <<<"$FIRST_SNAPSHOT")"
grep -Eq '^[[:space:]]*3[[:space:]]*$' <<<"$(sed -n '3p' <<<"$FIRST_SNAPSHOT")"
grep -Eq '^[[:space:]]*3[[:space:]]*$' <<<"$(sed -n '4p' <<<"$FIRST_SNAPSHOT")"
grep -Eq '^[[:space:]]*0[[:space:]]*$' <<<"$(sed -n '5p' <<<"$FIRST_SNAPSHOT")"
grep -q '"0.74.0-regional-weather-fronts"' <<<"$(sed -n '6p' <<<"$FIRST_SNAPSHOT")"
grep -Eq '[|[:space:]]53[[:space:]]*$' <<<"$(sed -n '6p' <<<"$FIRST_SNAPSHOT")"

spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  development_ping "weather-migration-repeat-$USERNAME"
SECOND_SNAPSHOT="$(snapshot)"
if [[ "$SECOND_SNAPSHOT" != "$FIRST_SNAPSHOT" ]]; then
  printf '%s\n' 'Schema-53 weather reconciliation was not idempotent.' >&2
  printf '%s\n' '--- first snapshot ---' "$FIRST_SNAPSHOT" >&2
  printf '%s\n' '--- second snapshot ---' "$SECOND_SNAPSHOT" >&2
  exit 1
fi

printf '%s\n' 'Schema 52 to 53 preserved the player and expedition supplies and created exactly one weather front and schedule per region.'
