#!/usr/bin/env bash
set -euo pipefail

export PATH="$HOME/.local/bin:$PATH"
PORT="${SPACETIME_CHAMPION_MIGRATION_PORT:-3115}"
SERVER="http://127.0.0.1:${PORT}"
DATABASE="digital-realms-champion-migration-$(date +%s)-$$"
BASELINE_COMMIT="${SPACETIME_CHAMPION_BASELINE_COMMIT:-91de741}"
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

USERNAME="champ_$(date +%s)_$(( $$ % 100 ))"
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  register_player "$USERNAME" 'Champion Migration' UTC en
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

snapshot_private_state() {
  spacetime sql --no-config --server "$SERVER" "$DATABASE" \
    "SELECT species_key, stage, status FROM pet WHERE id = '$PET_ID'" | tail -n 1
  spacetime sql --no-config --server "$SERVER" "$DATABASE" \
    "SELECT COUNT(*) AS form_count FROM pet_form_history WHERE pet_id = '$PET_ID'" | tail -n 1
  spacetime sql --no-config --server "$SERVER" "$DATABASE" \
    "SELECT active_partner.pet_id FROM active_partner JOIN player ON active_partner.player_id = player.id WHERE player.username = '$USERNAME'" | tail -n 1
  spacetime sql --no-config --server "$SERVER" "$DATABASE" \
    "SELECT revision, experience, level FROM partner_progression_state WHERE pet_id = '$PET_ID'" | tail -n 1
  spacetime sql --no-config --server "$SERVER" "$DATABASE" \
    "SELECT status, revision FROM partner_health_state WHERE pet_id = '$PET_ID'" | tail -n 1
  spacetime sql --no-config --server "$SERVER" "$DATABASE" \
    "SELECT revision, slot_one, slot_two FROM partner_combat_loadout WHERE pet_id = '$PET_ID'" | tail -n 1
  spacetime sql --no-config --server "$SERVER" "$DATABASE" \
    "SELECT frozen_at, accumulated_frozen_milliseconds, form_sequence, frozen_milliseconds_at_form_start FROM partner_time_freeze WHERE pet_id = '$PET_ID'" | tail -n 1
  spacetime sql --no-config --server "$SERVER" "$DATABASE" \
    "SELECT COUNT(*) AS grant_count FROM player_library_milestone_grant JOIN player ON player_library_milestone_grant.player_id = player.id WHERE player.username = '$USERNAME'" | tail -n 1
}

BASELINE_SNAPSHOT="$(snapshot_private_state)"
printf '%s\n' "$BASELINE_SNAPSHOT"
grep -q '"species.cinderlyn"' <<<"$(sed -n '1p' <<<"$BASELINE_SNAPSHOT")"
grep -q '"Rookie"' <<<"$(sed -n '1p' <<<"$BASELINE_SNAPSHOT")"
grep -Eq '^[[:space:]]*3[[:space:]]*$' <<<"$(sed -n '2p' <<<"$BASELINE_SNAPSHOT")"
grep -Eq '^[[:space:]]*0[[:space:]]*\|[[:space:]]*0[[:space:]]*\|[[:space:]]*1[[:space:]]*$' \
  <<<"$(sed -n '4p' <<<"$BASELINE_SNAPSHOT")"
grep -q '"healthy"' <<<"$(sed -n '5p' <<<"$BASELINE_SNAPSHOT")"
grep -q '"technique.cinderlyn.ember_packet"' <<<"$(sed -n '6p' <<<"$BASELINE_SNAPSHOT")"
grep -Eq '^[[:space:]]*1[[:space:]]*$' <<<"$(sed -n '8p' <<<"$BASELINE_SNAPSHOT")"

spacetime publish --no-config --server "$SERVER" --module-path modules/game \
  --delete-data=never --yes "$DATABASE"

MIGRATED_SNAPSHOT="$(snapshot_private_state)"
printf '%s\n' "$MIGRATED_SNAPSHOT"
if [[ "$MIGRATED_SNAPSHOT" != "$BASELINE_SNAPSHOT" ]]; then
  printf '%s\n' 'Schema 20 changed historical Cinderlyn gameplay or library state.' >&2
  exit 1
fi

DECISION_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT COUNT(*) AS decision_count FROM partner_evolution_decision WHERE pet_id = '$PET_ID'")"
RAMPARTUSK_FORM_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT COUNT(*) AS rampartusk_form_count FROM pet_form_history WHERE pet_id = '$PET_ID' AND species_key = 'species.rampartusk'")"
printf '%s\n%s\n' "$DECISION_COUNT" "$RAMPARTUSK_FORM_COUNT"
grep -Eq '^[[:space:]]*0[[:space:]]*$' <<<"$(tail -n 1 <<<"$DECISION_COUNT")"
grep -Eq '^[[:space:]]*0[[:space:]]*$' <<<"$(tail -n 1 <<<"$RAMPARTUSK_FORM_COUNT")"

spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  development_ping "champion-migration-$USERNAME"
MODULE_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT module_version, schema_version FROM module_info')"
printf '%s\n' "$MODULE_RESULT"
grep -q '"0.20.0-first-champion-evolution"' <<<"$MODULE_RESULT"
grep -Eq '[|[:space:]]20[[:space:]]*$' <<<"$MODULE_RESULT"

printf '%s\n' 'Schema 19 to 20 preserved historical Cinderlyn state and created no retrospective Champion decision or form.'
