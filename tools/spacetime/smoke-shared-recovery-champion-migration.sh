#!/usr/bin/env bash
set -euo pipefail

export PATH="$HOME/.local/bin:$PATH"
PORT="${SPACETIME_SHARED_RECOVERY_MIGRATION_PORT:-3116}"
SERVER="http://127.0.0.1:${PORT}"
DATABASE="digital-realms-shared-recovery-migration-$(date +%s)-$$"
BASELINE_COMMIT="${SPACETIME_SHARED_RECOVERY_BASELINE_COMMIT:-8a28e9c}"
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
replacements = {
    "pulseglassHatchPolicy.minimumElapsedSeconds,": "0, // migration-smoke incubation override",
    "pulseglassHatchPolicy.minimumElapsedSeconds * 1000,": "0 * 1000, // migration-smoke companion incubation override",
    "blinkseedPollenPolicy.minimumStageElapsedSeconds * 1000 +": "0 * 1000 + // migration-smoke growth override",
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
end = source.index("    } else if (currentPet.speciesKey === cinderlynRampartuskPolicy.fromSpeciesKey)", start)
source = (
    source[:start]
    + "    } else if (currentPet.speciesKey === 'species.pollen') {\n"
    + "      policy = routeKey === pollenMirebitPolicy.routeKey\n"
    + "        ? pollenMirebitPolicy\n"
    + "        : pollenCinderlynPolicy; // migration-smoke Rookie override\n"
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

SUFFIX="$(date +%s)_$(( $$ % 100 ))"
USERNAME="g11_${SUFFIX}"
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  register_player "$USERNAME" 'Shared Recovery Migration' UTC en >/dev/null
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  choose_starter_egg starter.pulseglass.first_signal >/dev/null

FIRST_EGG_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT owned_egg.id FROM owned_egg JOIN player ON owned_egg.player_id = player.id WHERE player.username = '$USERNAME'")"
FIRST_EGG_ID="$(grep -oE '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}' <<<"$FIRST_EGG_RESULT" | head -n 1)"
[[ -n "$FIRST_EGG_ID" ]] || { printf '%s\n' 'Unable to resolve migration starter Egg.' >&2; exit 1; }
FIRST_EGG_ARG="$(uuid_call_arg "$FIRST_EGG_ID")"
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" acknowledge_egg "$FIRST_EGG_ARG" >/dev/null
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" hatch_egg "$FIRST_EGG_ARG" >/dev/null

FIRST_PET_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT pet.id FROM pet JOIN player ON pet.player_id = player.id WHERE player.username = '$USERNAME'")"
CINDER_PET_ID="$(grep -oE '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}' <<<"$FIRST_PET_RESULT" | head -n 1)"
[[ -n "$CINDER_PET_ID" ]] || { printf '%s\n' 'Unable to resolve migration Cinderlyn partner.' >&2; exit 1; }
CINDER_PET_ARG="$(uuid_call_arg "$CINDER_PET_ID")"
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  evolve_partner "$(cat /proc/sys/kernel/random/uuid)" "$CINDER_PET_ARG" route.blinkseed.pollen >/dev/null
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  evolve_partner "$(cat /proc/sys/kernel/random/uuid)" "$CINDER_PET_ARG" route.pollen.cinderlyn >/dev/null

spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  claim_tutorial_companion_egg "$(cat /proc/sys/kernel/random/uuid)" >/dev/null
SECOND_EGG_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT id FROM owned_egg WHERE status = 'incubating'")"
SECOND_EGG_ID="$(grep -oE '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}' <<<"$SECOND_EGG_RESULT" | head -n 1)"
[[ -n "$SECOND_EGG_ID" ]] || { printf '%s\n' 'Unable to resolve migration companion Egg.' >&2; exit 1; }
SECOND_EGG_ARG="$(uuid_call_arg "$SECOND_EGG_ID")"
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" acknowledge_egg "$SECOND_EGG_ARG" >/dev/null
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" hatch_egg "$SECOND_EGG_ARG" >/dev/null

SECOND_PET_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT id FROM pet WHERE id <> '$CINDER_PET_ID'")"
MIRE_PET_ID="$(grep -oE '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}' <<<"$SECOND_PET_RESULT" | head -n 1)"
[[ -n "$MIRE_PET_ID" ]] || { printf '%s\n' 'Unable to resolve migration Mirebit partner.' >&2; exit 1; }
MIRE_PET_ARG="$(uuid_call_arg "$MIRE_PET_ID")"
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  select_partner "$(cat /proc/sys/kernel/random/uuid)" "$MIRE_PET_ARG" >/dev/null
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  evolve_partner "$(cat /proc/sys/kernel/random/uuid)" "$MIRE_PET_ARG" route.blinkseed.pollen >/dev/null
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  evolve_partner "$(cat /proc/sys/kernel/random/uuid)" "$MIRE_PET_ARG" route.pollen.mirebit >/dev/null

snapshot_partner() {
  local pet_id="$1"
  spacetime sql --no-config --server "$SERVER" "$DATABASE" \
    "SELECT species_key, stage, status FROM pet WHERE id = '$pet_id'" | tail -n 1
  spacetime sql --no-config --server "$SERVER" "$DATABASE" \
    "SELECT COUNT(*) AS form_count FROM pet_form_history WHERE pet_id = '$pet_id'" | tail -n 1
  spacetime sql --no-config --server "$SERVER" "$DATABASE" \
    "SELECT revision, experience, level FROM partner_progression_state WHERE pet_id = '$pet_id'" | tail -n 1
  spacetime sql --no-config --server "$SERVER" "$DATABASE" \
    "SELECT status, revision FROM partner_health_state WHERE pet_id = '$pet_id'" | tail -n 1
  spacetime sql --no-config --server "$SERVER" "$DATABASE" \
    "SELECT revision, slot_one, slot_two FROM partner_combat_loadout WHERE pet_id = '$pet_id'" | tail -n 1
  spacetime sql --no-config --server "$SERVER" "$DATABASE" \
    "SELECT frozen_at, accumulated_frozen_milliseconds, form_sequence, frozen_milliseconds_at_form_start FROM partner_time_freeze WHERE pet_id = '$pet_id'" | tail -n 1
}

BASELINE_SNAPSHOT="$(snapshot_partner "$CINDER_PET_ID"; snapshot_partner "$MIRE_PET_ID")"
printf '%s\n' "$BASELINE_SNAPSHOT"
grep -q '"species.cinderlyn"' <<<"$(sed -n '1p' <<<"$BASELINE_SNAPSHOT")"
grep -q '"species.mirebit"' <<<"$(sed -n '7p' <<<"$BASELINE_SNAPSHOT")"

spacetime publish --no-config --server "$SERVER" --module-path modules/game \
  --delete-data=never --yes "$DATABASE"

MIGRATED_SNAPSHOT="$(snapshot_partner "$CINDER_PET_ID"; snapshot_partner "$MIRE_PET_ID")"
printf '%s\n' "$MIGRATED_SNAPSHOT"
if [[ "$MIGRATED_SNAPSHOT" != "$BASELINE_SNAPSHOT" ]]; then
  printf '%s\n' 'Schema 21 changed historical Cinderlyn or Mirebit gameplay state.' >&2
  exit 1
fi

DECISION_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT COUNT(*) AS decision_count FROM partner_evolution_decision')"
PATCHMIRE_FORM_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT COUNT(*) AS patchmire_form_count FROM pet_form_history WHERE species_key = 'species.patchmire'")"
PATCHMIRE_PET_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT COUNT(*) AS patchmire_pet_count FROM pet WHERE species_key = 'species.patchmire'")"
printf '%s\n%s\n%s\n' "$DECISION_COUNT" "$PATCHMIRE_FORM_COUNT" "$PATCHMIRE_PET_COUNT"
grep -Eq '^[[:space:]]*0[[:space:]]*$' <<<"$(tail -n 1 <<<"$DECISION_COUNT")"
grep -Eq '^[[:space:]]*0[[:space:]]*$' <<<"$(tail -n 1 <<<"$PATCHMIRE_FORM_COUNT")"
grep -Eq '^[[:space:]]*0[[:space:]]*$' <<<"$(tail -n 1 <<<"$PATCHMIRE_PET_COUNT")"

spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  development_ping "shared-recovery-migration-$SUFFIX" >/dev/null
MODULE_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT module_version, schema_version FROM module_info')"
printf '%s\n' "$MODULE_RESULT"
grep -q '"0.21.0-shared-recovery-champion"' <<<"$MODULE_RESULT"
grep -Eq '[|[:space:]]21[[:space:]]*$' <<<"$MODULE_RESULT"

printf '%s\n' 'Schema 20 to 21 preserved historical Cinderlyn and Mirebit state and created no retrospective Patchmire decision or form.'
