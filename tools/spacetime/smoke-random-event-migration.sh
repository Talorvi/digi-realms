#!/usr/bin/env bash
set -euo pipefail

export PATH="$HOME/.local/bin:$PATH"
PORT="${SPACETIME_RANDOM_EVENT_MIGRATION_PORT:-3105}"
SERVER="http://127.0.0.1:${PORT}"
DATABASE="digital-realms-event-migration-$(date +%s)-$$"
BASELINE_COMMIT="${SPACETIME_RANDOM_EVENT_BASELINE_COMMIT:-f031f0a}"
TEMP_DIR="$(mktemp -d)"
BASELINE_MODULE="$TEMP_DIR/schema-9-module"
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

USERNAME="migration_$(date +%s)_$(( $$ % 1000 ))"
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  register_player "$USERNAME" 'Migration Partner' UTC en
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
  "SELECT random_event_instance.id, random_event_instance.event_key, random_event_instance.shape, random_event_instance.status FROM random_event_instance JOIN player ON random_event_instance.player_id = player.id WHERE player.username = '$USERNAME'")"
printf '%s\n' "$BASELINE_INSTANCE_RESULT"
grep -q '"event.pollen.repeated_reply"' <<<"$BASELINE_INSTANCE_RESULT"
grep -q '"timed_choice"' <<<"$BASELINE_INSTANCE_RESULT"
grep -q '"offered"' <<<"$BASELINE_INSTANCE_RESULT"
INSTANCE_ID="$(grep -oE '"[^"]+:random_event:[0-9]+"' <<<"$BASELINE_INSTANCE_RESULT" | head -n 1 | tr -d '"')"
if [[ -z "$INSTANCE_ID" ]]; then
  printf '%s\n' 'Unable to resolve the schema-9 event instance.' >&2
  exit 1
fi

BASELINE_CHOICE_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT COUNT(*) AS choice_count FROM random_event_instance_choice WHERE instance_id = '$INSTANCE_ID'")"
printf '%s\n' "$BASELINE_CHOICE_COUNT"
grep -Eq '^[[:space:]]*2[[:space:]]*$' <<<"$(tail -n 1 <<<"$BASELINE_CHOICE_COUNT")"

spacetime publish \
  --no-config \
  --server "$SERVER" \
  --module-path modules/game \
  --delete-data=never \
  --yes \
  "$DATABASE"

# The same CLI identity reconnects. Schema 10 must preserve the schema-9
# pending instance and choices without inventing outcome snapshots for an event
# offered before the outcome contract existed.
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  development_ping "migration-backfill-$USERNAME"

MIGRATED_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT player.username, pet.id, pet.origin_egg_id, pet.species_key, pet.stage FROM player JOIN pet ON player.id = pet.player_id WHERE player.username = '$USERNAME'")"
printf '%s\n' "$MIGRATED_RESULT"
grep -q "$PET_ID" <<<"$MIGRATED_RESULT"
grep -q "$EGG_ID" <<<"$MIGRATED_RESULT"
grep -q '"species.pollen"' <<<"$MIGRATED_RESULT"

PROVENANCE_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT partner_provenance.pet_id, partner_provenance.origin_egg_id, partner_provenance.starter_key, partner_provenance.origin_line_key, partner_provenance.provenance_source, partner_provenance.content_release, partner_provenance.ruleset_version FROM partner_provenance JOIN player ON partner_provenance.player_id = player.id WHERE player.username = '$USERNAME'")"
printf '%s\n' "$PROVENANCE_RESULT"
grep -q "$PET_ID" <<<"$PROVENANCE_RESULT"
grep -q "$EGG_ID" <<<"$PROVENANCE_RESULT"
grep -q '"starter.pulseglass.first_signal"' <<<"$PROVENANCE_RESULT"
grep -q '"line.pulseglass"' <<<"$PROVENANCE_RESULT"
grep -q '"hatch"' <<<"$PROVENANCE_RESULT"
grep -q '"pulseglass-foundation-1"' <<<"$PROVENANCE_RESULT"

SELECTION_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT COUNT(*) AS selection_count FROM random_event_selection JOIN player ON random_event_selection.player_id = player.id WHERE player.username = '$USERNAME'")"
printf '%s\n' "$SELECTION_COUNT"
grep -Eq '^[[:space:]]*1[[:space:]]*$' <<<"$(tail -n 1 <<<"$SELECTION_COUNT")"

INSTANCE_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT COUNT(*) AS instance_count FROM random_event_instance JOIN player ON random_event_instance.player_id = player.id WHERE player.username = '$USERNAME'")"
printf '%s\n' "$INSTANCE_COUNT"
grep -Eq '^[[:space:]]*1[[:space:]]*$' <<<"$(tail -n 1 <<<"$INSTANCE_COUNT")"

MIGRATED_INSTANCE_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT id, event_key, shape, status FROM random_event_instance WHERE id = '$INSTANCE_ID'")"
printf '%s\n' "$MIGRATED_INSTANCE_RESULT"
grep -q '"event.pollen.repeated_reply"' <<<"$MIGRATED_INSTANCE_RESULT"
grep -q '"offered"' <<<"$MIGRATED_INSTANCE_RESULT"

MIGRATED_CHOICE_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT COUNT(*) AS choice_count FROM random_event_instance_choice WHERE instance_id = '$INSTANCE_ID'")"
printf '%s\n' "$MIGRATED_CHOICE_COUNT"
grep -Eq '^[[:space:]]*2[[:space:]]*$' <<<"$(tail -n 1 <<<"$MIGRATED_CHOICE_COUNT")"

OUTCOME_SNAPSHOT_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT COUNT(*) AS outcome_count FROM random_event_instance_outcome WHERE instance_id = '$INSTANCE_ID'")"
printf '%s\n' "$OUTCOME_SNAPSHOT_COUNT"
grep -Eq '^[[:space:]]*0[[:space:]]*$' <<<"$(tail -n 1 <<<"$OUTCOME_SNAPSHOT_COUNT")"

LEGACY_RESOLVE_COMMAND_ID="$(cat /proc/sys/kernel/random/uuid)"
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  resolve_random_event "$LEGACY_RESOLVE_COMMAND_ID" "$INSTANCE_ID" choice.pollen.compare

LEGACY_RESOLUTION_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT status, resolved_choice_key, resolution_source FROM random_event_instance WHERE id = '$INSTANCE_ID'")"
printf '%s\n' "$LEGACY_RESOLUTION_RESULT"
grep -q '"resolved"' <<<"$LEGACY_RESOLUTION_RESULT"
grep -q '"choice.pollen.compare"' <<<"$LEGACY_RESOLUTION_RESULT"
grep -q '"player"' <<<"$LEGACY_RESOLUTION_RESULT"

OUTCOME_EVIDENCE_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT COUNT(*) AS evidence_count FROM random_event_outcome_evidence WHERE instance_id = '$INSTANCE_ID'")"
printf '%s\n' "$OUTCOME_EVIDENCE_COUNT"
grep -Eq '^[[:space:]]*0[[:space:]]*$' <<<"$(tail -n 1 <<<"$OUTCOME_EVIDENCE_COUNT")"

MODULE_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT module_version, schema_version FROM module_info')"
printf '%s\n' "$MODULE_RESULT"
grep -q '"0.10.0-random-event-outcomes"' <<<"$MODULE_RESULT"
grep -Eq '[|[:space:]]10[[:space:]]*$' <<<"$MODULE_RESULT"

printf '%s\n' 'Schema 9 to 10 preserved the pending event and choices without retroactive outcome application.'
