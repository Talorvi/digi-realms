#!/usr/bin/env bash
set -euo pipefail

export PATH="$HOME/.local/bin:$PATH"
PORT="${SPACETIME_HEALTH_MIGRATION_PORT:-3110}"
SERVER="http://127.0.0.1:${PORT}"
DATABASE="digital-realms-health-migration-$(date +%s)-$$"
BASELINE_COMMIT="${SPACETIME_HEALTH_BASELINE_COMMIT:-eaa6e2a}"
TEMP_DIR="$(mktemp -d)"
BASELINE_MODULE="$TEMP_DIR/schema-14-module"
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

USERNAME="health_$(date +%s)_$(( $$ % 1000 ))"
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  register_player "$USERNAME" 'Health Migration' UTC en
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

BASELINE_PARTNER="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT pet.id, pet.species_key, pet.stage FROM pet JOIN player ON pet.player_id = player.id WHERE player.username = '$USERNAME'")"
BASELINE_BATTLE_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT COUNT(*) AS battle_count FROM practice_battle WHERE command_id = '$PRACTICE_COMMAND_ID'")"
BASELINE_EVENT_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT COUNT(*) AS event_count FROM practice_battle_event')"
BASELINE_LOADOUT_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT COUNT(*) AS loadout_count FROM partner_combat_loadout WHERE pet_id = '$PET_ID'")"
BASELINE_TECHNIQUE_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT COUNT(*) AS technique_count FROM partner_technique_knowledge WHERE pet_id = '$PET_ID'")"
printf '%s\n%s\n%s\n%s\n%s\n' \
  "$BASELINE_PARTNER" \
  "$BASELINE_BATTLE_COUNT" \
  "$BASELINE_EVENT_COUNT" \
  "$BASELINE_LOADOUT_COUNT" \
  "$BASELINE_TECHNIQUE_COUNT"
grep -q "$PET_ID" <<<"$BASELINE_PARTNER"
grep -q '"species.cinderlyn"' <<<"$BASELINE_PARTNER"
grep -Eq '^[[:space:]]*1[[:space:]]*$' <<<"$(tail -n 1 <<<"$BASELINE_BATTLE_COUNT")"
grep -Eq '^[[:space:]]*1[[:space:]]*$' <<<"$(tail -n 1 <<<"$BASELINE_LOADOUT_COUNT")"
grep -Eq '^[[:space:]]*2[[:space:]]*$' <<<"$(tail -n 1 <<<"$BASELINE_TECHNIQUE_COUNT")"
BASELINE_EVENT_VALUE="$(tail -n 1 <<<"$BASELINE_EVENT_COUNT" | tr -dc '0-9')"
[[ "$BASELINE_EVENT_VALUE" -gt 1 ]]

spacetime publish --no-config --server "$SERVER" --module-path modules/game \
  --delete-data=never --yes "$DATABASE"

PRE_RECONNECT_HEALTH_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT COUNT(*) AS health_count FROM partner_health_state')"
PRE_RECONNECT_HEALTH_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT status, revision, condition_key, treatment_key, recovery_ready_at FROM partner_health_state WHERE pet_id = '$PET_ID'")"
PRE_RECONNECT_EVENT_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT COUNT(*) AS health_event_count FROM partner_health_event')"
PRE_RECONNECT_CALL_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT COUNT(*) AS health_call_count FROM partner_health_call')"
printf '%s\n%s\n%s\n%s\n' \
  "$PRE_RECONNECT_HEALTH_COUNT" \
  "$PRE_RECONNECT_HEALTH_RESULT" \
  "$PRE_RECONNECT_EVENT_COUNT" \
  "$PRE_RECONNECT_CALL_COUNT"
grep -Eq '^[[:space:]]*1[[:space:]]*$' <<<"$(tail -n 1 <<<"$PRE_RECONNECT_HEALTH_COUNT")"
grep -Eq '^[[:space:]]*"healthy"[[:space:]]*\|[[:space:]]*0[[:space:]]*\|' <<<"$(tail -n 1 <<<"$PRE_RECONNECT_HEALTH_RESULT")"
grep -Eq '^[[:space:]]*0[[:space:]]*$' <<<"$(tail -n 1 <<<"$PRE_RECONNECT_EVENT_COUNT")"
grep -Eq '^[[:space:]]*0[[:space:]]*$' <<<"$(tail -n 1 <<<"$PRE_RECONNECT_CALL_COUNT")"

spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  development_ping "health-migration-$USERNAME"
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  development_ping "health-migration-repeat-$USERNAME"

MIGRATED_PARTNER="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT pet.id, pet.species_key, pet.stage FROM pet JOIN player ON pet.player_id = player.id WHERE player.username = '$USERNAME'")"
HEALTH_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT status, revision, condition_key, treatment_key, recovery_ready_at FROM partner_health_state WHERE pet_id = '$PET_ID'")"
HEALTH_EVENT_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT COUNT(*) AS health_event_count FROM partner_health_event WHERE pet_id = '$PET_ID'")"
HEALTH_CALL_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT COUNT(*) AS health_call_count FROM partner_health_call WHERE pet_id = '$PET_ID'")"
MIGRATED_BATTLE_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT COUNT(*) AS battle_count FROM practice_battle WHERE command_id = '$PRACTICE_COMMAND_ID'")"
MIGRATED_EVENT_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT COUNT(*) AS event_count FROM practice_battle_event')"
MIGRATED_LOADOUT_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT COUNT(*) AS loadout_count FROM partner_combat_loadout WHERE pet_id = '$PET_ID'")"
MIGRATED_TECHNIQUE_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT COUNT(*) AS technique_count FROM partner_technique_knowledge WHERE pet_id = '$PET_ID'")"
printf '%s\n%s\n%s\n%s\n%s\n%s\n%s\n%s\n' \
  "$MIGRATED_PARTNER" \
  "$HEALTH_RESULT" \
  "$HEALTH_EVENT_COUNT" \
  "$HEALTH_CALL_COUNT" \
  "$MIGRATED_BATTLE_COUNT" \
  "$MIGRATED_EVENT_COUNT" \
  "$MIGRATED_LOADOUT_COUNT" \
  "$MIGRATED_TECHNIQUE_COUNT"
grep -q "$PET_ID" <<<"$MIGRATED_PARTNER"
grep -q '"species.cinderlyn"' <<<"$MIGRATED_PARTNER"
grep -q '"healthy"' <<<"$HEALTH_RESULT"
grep -Eq '^[[:space:]]*"healthy"[[:space:]]*\|[[:space:]]*0[[:space:]]*\|' <<<"$(tail -n 1 <<<"$HEALTH_RESULT")"
grep -Eq '^[[:space:]]*0[[:space:]]*$' <<<"$(tail -n 1 <<<"$HEALTH_EVENT_COUNT")"
grep -Eq '^[[:space:]]*0[[:space:]]*$' <<<"$(tail -n 1 <<<"$HEALTH_CALL_COUNT")"
grep -Eq '^[[:space:]]*1[[:space:]]*$' <<<"$(tail -n 1 <<<"$MIGRATED_BATTLE_COUNT")"
grep -Eq "^[[:space:]]*$BASELINE_EVENT_VALUE[[:space:]]*$" <<<"$(tail -n 1 <<<"$MIGRATED_EVENT_COUNT")"
grep -Eq '^[[:space:]]*1[[:space:]]*$' <<<"$(tail -n 1 <<<"$MIGRATED_LOADOUT_COUNT")"
grep -Eq '^[[:space:]]*2[[:space:]]*$' <<<"$(tail -n 1 <<<"$MIGRATED_TECHNIQUE_COUNT")"

MODULE_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT module_version, schema_version FROM module_info')"
printf '%s\n' "$MODULE_RESULT"
grep -q '"0.15.0-persistent-health-foundation"' <<<"$MODULE_RESULT"
grep -Eq '[|[:space:]]15[[:space:]]*$' <<<"$MODULE_RESULT"

printf '%s\n' 'Schema 14 to 15 preserved the Rookie battle/loadout and created one healthy state on the first post-migration connection without events or calls.'
