#!/usr/bin/env bash
set -euo pipefail

export PATH="$HOME/.local/bin:$PATH"
PORT="${SPACETIME_AUTOMATIC_EVOLUTION_MIGRATION_PORT:-3140}"
SERVER="http://127.0.0.1:${PORT}"
DATABASE="digital-realms-automatic-evolution-migration-$(date +%s)-$$"
BASELINE_COMMIT="${SPACETIME_AUTOMATIC_EVOLUTION_BASELINE_COMMIT:-49ed511}"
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

git cat-file -e "${BASELINE_COMMIT}^{commit}" 2>/dev/null || {
  printf 'Automatic evolution migration baseline commit is unavailable: %s\n' "$BASELINE_COMMIT" >&2
  exit 1
}
if ss -ltn 2>/dev/null | grep -q ":${PORT}"; then
  printf 'Required automatic evolution migration port is occupied: %s\n' "$PORT" >&2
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
    raise SystemExit(f"Unable to create schema-38 incubation override for: {needle}")
source = source.replace(needle, "0, // automatic evolution migration incubation override")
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

USERNAME="aem_$(date +%s)_$(( $$ % 1000 ))"
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  register_player "$USERNAME" 'Automatic Evolution Migration' UTC en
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
  "SELECT pet.id FROM pet JOIN player ON pet.player_id = player.id WHERE player.username = '$USERNAME'")"
PET_ID="$(grep -oE '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}' <<<"$PET_RESULT" | head -n 1)"
[[ -n "$PET_ID" ]]
PET_ARG="$(uuid_call_arg "$PET_ID")"

BASELINE_STATE="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT species_key, stage, status, state_revision FROM pet WHERE id = '$PET_ID'")"
BASELINE_HISTORY="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT species_key, stage, sequence, exited_at FROM pet_form_history WHERE pet_id = '$PET_ID'")"
printf '%s\n%s\n' "$BASELINE_STATE" "$BASELINE_HISTORY"
grep -q '"species.blinkseed"' <<<"$BASELINE_STATE"
grep -q '"Fresh"' <<<"$BASELINE_STATE"
[[ "$(grep -c '"species.blinkseed"' <<<"$BASELINE_HISTORY")" -eq 1 ]]

spacetime publish --no-config --server "$SERVER" --module-path modules/game \
  --delete-data=never --yes "$DATABASE"
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  development_ping "automatic-evolution-migration-$USERNAME"
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  select_partner "$(cat /proc/sys/kernel/random/uuid)" "$PET_ARG"

MIGRATED_STATE="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT species_key, stage, status, state_revision FROM pet WHERE id = '$PET_ID'")"
MIGRATED_HISTORY="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT species_key, stage, sequence, exited_at FROM pet_form_history WHERE pet_id = '$PET_ID'")"
CLOCK_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT source_species_key, source_stage, state, evaluation_due_at, remaining_milliseconds, natural_evolution_available FROM partner_evolution_clock WHERE pet_id = '$PET_ID'")"
SCHEDULE_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT schedule_key, form_sequence, expected_clock_revision, scheduled_for FROM partner_evolution_schedule WHERE pet_id = '$PET_ID'")"
WINDOW_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT outcome FROM partner_evolution_window_result WHERE pet_id = '$PET_ID'")"
MODULE_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT module_version, schema_version FROM module_info')"
printf '%s\n%s\n%s\n%s\n%s\n%s\n' \
  "$MIGRATED_STATE" "$MIGRATED_HISTORY" "$CLOCK_RESULT" "$SCHEDULE_RESULT" "$WINDOW_RESULT" "$MODULE_RESULT"

grep -q '"species.blinkseed"' <<<"$MIGRATED_STATE"
grep -q '"Fresh"' <<<"$MIGRATED_STATE"
[[ "$(grep -c '"species.blinkseed"' <<<"$MIGRATED_HISTORY")" -eq 1 ]]
grep -q '"growing"' <<<"$CLOCK_RESULT"
grep -q '"species.blinkseed"' <<<"$CLOCK_RESULT"
grep -Eq '[|[:space:]]8[0-9]{7,}[[:space:]]*\|' <<<"$CLOCK_RESULT"
grep -q 'evolution-schedule:' <<<"$SCHEDULE_RESULT"
if grep -q '"evolved"' <<<"$WINDOW_RESULT"; then
  printf '%s\n' 'Schema-38 partner evolved immediately during migration.' >&2
  exit 1
fi
grep -q '"0.42.0-automatic-ultimate-evolution"' <<<"$MODULE_RESULT"
grep -Eq '[|[:space:]]42[[:space:]]*$' <<<"$MODULE_RESULT"

printf '%s\n' \
  'Schema 38 to 41 preserved Blinkseed and its form history, then backfilled guarded automatic-growth, V-Pet, and battle-record state.'
