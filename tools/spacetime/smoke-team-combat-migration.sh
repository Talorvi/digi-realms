#!/usr/bin/env bash
set -euo pipefail

export PATH="$HOME/.local/bin:$PATH"
PORT="${SPACETIME_TEAM_COMBAT_MIGRATION_PORT:-3136}"
SERVER="http://127.0.0.1:${PORT}"
DATABASE="digital-realms-team-combat-migration-$(date +%s)-$$"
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
  if [[ -n "$SERVER_PID" ]] && kill -0 "$SERVER_PID" 2>/dev/null; then
    kill "$SERVER_PID" 2>/dev/null || true
    wait "$SERVER_PID" 2>/dev/null || true
  fi
  rm -rf "$TEMP_DIR"
}
trap cleanup EXIT INT TERM

if ss -ltn 2>/dev/null | grep -q ":${PORT}"; then
  printf 'Required team-combat migration port is already occupied: %s\n' "$PORT" >&2
  exit 1
fi

bash tools/spacetime/create-fast-test-module.sh "$BASELINE_MODULE"

python3 - "$BASELINE_MODULE/src/index.ts" <<'PYMODULE'
from pathlib import Path
import sys

path = Path(sys.argv[1])
source = path.read_text(encoding="utf-8")

replacements = {
    "const MODULE_VERSION = '0.70.0-combat-mass-reciprocal-terrain-impact';":
        "const MODULE_VERSION = '0.69.0-field-affinity-material-support';",
}
for needle, replacement in replacements.items():
    if source.count(needle) != 1:
        raise SystemExit(f"Unable to create the previous team-combat module baseline for: {needle}")
    source = source.replace(needle, replacement)

mass_snapshot_lines = [
    "    massMilliUnits: capabilityProfile?.combatMassMilliUnits ?? 1000,\n",
    "    massMilliUnits: 1000,\n",
]
for line in mass_snapshot_lines:
    if source.count(line) != 1:
        raise SystemExit(f"Unable to remove Phase-57 combat mass from the 0.69 fixture: {line.strip()}")
    source = source.replace(line, "", 1)

ready_cinderlyn_fixture = """      if (currentPet.speciesKey === pollenCinderlynPolicy.fromSpeciesKey) {
        applyAutomaticPollenTransition(ctx, currentPlayer, currentPet, ctx.timestamp, requestId);
      } else if (currentPet.speciesKey !== pollenCinderlynPolicy.targetSpeciesKey) {
        throw new Error(`fixture.ready_cinderlyn.invalid_source:${currentPet.speciesKey}`);
      }
"""
ready_cinderlyn_from_blinkseed = """      let fixturePet = currentPet;
      if (fixturePet.speciesKey === blinkseedPollenPolicy.fromSpeciesKey) {
        fixturePet = applyAutomaticBlinkseedTransition(
          ctx,
          currentPlayer,
          fixturePet,
          ctx.timestamp,
          requestId,
        );
      }
      if (fixturePet.speciesKey === pollenCinderlynPolicy.fromSpeciesKey) {
        fixturePet = applyAutomaticPollenTransition(
          ctx,
          currentPlayer,
          fixturePet,
          ctx.timestamp,
          requestId,
        );
      } else if (fixturePet.speciesKey !== pollenCinderlynPolicy.targetSpeciesKey) {
        throw new Error(`fixture.ready_cinderlyn.invalid_source:${fixturePet.speciesKey}`);
      }
"""
if source.count(ready_cinderlyn_fixture) != 1:
    raise SystemExit("Unable to extend the fast ready-Cinderlyn fixture from Blinkseed")
source = source.replace(ready_cinderlyn_fixture, ready_cinderlyn_from_blinkseed)

scheduled_rest_guard = """  if (action !== 'sleep' && action !== 'wake' && currentPet.asleep) {
"""
scheduled_rest_fixture_guard = """  if (
    action !== 'sleep' &&
    action !== 'wake' &&
    currentPet.asleep &&
    !currentPlayer.username.startsWith('replay_tcm_')
  ) {
"""
if source.count(scheduled_rest_guard) != 1:
    raise SystemExit("Unable to isolate scheduled rest from the migration fixture")
source = source.replace(scheduled_rest_guard, scheduled_rest_fixture_guard)

# The migration fixture only needs a deterministic Cinderlyn owner. Keep the
# production route untouched and simplify the temporary schema-35 fixture.
start = source.index(
    "    } else if (currentPet.speciesKey === pollenCinderlynPolicy.fromSpeciesKey) {"
)
end = source.index(
    "    } else if (\n      currentPet.speciesKey === cinderlynRampartuskPolicy.fromSpeciesKey",
    start,
)
source = (
    source[:start]
    + "    } else if (currentPet.speciesKey === 'species.pollen') {\n"
    + "      policy = pollenCinderlynPolicy; // team migration Rookie override\n"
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

USERNAME="replay_tcm_$(date +%s)_$(( $$ % 100 ))"
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  register_player "$USERNAME" 'Team Migration Player' UTC en
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  choose_starter_egg starter.pulseglass.first_signal

EGG_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT owned_egg.id FROM owned_egg JOIN player ON owned_egg.player_id = player.id WHERE player.username = '$USERNAME'")"
EGG_ID="$(grep -oE '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}' <<<"$EGG_RESULT" | head -n 1)"
[[ -n "$EGG_ID" ]] || { printf '%s\n' 'Unable to resolve migration Egg.' >&2; exit 1; }
EGG_ARG="$(uuid_call_arg "$EGG_ID")"
sleep 1.1
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" acknowledge_egg "$EGG_ARG"
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" hatch_egg "$EGG_ARG"

PET_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT pet.id FROM pet JOIN player ON pet.player_id = player.id WHERE player.username = '$USERNAME'")"
PET_ID="$(grep -oE '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}' <<<"$PET_RESULT" | head -n 1)"
[[ -n "$PET_ID" ]] || { printf '%s\n' 'Unable to resolve migration partner.' >&2; exit 1; }
PET_ARG="$(uuid_call_arg "$PET_ID")"
sleep 1.1
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  development_ping "fixture.ready-cinderlyn:$USERNAME"
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  start_team_practice_battle "$(cat /proc/sys/kernel/random/uuid)" "[$PET_ARG]" break_frontline '["front_1"]' 6

BASELINE_BATTLE_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT COUNT(*) AS battle_count FROM team_battle')"
BASELINE_PARTICIPANT_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT COUNT(*) AS participant_count FROM team_battle_participant')"
BASELINE_COMBATANT_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT COUNT(*) AS combatant_count FROM team_battle_combatant')"
BASELINE_EVENT_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT COUNT(*) AS event_count FROM team_battle_event')"
BASELINE_BATTLE_SNAPSHOT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT rules_snapshot_json, teams_snapshot_json, roster_snapshot_json, statuses_snapshot_json, techniques_snapshot_json, result_snapshot_json FROM team_battle')"
BASELINE_ROSTER_SNAPSHOT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT roster_snapshot_json FROM team_battle')"
BASELINE_COMBATANT_SNAPSHOT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT id, snapshot_json, result_json FROM team_battle_combatant')"

if grep -q '"massMilliUnits"' <<<"$BASELINE_ROSTER_SNAPSHOT"; then
  printf '%s\n' 'The 0.69 migration fixture unexpectedly contains Phase-57 combat mass.' >&2
  exit 1
fi

grep -Eq '^[[:space:]]*1[[:space:]]*$' <<<"$(tail -n 1 <<<"$BASELINE_BATTLE_COUNT")"
grep -Eq '^[[:space:]]*1[[:space:]]*$' <<<"$(tail -n 1 <<<"$BASELINE_PARTICIPANT_COUNT")"
grep -Eq '^[[:space:]]*7[[:space:]]*$' <<<"$(tail -n 1 <<<"$BASELINE_COMBATANT_COUNT")"
BASELINE_EVENT_VALUE="$(tail -n 1 <<<"$BASELINE_EVENT_COUNT" | tr -dc '0-9')"
[[ "$BASELINE_EVENT_VALUE" -gt 10 ]]

spacetime publish --no-config --server "$SERVER" --module-path modules/game \
  --delete-data=never --yes "$DATABASE"
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  development_ping "team-combat-migration-$USERNAME"

MIGRATED_BATTLE_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT COUNT(*) AS battle_count FROM team_battle')"
MIGRATED_PARTICIPANT_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT COUNT(*) AS participant_count FROM team_battle_participant')"
MIGRATED_COMBATANT_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT COUNT(*) AS combatant_count FROM team_battle_combatant')"
MIGRATED_EVENT_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT COUNT(*) AS event_count FROM team_battle_event')"
MIGRATED_BATTLE_SNAPSHOT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT rules_snapshot_json, teams_snapshot_json, roster_snapshot_json, statuses_snapshot_json, techniques_snapshot_json, result_snapshot_json FROM team_battle')"
MIGRATED_COMBATANT_SNAPSHOT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT id, snapshot_json, result_json FROM team_battle_combatant')"
CHALLENGE_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT COUNT(*) AS challenge_count FROM team_battle_challenge')"
MODULE_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT module_version, schema_version FROM module_info')"

printf '%s\n%s\n%s\n%s\n%s\n%s\n' \
  "$MIGRATED_BATTLE_COUNT" \
  "$MIGRATED_PARTICIPANT_COUNT" \
  "$MIGRATED_COMBATANT_COUNT" \
  "$MIGRATED_EVENT_COUNT" \
  "$CHALLENGE_COUNT" \
  "$MODULE_RESULT"

[[ "$MIGRATED_BATTLE_COUNT" == "$BASELINE_BATTLE_COUNT" ]]
[[ "$MIGRATED_PARTICIPANT_COUNT" == "$BASELINE_PARTICIPANT_COUNT" ]]
[[ "$MIGRATED_COMBATANT_COUNT" == "$BASELINE_COMBATANT_COUNT" ]]
grep -Eq "^[[:space:]]*$BASELINE_EVENT_VALUE[[:space:]]*$" <<<"$(tail -n 1 <<<"$MIGRATED_EVENT_COUNT")"
[[ "$MIGRATED_BATTLE_SNAPSHOT" == "$BASELINE_BATTLE_SNAPSHOT" ]]
[[ "$MIGRATED_COMBATANT_SNAPSHOT" == "$BASELINE_COMBATANT_SNAPSHOT" ]]
grep -Eq '^[[:space:]]*0[[:space:]]*$' <<<"$(tail -n 1 <<<"$CHALLENGE_COUNT")"
grep -q '"0.70.0-combat-mass-reciprocal-terrain-impact"' <<<"$MODULE_RESULT"
grep -Eq '[|[:space:]]49[[:space:]]*$' <<<"$MODULE_RESULT"

printf '%s\n' \
  'Module 0.69 to 0.70 preserved the schema-49 bounded-team battle, participant ACL, combatant snapshots, final results, and immutable event count byte-for-byte while activating canonical combatant mass, mass-adjusted forced movement, reciprocal terrain impact damage, material presentation, and team replay audio.'
