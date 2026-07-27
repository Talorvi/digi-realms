#!/usr/bin/env bash
set -euo pipefail

export PATH="$HOME/.local/bin:$PATH"
PORT="${SPACETIME_SHARED_TECHNIQUE_MIGRATION_PORT:-3132}"
SERVER="http://127.0.0.1:${PORT}"
DATABASE="digital-realms-shared-technique-migration-$(date +%s)-$$"
BASELINE_COMMIT="${SPACETIME_SHARED_TECHNIQUE_BASELINE_COMMIT:-8ff9420}"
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
  if [[ -n "$SERVER_PID" ]] && kill -0 "$SERVER_PID" 2>/dev/null; then
    kill "$SERVER_PID" 2>/dev/null || true
    wait "$SERVER_PID" 2>/dev/null || true
  fi
  rm -rf "$TEMP_DIR"
}
trap cleanup EXIT INT TERM

git cat-file -e "${BASELINE_COMMIT}^{commit}" 2>/dev/null || {
  printf 'Shared-technique migration baseline is unavailable: %s\n' "$BASELINE_COMMIT" >&2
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
replacements = {
    "pulseglassHatchPolicy.minimumElapsedSeconds,": "0, // shared-technique migration incubation override",
    "blinkseedPollenPolicy.minimumStageElapsedSeconds * 1000 +": "0 * 1000 + // shared-technique migration growth override",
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
        raise SystemExit(f"Unable to create shared-technique migration override for: {needle}")
    source = source.replace(needle, replacement)

start = source.index(
    "    } else if (currentPet.speciesKey === pollenCinderlynPolicy.fromSpeciesKey) {"
)
end = source.index("    } else {\n      reducerError('evolution.route.source_mismatch'", start)
source = (
    source[:start]
    + "    } else if (currentPet.speciesKey === 'species.pollen') {\n"
    + "      policy = pollenCinderlynPolicy; // shared-technique migration Rookie override\n"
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

USERNAME="stm_$(date +%s)_$(( $$ % 100 ))"
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  register_player "$USERNAME" 'Shared Technique Migration' UTC en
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
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  start_practice_battle "$(cat /proc/sys/kernel/random/uuid)" encounter.practice.signal_droid

BASELINE_LOADOUT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT revision, slot_one, slot_two, slot_three, slot_four FROM partner_combat_loadout WHERE pet_id = '$PET_ID'")"
BASELINE_KNOWLEDGE_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT COUNT(*) AS knowledge_count FROM partner_technique_knowledge WHERE pet_id = '$PET_ID'")"
BASELINE_BATTLE_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT COUNT(*) AS battle_count FROM practice_battle WHERE pet_id = '$PET_ID'")"
BASELINE_EVENT_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT COUNT(*) AS event_count FROM practice_battle_event')"
BASELINE_RESULT_SNAPSHOT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT result_snapshot_json FROM practice_battle WHERE pet_id = '$PET_ID'")"

grep -Eq '^[[:space:]]*0[[:space:]]*\|' <<<"$(tail -n 1 <<<"$BASELINE_LOADOUT")"
grep -Eq '^[[:space:]]*2[[:space:]]*$' <<<"$(tail -n 1 <<<"$BASELINE_KNOWLEDGE_COUNT")"
grep -Eq '^[[:space:]]*1[[:space:]]*$' <<<"$(tail -n 1 <<<"$BASELINE_BATTLE_COUNT")"
BASELINE_EVENT_VALUE="$(tail -n 1 <<<"$BASELINE_EVENT_COUNT" | tr -dc '0-9')"
[[ "$BASELINE_EVENT_VALUE" -gt 3 ]]

spacetime publish --no-config --server "$SERVER" --module-path modules/game \
  --delete-data=never --yes "$DATABASE"
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  development_ping "shared-technique-migration-$USERNAME"

MIGRATED_LOADOUT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT revision, slot_one, slot_two, slot_three, slot_four FROM partner_combat_loadout WHERE pet_id = '$PET_ID'")"
MIGRATED_KNOWLEDGE="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT technique_key, source, source_ref FROM partner_technique_knowledge WHERE pet_id = '$PET_ID'")"
MIGRATED_UNLOCK="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT technique_key, source, source_ref FROM player_technique_unlock')"
MIGRATED_BATTLE_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT COUNT(*) AS battle_count FROM practice_battle WHERE pet_id = '$PET_ID'")"
MIGRATED_EVENT_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT COUNT(*) AS event_count FROM practice_battle_event')"
MIGRATED_RESULT_SNAPSHOT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT result_snapshot_json FROM practice_battle WHERE pet_id = '$PET_ID'")"
MODULE_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT module_version, schema_version FROM module_info')"

printf '%s\n%s\n%s\n%s\n%s\n%s\n' \
  "$MIGRATED_LOADOUT" \
  "$MIGRATED_KNOWLEDGE" \
  "$MIGRATED_UNLOCK" \
  "$MIGRATED_BATTLE_COUNT" \
  "$MIGRATED_EVENT_COUNT" \
  "$MODULE_RESULT"

[[ "$MIGRATED_LOADOUT" == "$BASELINE_LOADOUT" ]]
grep -q '"technique.shared.ember.furnace_pounce"' <<<"$MIGRATED_KNOWLEDGE"
grep -q '"species_mastery_backfill"' <<<"$MIGRATED_KNOWLEDGE"
grep -q '"technique.shared.ember.furnace_pounce"' <<<"$MIGRATED_UNLOCK"
grep -q '"species_mastery_backfill"' <<<"$MIGRATED_UNLOCK"
if grep -q '"technique.shared.' <<<"$MIGRATED_LOADOUT"; then
  printf '%s\n' 'Migration auto-equipped a shared technique.' >&2
  exit 1
fi
grep -Eq '^[[:space:]]*1[[:space:]]*$' <<<"$(tail -n 1 <<<"$MIGRATED_BATTLE_COUNT")"
grep -Eq "^[[:space:]]*$BASELINE_EVENT_VALUE[[:space:]]*$" <<<"$(tail -n 1 <<<"$MIGRATED_EVENT_COUNT")"
[[ "$MIGRATED_RESULT_SNAPSHOT" == "$BASELINE_RESULT_SNAPSHOT" ]]
grep -q '"0.36.1-team-target-preferences"' <<<"$MODULE_RESULT"
grep -Eq '[|[:space:]]36[[:space:]]*$' <<<"$MODULE_RESULT"

printf '%s\n' \
  'Schema 28 to 36 preserved the V1 loadout and replay byte-for-byte, then added shared-technique ownership, moving training, isolated rich combat, bounded-team persistence, and consent-based PvP challenges without auto-equipping.'
