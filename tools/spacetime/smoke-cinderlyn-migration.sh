#!/usr/bin/env bash
set -euo pipefail

export PATH="$HOME/.local/bin:$PATH"
PORT="${SPACETIME_CINDERLYN_MIGRATION_PORT:-3106}"
SERVER="http://127.0.0.1:${PORT}"
DATABASE="digital-realms-cinderlyn-migration-$(date +%s)-$$"
BASELINE_COMMIT="${SPACETIME_CINDERLYN_BASELINE_COMMIT:-ec45746}"
TEMP_DIR="$(mktemp -d)"
BASELINE_MODULE="$TEMP_DIR/schema-10-module"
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
    "nextInteger: (maxExclusive) => ctx.random.integerInRange(0, maxExclusive - 1),": "nextInteger: (maxExclusive) => maxExclusive - 1, // migration-smoke deterministic Pollen event",
}
for needle, replacement in replacements.items():
    if source.count(needle) != 1:
        raise SystemExit(f"Unable to create migration-smoke override for: {needle}")
    source = source.replace(needle, replacement)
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

spacetime publish \
  --no-config \
  --server "$SERVER" \
  --module-path "$BASELINE_MODULE" \
  --delete-data=never \
  --yes \
  "$DATABASE"

USERNAME="cm_$(date +%s)_$(( $$ % 1000 ))"
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  register_player "$USERNAME" 'Cinderlyn Migration' UTC en
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  choose_starter_egg starter.pulseglass.first_signal

EGG_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT owned_egg.id FROM owned_egg JOIN player ON owned_egg.player_id = player.id WHERE player.username = '$USERNAME'")"
EGG_ID="$(grep -oE '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}' <<<"$EGG_RESULT" | head -n 1)"
if [[ -z "$EGG_ID" ]]; then
  printf '%s\n' 'Unable to resolve the migration fixture Egg.' >&2
  exit 1
fi
EGG_ARG="$(uuid_call_arg "$EGG_ID")"
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" acknowledge_egg "$EGG_ARG"
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" hatch_egg "$EGG_ARG"

PET_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT pet.id FROM pet JOIN player ON pet.player_id = player.id WHERE player.username = '$USERNAME'")"
PET_ID="$(grep -oE '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}' <<<"$PET_RESULT" | head -n 1)"
if [[ -z "$PET_ID" ]]; then
  printf '%s\n' 'Unable to resolve the migration fixture partner.' >&2
  exit 1
fi
PET_ARG="$(uuid_call_arg "$PET_ID")"
EVOLVE_COMMAND_ID="$(cat /proc/sys/kernel/random/uuid)"
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  evolve_partner "$EVOLVE_COMMAND_ID" "$PET_ARG" route.blinkseed.pollen

BASELINE_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT player.username, pet.id, pet.origin_egg_id, pet.species_key, pet.stage FROM player JOIN pet ON player.id = pet.player_id WHERE player.username = '$USERNAME'")"
printf '%s\n' "$BASELINE_RESULT"
grep -q "$PET_ID" <<<"$BASELINE_RESULT"
grep -q "$EGG_ID" <<<"$BASELINE_RESULT"
grep -q '"species.pollen"' <<<"$BASELINE_RESULT"

BASELINE_INSTANCE_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT random_event_instance.id, random_event_instance.event_key, random_event_instance.status FROM random_event_instance JOIN player ON random_event_instance.player_id = player.id WHERE player.username = '$USERNAME'")"
printf '%s\n' "$BASELINE_INSTANCE_RESULT"
grep -q '"event.pollen.repeated_reply"' <<<"$BASELINE_INSTANCE_RESULT"
grep -q '"offered"' <<<"$BASELINE_INSTANCE_RESULT"
INSTANCE_ID="$(grep -oE '"[^"]+:random_event:[0-9]+"' <<<"$BASELINE_INSTANCE_RESULT" | head -n 1 | tr -d '"')"
if [[ -z "$INSTANCE_ID" ]]; then
  printf '%s\n' 'Unable to resolve the schema-10 event instance.' >&2
  exit 1
fi

BASELINE_OUTCOME_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT COUNT(*) AS outcome_count FROM random_event_instance_outcome WHERE instance_id = '$INSTANCE_ID'")"
printf '%s\n' "$BASELINE_OUTCOME_COUNT"
grep -Eq '^[[:space:]]*6[[:space:]]*$' <<<"$(tail -n 1 <<<"$BASELINE_OUTCOME_COUNT")"

spacetime publish \
  --no-config \
  --server "$SERVER" \
  --module-path modules/game \
  --delete-data=never \
  --yes \
  "$DATABASE"

# Existing Pollen starts a fresh care-call schedule on its first schema-11 reconnect.
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  development_ping "cinderlyn-migration-backfill-$USERNAME"

MIGRATED_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT player.username, pet.id, pet.origin_egg_id, pet.species_key, pet.stage FROM player JOIN pet ON player.id = pet.player_id WHERE player.username = '$USERNAME'")"
printf '%s\n' "$MIGRATED_RESULT"
grep -q "$PET_ID" <<<"$MIGRATED_RESULT"
grep -q "$EGG_ID" <<<"$MIGRATED_RESULT"
grep -q '"species.pollen"' <<<"$MIGRATED_RESULT"

MIGRATED_INSTANCE_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT id, event_key, status FROM random_event_instance WHERE id = '$INSTANCE_ID'")"
printf '%s\n' "$MIGRATED_INSTANCE_RESULT"
grep -q '"event.pollen.repeated_reply"' <<<"$MIGRATED_INSTANCE_RESULT"
grep -q '"offered"' <<<"$MIGRATED_INSTANCE_RESULT"

MIGRATED_OUTCOME_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT COUNT(*) AS outcome_count FROM random_event_instance_outcome WHERE instance_id = '$INSTANCE_ID'")"
printf '%s\n' "$MIGRATED_OUTCOME_COUNT"
grep -Eq '^[[:space:]]*6[[:space:]]*$' <<<"$(tail -n 1 <<<"$MIGRATED_OUTCOME_COUNT")"

CARE_CALL_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT partner_care_call.call_key, partner_care_call.status, partner_care_call.source, partner_care_call.resolution_command_id, partner_care_call.can_generate_care_mistake FROM partner_care_call JOIN player ON partner_care_call.player_id = player.id WHERE player.username = '$USERNAME'")"
printf '%s\n' "$CARE_CALL_RESULT"
grep -q '"care_call.pollen.first_reply"' <<<"$CARE_CALL_RESULT"
grep -q '"care_call.pollen.followup_reply"' <<<"$CARE_CALL_RESULT"
grep -q '"offered"' <<<"$CARE_CALL_RESULT"
grep -q '"scheduled"' <<<"$CARE_CALL_RESULT"
if [[ "$(grep -c '"migration_backfill"' <<<"$CARE_CALL_RESULT")" -ne 2 ]]; then
  printf '%s\n' 'Migrated Pollen calls were not anchored to the reconnect boundary.' >&2
  exit 1
fi
if grep -q '"expired"\|"resolved"' <<<"$CARE_CALL_RESULT"; then
  printf '%s\n' 'Migration retroactively expired or resolved a Pollen care call.' >&2
  exit 1
fi
if grep -q 'some =' <<<"$CARE_CALL_RESULT"; then
  printf '%s\n' 'Migration unexpectedly assigned a care-call resolution command.' >&2
  exit 1
fi
if [[ "$(grep -c 'false' <<<"$CARE_CALL_RESULT")" -ne 2 ]]; then
  printf '%s\n' 'Migrated gentle care calls could create a care mistake.' >&2
  exit 1
fi

CARE_CALL_BOND_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT COUNT(*) AS event_count FROM partner_bond_event JOIN player ON partner_bond_event.player_id = player.id WHERE player.username = '$USERNAME' AND partner_bond_event.event_key = 'bond.care_call.timely_response'")"
printf '%s\n' "$CARE_CALL_BOND_COUNT"
grep -Eq '^[[:space:]]*0[[:space:]]*$' <<<"$(tail -n 1 <<<"$CARE_CALL_BOND_COUNT")"

READINESS_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT resonance_state, resonance_ready, resolved_care_calls, total_care_calls FROM my_pollen_cinderlyn_readiness')"
printf '%s\n' "$READINESS_RESULT"
grep -q '"forming"' <<<"$READINESS_RESULT"
grep -q 'false' <<<"$READINESS_RESULT"
grep -Eq '[|[:space:]]0[[:space:]]*\|[[:space:]]2[[:space:]]*$' <<<"$READINESS_RESULT"

MODULE_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT module_version, schema_version FROM module_info')"
printf '%s\n' "$MODULE_RESULT"
grep -q '"0.11.0-cinderlyn-readiness"' <<<"$MODULE_RESULT"
grep -Eq '[|[:space:]]11[[:space:]]*$' <<<"$MODULE_RESULT"

printf '%s\n' 'Schema 10 to 11 preserved Pollen and event snapshots while creating a fresh non-retroactive care-call schedule.'
