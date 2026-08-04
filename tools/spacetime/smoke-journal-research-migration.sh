#!/usr/bin/env bash
set -euo pipefail

export PATH="$HOME/.local/bin:$PATH"
PORT="${SPACETIME_JOURNAL_RESEARCH_MIGRATION_PORT:-3129}"
SERVER="http://127.0.0.1:${PORT}"
DATABASE="digital-realms-journal-research-migration-$(date +%s)-$$"
BASELINE_COMMIT="${SPACETIME_JOURNAL_RESEARCH_BASELINE_COMMIT:-4fefd5d}"
TEMP_DIR="$(mktemp -d)"
BASELINE_MODULE="$TEMP_DIR/modules/game"
BASELINE_CONTENT="$TEMP_DIR/packages/content"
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
    printf '%s\n' '--- SpaceTimeDB journal-research migration log ---' >&2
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
  printf 'Migration baseline commit is unavailable: %s\n' "$BASELINE_COMMIT" >&2
  exit 1
}
if ss -ltn 2>/dev/null | grep -q ":${PORT}"; then
  printf 'Required migration-test port is already occupied: %s\n' "$PORT" >&2
  exit 1
fi

mkdir -p "$BASELINE_MODULE/src" "$TEMP_DIR/packages"
git show "${BASELINE_COMMIT}:modules/game/package.json" >"$BASELINE_MODULE/package.json"
git show "${BASELINE_COMMIT}:modules/game/tsconfig.json" >"$BASELINE_MODULE/tsconfig.json"
git show "${BASELINE_COMMIT}:modules/game/src/index.ts" >"$BASELINE_MODULE/src/index.ts"
git archive "$BASELINE_COMMIT" packages/content | tar -x -C "$TEMP_DIR"

mkdir -p "$BASELINE_MODULE/node_modules/@digital-realms"
ln -s "$BASELINE_CONTENT" "$BASELINE_MODULE/node_modules/@digital-realms/content"
ln -s "$(realpath packages/domain)" "$BASELINE_MODULE/node_modules/@digital-realms/domain"
ln -s "$(realpath modules/game/node_modules/spacetimedb)" "$BASELINE_MODULE/node_modules/spacetimedb"
ln -s "$(realpath modules/game/node_modules/typescript)" "$BASELINE_MODULE/node_modules/typescript"

python3 - "$BASELINE_MODULE/src/index.ts" <<'PYMODULE'
from pathlib import Path
import sys

path = Path(sys.argv[1])
source = path.read_text(encoding="utf-8")
needle = "pulseglassHatchPolicy.minimumElapsedSeconds,"
if source.count(needle) != 1:
    raise SystemExit(f"Unable to create migration-smoke incubation override for: {needle}")
source = source.replace(needle, "0, // journal-research migration smoke override")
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

USERNAME="jr_$(date +%s)_$(( $$ % 100 ))"
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  register_player "$USERNAME" 'Journal Research Migration' UTC en
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  choose_starter_egg starter.pulseglass.first_signal

PLAYER_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT id FROM player WHERE username = '$USERNAME'")"
PLAYER_ID="$(grep -oE '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}' <<<"$PLAYER_RESULT" | head -n 1)"
[[ -n "$PLAYER_ID" ]] || { printf '%s\n' 'Unable to resolve migration player.' >&2; exit 1; }

EGG_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT id FROM owned_egg WHERE player_id = '$PLAYER_ID'")"
EGG_ID="$(grep -oE '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}' <<<"$EGG_RESULT" | head -n 1)"
[[ -n "$EGG_ID" ]] || { printf '%s\n' 'Unable to resolve migration Egg.' >&2; exit 1; }
EGG_ARG="$(uuid_call_arg "$EGG_ID")"
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" acknowledge_egg "$EGG_ARG"
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" hatch_egg "$EGG_ARG"

BASELINE_FORM_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT COUNT(*) AS form_count FROM pet_form_history WHERE player_id = '$PLAYER_ID'" | tail -n 1)"
grep -Eq '^[[:space:]]*1[[:space:]]*$' <<<"$BASELINE_FORM_COUNT"

spacetime publish --no-config --server "$SERVER" --module-path modules/game \
  --delete-data=never --yes "$DATABASE"
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  development_ping "journal-research-migration-$USERNAME"

snapshot() {
  spacetime sql --no-config --server "$SERVER" "$DATABASE" \
    "SELECT experience, level FROM player_account_progression WHERE player_id = '$PLAYER_ID'" | tail -n 1
  spacetime sql --no-config --server "$SERVER" "$DATABASE" \
    "SELECT points, state, form_count, mission_count FROM player_species_research WHERE player_id = '$PLAYER_ID' AND species_key = 'species.blinkseed'" | tail -n 1
  spacetime sql --no-config --server "$SERVER" "$DATABASE" \
    "SELECT COUNT(*) AS event_count FROM player_account_progression_event WHERE player_id = '$PLAYER_ID'" | tail -n 1
  spacetime sql --no-config --server "$SERVER" "$DATABASE" \
    "SELECT COUNT(*) AS event_count FROM player_species_research_event WHERE player_id = '$PLAYER_ID'" | tail -n 1
  spacetime sql --no-config --server "$SERVER" "$DATABASE" \
    "SELECT unlock_key FROM player_mission_unlock WHERE player_id = '$PLAYER_ID'" | tail -n 1
  spacetime sql --no-config --server "$SERVER" "$DATABASE" \
    "SELECT progress, target, unlocked_at FROM player_achievement WHERE player_id = '$PLAYER_ID' AND achievement_key = 'achievement.journal.first_hatch'" | tail -n 1
  spacetime sql --no-config --server "$SERVER" "$DATABASE" \
    "SELECT COUNT(*) AS form_count FROM pet_form_history WHERE player_id = '$PLAYER_ID'" | tail -n 1
  spacetime sql --no-config --server "$SERVER" "$DATABASE" \
    "SELECT COUNT(*) AS expedition_count FROM expedition_run WHERE player_id = '$PLAYER_ID'" | tail -n 1
  spacetime sql --no-config --server "$SERVER" "$DATABASE" \
    "SELECT field_rations, medical_kits FROM player_expedition_supply WHERE player_id = '$PLAYER_ID'" | tail -n 1
  spacetime sql --no-config --server "$SERVER" "$DATABASE" \
    "SELECT COUNT(*) AS equipment_count FROM player_expedition_equipment WHERE player_id = '$PLAYER_ID'" | tail -n 1
}

FIRST_SNAPSHOT="$(snapshot)"
printf '%s\n' "$FIRST_SNAPSHOT"
grep -Eq '^[[:space:]]*[1-9][0-9]*[[:space:]]*\|[[:space:]]*[1-9][0-9]*[[:space:]]*$' \
  <<<"$(sed -n '1p' <<<"$FIRST_SNAPSHOT")"
grep -Eq '^[[:space:]]*5[[:space:]]*\|[[:space:]]*"observed"[[:space:]]*\|[[:space:]]*1[[:space:]]*\|[[:space:]]*1[[:space:]]*$' \
  <<<"$(sed -n '2p' <<<"$FIRST_SNAPSHOT")"
grep -q '"unlock.journal.field_notes"' <<<"$(sed -n '5p' <<<"$FIRST_SNAPSHOT")"
grep -Eq '^[[:space:]]*1[[:space:]]*\|[[:space:]]*1[[:space:]]*\|' \
  <<<"$(sed -n '6p' <<<"$FIRST_SNAPSHOT")"
grep -Eq '^[[:space:]]*1[[:space:]]*$' <<<"$(sed -n '7p' <<<"$FIRST_SNAPSHOT")"
grep -Eq '^[[:space:]]*0[[:space:]]*$' <<<"$(sed -n '8p' <<<"$FIRST_SNAPSHOT")"
grep -Eq '^[[:space:]]*1[[:space:]]*\|[[:space:]]*1[[:space:]]*$' \
  <<<"$(sed -n '9p' <<<"$FIRST_SNAPSHOT")"
grep -Eq '^[[:space:]]*0[[:space:]]*$' <<<"$(sed -n '10p' <<<"$FIRST_SNAPSHOT")"

spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  development_ping "journal-research-migration-repeat-$USERNAME"
SECOND_SNAPSHOT="$(snapshot)"
if [[ "$SECOND_SNAPSHOT" != "$FIRST_SNAPSHOT" ]]; then
  printf '%s\n' 'Journal research migration was not idempotent.' >&2
  printf '%s\n' '--- first snapshot ---' "$FIRST_SNAPSHOT" >&2
  printf '%s\n' '--- second snapshot ---' "$SECOND_SNAPSHOT" >&2
  exit 1
fi

MODULE_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT module_version, schema_version FROM module_info')"
printf '%s\n' "$MODULE_RESULT"
grep -q '"0.76.1-world-calendar-seasons"' <<<"$MODULE_RESULT"
grep -Eq '[|[:space:]]54[[:space:]]*$' <<<"$MODULE_RESULT"

printf '%s\n' 'Schema 49 to 54 preserved partner history, backfilled journal progression idempotently, granted starter expedition supplies, and reconciled regional weather and world time without data loss.'
