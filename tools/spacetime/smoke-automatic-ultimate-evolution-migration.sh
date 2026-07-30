#!/usr/bin/env bash
set -euo pipefail

export PATH="$HOME/.local/bin:$PATH"
PORT="${SPACETIME_AUTOMATIC_ULTIMATE_MIGRATION_PORT:-3145}"
SERVER="http://127.0.0.1:${PORT}"
DATABASE="digital-realms-automatic-ultimate-migration-$(date +%s)-$$"
BASELINE_COMMIT="${SPACETIME_AUTOMATIC_ULTIMATE_BASELINE_COMMIT:-9f1cd94}"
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
    printf '%s\n' '--- Automatic Ultimate migration log ---' >&2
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
  printf 'Automatic Ultimate migration baseline commit is unavailable: %s\n' "$BASELINE_COMMIT" >&2
  exit 1
}
if ss -ltn 2>/dev/null | grep -q ":${PORT}"; then
  printf 'Required automatic Ultimate migration port is occupied: %s\n' "$PORT" >&2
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
        "0, // automatic Ultimate migration incubation override",
    "evaluationAfterSeconds: form.evaluationAfterSeconds,":
        "evaluationAfterSeconds: 1, // automatic Ultimate migration growth override",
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
}
for needle, replacement in replacements.items():
    if source.count(needle) != 1:
        raise SystemExit(f"Unable to apply schema-41 automatic Ultimate migration override for: {needle}")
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
USERNAME="aum_$(date +%s)_$(( $$ % 1000 ))"
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  register_player "$USERNAME" 'Ultimate Migration' UTC en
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

for _ in {1..160}; do
  CHAMPION_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
    "SELECT species_key, stage FROM pet WHERE id = '$PET_ID'")"
  grep -q '"Champion"' <<<"$CHAMPION_RESULT" && break
  sleep 0.25
done
printf '%s\n' "$CHAMPION_RESULT"
grep -q '"Champion"' <<<"$CHAMPION_RESULT"

BASELINE_CLOCK_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT state, natural_evolution_available, evaluation_due_at FROM partner_evolution_clock WHERE pet_id = '$PET_ID'")"
printf '%s\n' "$BASELINE_CLOCK_RESULT"
grep -q '"not_applicable"' <<<"$BASELINE_CLOCK_RESULT"

spacetime publish --no-config --server "$SERVER" --module-path modules/game \
  --delete-data=never --yes "$DATABASE"
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  development_ping "automatic-ultimate-migration-$USERNAME"

MODULE_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT module_version, schema_version FROM module_info')"
CLOCK_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT state, natural_evolution_available, evaluation_due_at, remaining_milliseconds FROM partner_evolution_clock WHERE pet_id = '$PET_ID'")"
RESULT_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT COUNT(*) AS result_count FROM partner_evolution_window_result WHERE pet_id = '$PET_ID' AND source_stage = 'Champion'")"
printf '%s\n%s\n%s\n' "$MODULE_RESULT" "$CLOCK_RESULT" "$RESULT_COUNT"
grep -q '"0.42.0-automatic-ultimate-evolution"' <<<"$MODULE_RESULT"
grep -Eq '[|[:space:]]42[[:space:]]*$' <<<"$MODULE_RESULT"
grep -q '"growing"' <<<"$CLOCK_RESULT"
grep -q 'true' <<<"$CLOCK_RESULT"
grep -q 'some' <<<"$CLOCK_RESULT"
grep -Eq '^[[:space:]]*0[[:space:]]*$' <<<"$(tail -n 1 <<<"$RESULT_COUNT")"

printf '%s\n' \
  'Schema 41 to 42 preserved the Champion and activated one grace-protected automatic Ultimate window without resolving it during migration.'
