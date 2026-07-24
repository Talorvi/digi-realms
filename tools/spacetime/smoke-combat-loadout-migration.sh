#!/usr/bin/env bash
set -euo pipefail

export PATH="$HOME/.local/bin:$PATH"
PORT="${SPACETIME_COMBAT_LOADOUT_MIGRATION_PORT:-3109}"
SERVER="http://127.0.0.1:${PORT}"
DATABASE="digital-realms-loadout-migration-$(date +%s)-$$"
BASELINE_COMMIT="${SPACETIME_COMBAT_LOADOUT_BASELINE_COMMIT:-61ff81f}"
TEMP_DIR="$(mktemp -d)"
BASELINE_MODULE="$TEMP_DIR/schema-13-module"
SERVER_LOG="$TEMP_DIR/spacetimedb.log"
SERVER_PID=""

uuid_call_arg() {
  local uuid="$1"
  local decimal
  decimal="$(python3 -c "print(int('$uuid'.replace('-', ''), 16))")"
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

if ! git cat-file -e "${BASELINE_COMMIT}^{commit}" 2>/dev/null; then
  printf 'Migration baseline commit is unavailable: %s\n' "$BASELINE_COMMIT" >&2
  exit 1
fi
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
    + "      policy = pollenCinderlynPolicy; // migration-smoke deterministic Rookie override\n"
    + source[end:]
)
path.write_text(source, encoding="utf-8")
PYMODULE

spacetime start \
  --data-dir "$TEMP_DIR/database" \
  --non-interactive \
  --listen-addr "127.0.0.1:${PORT}" >"$SERVER_LOG" 2>&1 &
SERVER_PID=$!

for _ in {1..120}; do
  if curl --silent --fail --connect-timeout 1 --max-time 2 "$SERVER/v1/ping" >/dev/null 2>&1; then
    break
  fi
  if ! kill -0 "$SERVER_PID" 2>/dev/null; then
    cat "$SERVER_LOG" >&2
    exit 1
  fi
  sleep 0.25
done

spacetime publish --no-config --server "$SERVER" --module-path "$BASELINE_MODULE" \
  --delete-data=never --yes "$DATABASE"

USERNAME="cl_$(date +%s)_$(( $$ % 1000 ))"
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  register_player "$USERNAME" 'Loadout Migration' UTC en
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

BASELINE_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT player.username, pet.id, pet.species_key, pet.stage FROM player JOIN pet ON player.id = pet.player_id WHERE player.username = '$USERNAME'")"
BASELINE_BATTLE_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT COUNT(*) AS battle_count FROM practice_battle WHERE command_id = '$PRACTICE_COMMAND_ID'")"
BASELINE_EVENT_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT COUNT(*) AS event_count FROM practice_battle_event')"
printf '%s\n%s\n%s\n' "$BASELINE_RESULT" "$BASELINE_BATTLE_COUNT" "$BASELINE_EVENT_COUNT"
grep -q "$PET_ID" <<<"$BASELINE_RESULT"
grep -q '"species.cinderlyn"' <<<"$BASELINE_RESULT"
grep -Eq '^[[:space:]]*1[[:space:]]*$' <<<"$(tail -n 1 <<<"$BASELINE_BATTLE_COUNT")"
BASELINE_EVENT_VALUE="$(tail -n 1 <<<"$BASELINE_EVENT_COUNT" | tr -dc '0-9')"
[[ "$BASELINE_EVENT_VALUE" -gt 1 ]]

spacetime publish --no-config --server "$SERVER" --module-path modules/game \
  --delete-data=never --yes "$DATABASE"
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  development_ping "loadout-migration-$USERNAME"
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  development_ping "loadout-migration-repeat-$USERNAME"

MIGRATED_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT player.username, pet.id, pet.species_key, pet.stage FROM player JOIN pet ON player.id = pet.player_id WHERE player.username = '$USERNAME'")"
KNOWLEDGE_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT technique_key, source FROM partner_technique_knowledge WHERE pet_id = '$PET_ID'")"
LOADOUT_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT revision, slot_one, slot_two, slot_three, slot_four, strategy_one, strategy_two, strategy_three, strategy_four FROM partner_combat_loadout WHERE pet_id = '$PET_ID'")"
MIGRATED_BATTLE_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT COUNT(*) AS battle_count FROM practice_battle WHERE command_id = '$PRACTICE_COMMAND_ID'")"
MIGRATED_EVENT_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT COUNT(*) AS event_count FROM practice_battle_event')"
printf '%s\n%s\n%s\n%s\n%s\n' \
  "$MIGRATED_RESULT" "$KNOWLEDGE_RESULT" "$LOADOUT_RESULT" "$MIGRATED_BATTLE_COUNT" "$MIGRATED_EVENT_COUNT"
grep -q "$PET_ID" <<<"$MIGRATED_RESULT"
grep -q '"species.cinderlyn"' <<<"$MIGRATED_RESULT"
if [[ "$(grep -c '"migration_backfill"' <<<"$KNOWLEDGE_RESULT")" -ne 2 ]]; then
  printf '%s\n' 'Migration did not create exactly two backfilled technique records.' >&2
  exit 1
fi
grep -q '"technique.cinderlyn.ember_packet"' <<<"$KNOWLEDGE_RESULT"
grep -q '"technique.cinderlyn.ember_relay"' <<<"$KNOWLEDGE_RESULT"
grep -Eq '^[[:space:]]*0[[:space:]]*\|' <<<"$(tail -n 1 <<<"$LOADOUT_RESULT")"
grep -q '"technique.cinderlyn.ember_packet"' <<<"$LOADOUT_RESULT"
grep -q '"technique.cinderlyn.ember_relay"' <<<"$LOADOUT_RESULT"
grep -Eq '^[[:space:]]*1[[:space:]]*$' <<<"$(tail -n 1 <<<"$MIGRATED_BATTLE_COUNT")"
grep -Eq "^[[:space:]]*$BASELINE_EVENT_VALUE[[:space:]]*$" <<<"$(tail -n 1 <<<"$MIGRATED_EVENT_COUNT")"

MODULE_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT module_version, schema_version FROM module_info')"
printf '%s\n' "$MODULE_RESULT"
grep -q '"0.14.0-partner-combat-loadouts"' <<<"$MODULE_RESULT"
grep -Eq '[|[:space:]]14[[:space:]]*$' <<<"$MODULE_RESULT"

printf '%s\n' 'Schema 13 to 14 preserved the battle and backfilled exactly one deterministic Rookie loadout.'
