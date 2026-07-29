#!/usr/bin/env bash
set -euo pipefail

export PATH="$HOME/.local/bin:$PATH"
PORT="${SPACETIME_ORGANIC_TERRARIUM_MIGRATION_PORT:-3138}"
SERVER="http://127.0.0.1:${PORT}"
DATABASE="digital-realms-organic-terrarium-migration-$(date +%s)-$$"
BASELINE_COMMIT="${SPACETIME_ORGANIC_TERRARIUM_BASELINE_COMMIT:-e5c1565}"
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
  if [[ -n "$SERVER_PID" ]] && kill -0 "$SERVER_PID" 2>/dev/null; then
    kill "$SERVER_PID" 2>/dev/null || true
    wait "$SERVER_PID" 2>/dev/null || true
  fi
  rm -rf "$TEMP_DIR"
}
trap cleanup EXIT INT TERM

git cat-file -e "${BASELINE_COMMIT}^{commit}" 2>/dev/null || {
  printf 'Organic terrarium migration baseline commit is unavailable: %s\n' "$BASELINE_COMMIT" >&2
  exit 1
}
if ss -ltn 2>/dev/null | grep -q ":${PORT}"; then
  printf 'Required organic terrarium migration port is already occupied: %s\n' "$PORT" >&2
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
    raise SystemExit(f"Unable to create schema-37 incubation override for: {needle}")
source = source.replace(needle, "0, // organic terrarium migration incubation override")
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

if ! curl --silent --fail --connect-timeout 1 --max-time 2 "$SERVER/v1/ping" >/dev/null; then
  cat "$SERVER_LOG" >&2
  printf '%s\n' 'SpaceTimeDB did not become ready for the organic terrarium migration smoke.' >&2
  exit 1
fi

spacetime publish --no-config --server "$SERVER" --module-path "$BASELINE_MODULE" \
  --delete-data=never --yes "$DATABASE"

USERNAME="otm_$(date +%s)_$(( $$ % 100 ))"
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  register_player "$USERNAME" 'Organic Terrarium Migration' UTC en
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  choose_starter_egg starter.pulseglass.first_signal

EGG_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT owned_egg.id FROM owned_egg JOIN player ON owned_egg.player_id = player.id WHERE player.username = '$USERNAME'")"
EGG_ID="$(grep -oE '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}' <<<"$EGG_RESULT" | head -n 1)"
[[ -n "$EGG_ID" ]] || { printf '%s\n' 'Unable to resolve migration Egg.' >&2; exit 1; }
EGG_ARG="$(uuid_call_arg "$EGG_ID")"
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" acknowledge_egg "$EGG_ARG"
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" hatch_egg "$EGG_ARG"

PET_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT pet.id FROM pet JOIN player ON pet.player_id = player.id WHERE player.username = '$USERNAME'")"
PET_ID="$(grep -oE '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}' <<<"$PET_RESULT" | head -n 1)"
[[ -n "$PET_ID" ]] || { printf '%s\n' 'Unable to resolve migration partner.' >&2; exit 1; }
PET_ARG="$(uuid_call_arg "$PET_ID")"

spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  place_terrarium_decoration "$(cat /proc/sys/kernel/random/uuid)" "$PET_ARG" \
  humidity terrarium.pressure_bubbler

BASELINE_STATE="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT state_revision, humidity_decoration_key, terrain_decoration_key FROM partner_terrarium_state WHERE pet_id = '$PET_ID'")"
printf '%s\n' "$BASELINE_STATE"
grep -q '"terrarium.pressure_bubbler"' <<<"$BASELINE_STATE"
grep -Eq '[|[:space:]]1[[:space:]]*\|' <<<"$BASELINE_STATE"

spacetime publish --no-config --server "$SERVER" --module-path modules/game \
  --delete-data=never --yes "$DATABASE"
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  development_ping "organic-terrarium-migration-$USERNAME"

PRESERVED_STATE="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT state_revision, humidity_decoration_key, terrain_decoration_key FROM partner_terrarium_state WHERE pet_id = '$PET_ID'")"
PROJECTED_STATE="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT humidity_control_key, water_control_key FROM my_partner_terrariums')"
MODULE_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT module_version, schema_version FROM module_info')"
printf '%s\n%s\n%s\n' "$PRESERVED_STATE" "$PROJECTED_STATE" "$MODULE_RESULT"

[[ "$PRESERVED_STATE" == "$BASELINE_STATE" ]]
grep -q '"terrarium.pressure_bubbler"' <<<"$PROJECTED_STATE"
grep -q '"0.38.0-organic-terrarium-controls"' <<<"$MODULE_RESULT"
grep -Eq '[|[:space:]]38[[:space:]]*$' <<<"$MODULE_RESULT"

spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  place_terrarium_decoration "$(cat /proc/sys/kernel/random/uuid)" "$PET_ARG" \
  water terrarium.deep_water_column

CANONICAL_STATE="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT state_revision, humidity_decoration_key, terrain_decoration_key FROM partner_terrarium_state WHERE pet_id = '$PET_ID'")"
printf '%s\n' "$CANONICAL_STATE"
grep -q '"terrarium.deep_water_column"' <<<"$CANONICAL_STATE"
if grep -q '"terrarium.pressure_bubbler"' <<<"$CANONICAL_STATE"; then
  printf '%s\n' 'Legacy humidity storage was not canonicalized after the first schema-38 write.' >&2
  exit 1
fi

spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  place_terrarium_decoration "$(cat /proc/sys/kernel/random/uuid)" "$PET_ARG" \
  terrain terrarium.tri_core_calibration_platform
LEGACY_WRAPPER_STATE="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT terrain_decoration_key FROM partner_terrarium_state WHERE pet_id = '$PET_ID'")"
printf '%s\n' "$LEGACY_WRAPPER_STATE"
grep -q '"terrarium.pressure_bubbler"' <<<"$LEGACY_WRAPPER_STATE"

printf '%s\n' \
  'Schema 37 to 38 preserved the old pressure bubbler, projected it as the water control, canonicalized storage on write, and kept both old and new placement vocabulary compatible.'
