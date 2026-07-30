#!/usr/bin/env bash
set -euo pipefail

export PATH="$HOME/.local/bin:$PATH"
PORT="${SPACETIME_BATTLE_RECORD_MIGRATION_PORT:-3144}"
SERVER="http://127.0.0.1:${PORT}"
DATABASE="digital-realms-battle-record-migration-$(date +%s)-$$"
BASELINE_COMMIT="${SPACETIME_BATTLE_RECORD_BASELINE_COMMIT:-0b0396c}"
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
    printf '%s\n' '--- Partner battle-record migration log ---' >&2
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
  printf 'Battle-record migration baseline commit is unavailable: %s\n' "$BASELINE_COMMIT" >&2
  exit 1
}
if ss -ltn 2>/dev/null | grep -q ":${PORT}"; then
  printf 'Required battle-record migration port is occupied: %s\n' "$PORT" >&2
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
replacements = {
    "pulseglassHatchPolicy.minimumElapsedSeconds,":
        "0, // battle-record migration incubation override",
    "evaluationAfterSeconds: form.evaluationAfterSeconds,":
        "evaluationAfterSeconds: form.sourceSpeciesKey === blinkseedPollenPolicy.fromSpeciesKey ? 1 : form.sourceSpeciesKey === pollenCinderlynPolicy.fromSpeciesKey ? 1 : 60, // battle-record migration growth override",
    "return evaluateEvolutionRequirements(blinkseedPollenRequirementSet, {": """return evaluateEvolutionRequirements(
    {
      ...blinkseedPollenRequirementSet,
      hardGates: blinkseedPollenRequirementSet.hardGates.map((gate) =>
        gate.id === 'minimum_stage_elapsed_time'
          ? { ...gate, condition: { ...gate.condition, value: 1 } }
          : gate,
      ),
    },
    {""",
    "pollenCinderlynPolicy.minimumStageElapsedSeconds - growthSecondsDelta,":
        "1, // battle-record migration Rookie maturity override",
    "nowMilliseconds === null\n      ? pollenCinderlynPolicy.minimumStageElapsedSeconds\n      : Math.floor((nowMilliseconds - Number(enteredAt.toMillis()) - frozenMilliseconds) / 1000) +\n          growthSecondsDelta,":
        "pollenCinderlynPolicy.minimumStageElapsedSeconds, // battle-record migration authoritative Rookie maturity",
}
for needle, replacement in replacements.items():
    if source.count(needle) != 1:
        raise SystemExit(f"Unable to apply schema-40 battle-record migration override for: {needle}")
    source = source.replace(needle, replacement)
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
USERNAME="brm_$(date +%s)_$(( $$ % 1000 ))"
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  register_player "$USERNAME" 'Battle Migration' UTC en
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

for _ in {1..80}; do
  ROOKIE_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
    "SELECT species_key, stage FROM pet WHERE id = '$PET_ID'")"
  grep -q '"Rookie"' <<<"$ROOKIE_RESULT" && break
  sleep 0.25
done
printf '%s\n' "$ROOKIE_RESULT"
grep -q '"Rookie"' <<<"$ROOKIE_RESULT"

spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  start_practice_battle "$(cat /proc/sys/kernel/random/uuid)" encounter.practice.signal_droid
BASELINE_BATTLE_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT id, winner_side FROM practice_battle WHERE pet_id = '$PET_ID'")"
printf '%s\n' "$BASELINE_BATTLE_RESULT"
grep -q 'practice' <<<"$BASELINE_BATTLE_RESULT"

spacetime publish --no-config --server "$SERVER" --module-path modules/game \
  --delete-data=never --yes "$DATABASE"
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  development_ping "battle-record-migration-$USERNAME"

MODULE_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT module_version, schema_version FROM module_info')"
RECORD_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT form_sequence, current_form_battles, lifetime_battles FROM partner_battle_record WHERE pet_id = '$PET_ID'")"
EVENT_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT battle_kind, outcome, form_sequence FROM partner_battle_record_event WHERE pet_id = '$PET_ID'")"
printf '%s\n%s\n%s\n' "$MODULE_RESULT" "$RECORD_RESULT" "$EVENT_RESULT"
grep -q '"0.42.0-automatic-ultimate-evolution"' <<<"$MODULE_RESULT"
grep -Eq '[|[:space:]]42[[:space:]]*$' <<<"$MODULE_RESULT"
grep -Eq '[|[:space:]]2[[:space:]]*\|[[:space:]]*1[[:space:]]*\|[[:space:]]*1[[:space:]]*$' <<<"$RECORD_RESULT"
[[ "$(grep -c '"practice"' <<<"$EVENT_RESULT")" -eq 1 ]]
[[ "$(grep -cE '"win"|"loss"|"draw"' <<<"$EVENT_RESULT")" -eq 1 ]]

printf '%s\n' \
  'Schema 40 to 42 preserved the partner and reconstructed its current-form and lifetime battle record from the immutable practice battle.'
