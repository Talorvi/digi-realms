#!/usr/bin/env bash
set -euo pipefail

export PATH="$HOME/.local/bin:$PATH"
PORT="${SPACETIME_PROGRESSION_MIGRATION_PORT:-3111}"
SERVER="http://127.0.0.1:${PORT}"
DATABASE="digital-realms-progression-migration-$(date +%s)-$$"
BASELINE_COMMIT="${SPACETIME_PROGRESSION_BASELINE_COMMIT:-04c2d71}"
TEMP_DIR="$(mktemp -d)"
BASELINE_MODULE="$TEMP_DIR/schema-15-module"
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
  printf 'Migration baseline commit is unavailable: %s\n' "$BASELINE_COMMIT" >&2
  exit 1
}
if ss -ltn 2>/dev/null | grep -q ":${PORT}"; then
  printf 'Required migration-test port is already occupied: %s\n' "$PORT" >&2
  exit 1
fi

mkdir -p "$BASELINE_MODULE/src"
git show "${BASELINE_COMMIT}:modules/game/package.json" >"$BASELINE_MODULE/package.json"
git show "${BASELINE_COMMIT}:modules/game/tsconfig.json" >"$BASELINE_MODULE/tsconfig.json"
git show "${BASELINE_COMMIT}:modules/game/src/index.ts" >"$BASELINE_MODULE/src/index.ts"
ln -s "$(realpath modules/game/node_modules)" "$BASELINE_MODULE/node_modules"

python3 - "$BASELINE_MODULE/src/index.ts" <<'PYMODULE'
from pathlib import Path
import sys

path = Path(sys.argv[1])
source = path.read_text(encoding="utf-8")
replacements = {
    "pulseglassHatchPolicy.minimumElapsedSeconds,": "0, // migration-smoke incubation override",
    "blinkseedPollenPolicy.minimumStageElapsedSeconds * 1000,": "0 * 1000, // migration-smoke growth override",
    "return evaluateEvolutionRequirements(blinkseedPollenRequirementSet, {": """return evaluateEvolutionRequirements(
    {
      ...blinkseedPollenRequirementSet,
      hardGates: blinkseedPollenRequirementSet.hardGates.map((gate) =>
        gate.id === 'minimum_stage_elapsed_time'
          ? { ...gate, condition: { ...gate.condition, value: 0 } }
          : gate,
      ),
    },
    {""",
}
for needle, replacement in replacements.items():
    if source.count(needle) != 1:
        raise SystemExit(f"Unable to create migration-smoke override for: {needle}")
    source = source.replace(needle, replacement)

start = source.index(
    "    } else if (currentPet.speciesKey === pollenCinderlynPolicy.fromSpeciesKey) {"
)
end = source.index("    } else {\n      reducerError('evolution.route.source_mismatch'", start)
source = (
    source[:start]
    + "    } else if (currentPet.speciesKey === 'species.pollen') {\n"
    + "      policy = pollenCinderlynPolicy; // migration-smoke Rookie override\n"
    + source[end:]
)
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

USERNAME="prog_$(date +%s)_$(( $$ % 100 ))"
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  register_player "$USERNAME" 'Progression Migration' UTC en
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
  evolve_partner "$(cat /proc/sys/kernel/random/uuid)" "$PET_ARG" route.blinkseed.pollen
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  evolve_partner "$(cat /proc/sys/kernel/random/uuid)" "$PET_ARG" route.pollen.cinderlyn
PRACTICE_COMMAND_ID="$(cat /proc/sys/kernel/random/uuid)"
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  start_practice_battle "$PRACTICE_COMMAND_ID" encounter.practice.signal_droid

BASELINE_BATTLE_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT COUNT(*) AS battle_count FROM practice_battle WHERE command_id = '$PRACTICE_COMMAND_ID'")"
BASELINE_REPLAY_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT COUNT(*) AS replay_count FROM practice_battle_event')"
grep -Eq '^[[:space:]]*1[[:space:]]*$' <<<"$(tail -n 1 <<<"$BASELINE_BATTLE_COUNT")"
BASELINE_REPLAY_VALUE="$(tail -n 1 <<<"$BASELINE_REPLAY_COUNT" | tr -dc '0-9')"
[[ "$BASELINE_REPLAY_VALUE" -gt 1 ]]

spacetime publish --no-config --server "$SERVER" --module-path modules/game \
  --delete-data=never --yes "$DATABASE"

PROGRESSION_STATE="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT revision, experience, level FROM partner_progression_state WHERE pet_id = '$PET_ID'")"
PROGRESSION_EVENT_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT COUNT(*) AS progression_event_count FROM partner_progression_event WHERE pet_id = '$PET_ID'")"
MIGRATED_BATTLE_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT COUNT(*) AS battle_count FROM practice_battle WHERE command_id = '$PRACTICE_COMMAND_ID'")"
MIGRATED_REPLAY_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT COUNT(*) AS replay_count FROM practice_battle_event')"
HEALTH_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT COUNT(*) AS health_count FROM partner_health_state WHERE pet_id = '$PET_ID'")"
LOADOUT_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT COUNT(*) AS loadout_count FROM partner_combat_loadout WHERE pet_id = '$PET_ID'")"
printf '%s\n%s\n%s\n%s\n%s\n%s\n' \
  "$PROGRESSION_STATE" "$PROGRESSION_EVENT_COUNT" "$MIGRATED_BATTLE_COUNT" \
  "$MIGRATED_REPLAY_COUNT" "$HEALTH_COUNT" "$LOADOUT_COUNT"
grep -Eq '^[[:space:]]*0[[:space:]]*\|[[:space:]]*0[[:space:]]*\|[[:space:]]*1[[:space:]]*$' \
  <<<"$(tail -n 1 <<<"$PROGRESSION_STATE")"
grep -Eq '^[[:space:]]*0[[:space:]]*$' <<<"$(tail -n 1 <<<"$PROGRESSION_EVENT_COUNT")"
grep -Eq '^[[:space:]]*1[[:space:]]*$' <<<"$(tail -n 1 <<<"$MIGRATED_BATTLE_COUNT")"
grep -Eq "^[[:space:]]*$BASELINE_REPLAY_VALUE[[:space:]]*$" <<<"$(tail -n 1 <<<"$MIGRATED_REPLAY_COUNT")"
grep -Eq '^[[:space:]]*1[[:space:]]*$' <<<"$(tail -n 1 <<<"$HEALTH_COUNT")"
grep -Eq '^[[:space:]]*1[[:space:]]*$' <<<"$(tail -n 1 <<<"$LOADOUT_COUNT")"

spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  development_ping "progression-migration-$USERNAME"
MODULE_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT module_version, schema_version FROM module_info')"
printf '%s\n' "$MODULE_RESULT"
grep -q '"0.16.0-partner-progression-foundation"' <<<"$MODULE_RESULT"
grep -Eq '[|[:space:]]16[[:space:]]*$' <<<"$MODULE_RESULT"

printf '%s\n' 'Schema 15 to 16 preserved the historical battle and created level-one zero-XP progression without retroactive rewards.'
