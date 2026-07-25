#!/usr/bin/env bash
set -euo pipefail

export PATH="$HOME/.local/bin:$PATH"
PORT="${SPACETIME_PARTNER_LIBRARY_MIGRATION_PORT:-3114}"
SERVER="http://127.0.0.1:${PORT}"
DATABASE="digital-realms-library-migration-$(date +%s)-$$"
BASELINE_COMMIT="${SPACETIME_PARTNER_LIBRARY_BASELINE_COMMIT:-c1e19d0}"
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

USERNAME="library_$(date +%s)_$(( $$ % 100 ))"
spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  register_player "$USERNAME" 'Library Migration' UTC en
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
    "SELECT COUNT(*) AS pet_count FROM pet JOIN player ON pet.player_id = player.id WHERE player.username = '$USERNAME'" | tail -n 1
  spacetime sql --no-config --server "$SERVER" "$DATABASE" \
    "SELECT COUNT(*) AS egg_count FROM owned_egg JOIN player ON owned_egg.player_id = player.id WHERE player.username = '$USERNAME'" | tail -n 1
  spacetime sql --no-config --server "$SERVER" "$DATABASE" \
    "SELECT COUNT(*) AS form_count FROM pet_form_history WHERE pet_id = '$PET_ID'" | tail -n 1
  spacetime sql --no-config --server "$SERVER" "$DATABASE" \
    "SELECT species_key, stage, status FROM pet WHERE id = '$PET_ID'" | tail -n 1
  spacetime sql --no-config --server "$SERVER" "$DATABASE" \
    "SELECT active_partner.pet_id FROM active_partner JOIN player ON active_partner.player_id = player.id WHERE player.username = '$USERNAME'" | tail -n 1
}

BASELINE_SNAPSHOT="$(snapshot_private_state)"
printf '%s\n' "$BASELINE_SNAPSHOT"
grep -Eq '^[[:space:]]*1[[:space:]]*$' <<<"$(sed -n '1p' <<<"$BASELINE_SNAPSHOT")"
grep -Eq '^[[:space:]]*1[[:space:]]*$' <<<"$(sed -n '2p' <<<"$BASELINE_SNAPSHOT")"
grep -Eq '^[[:space:]]*3[[:space:]]*$' <<<"$(sed -n '3p' <<<"$BASELINE_SNAPSHOT")"
grep -q '"species.cinderlyn"' <<<"$(sed -n '4p' <<<"$BASELINE_SNAPSHOT")"

spacetime publish --no-config --server "$SERVER" --module-path modules/game \
  --delete-data=never --yes "$DATABASE"

MIGRATED_SNAPSHOT="$(snapshot_private_state)"
printf '%s\n' "$MIGRATED_SNAPSHOT"
if [[ "$MIGRATED_SNAPSHOT" != "$BASELINE_SNAPSHOT" ]]; then
  printf '%s\n' 'Schema 19 changed historical partner, Egg, form, or focus state.' >&2
  exit 1
fi

FREEZE_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT frozen_at, accumulated_frozen_milliseconds, frozen_milliseconds_at_form_start FROM partner_time_freeze WHERE pet_id = '$PET_ID'")"
GRANT_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT player_library_milestone_grant.milestone_key, player_library_milestone_grant.source_kind FROM player_library_milestone_grant JOIN player ON player_library_milestone_grant.player_id = player.id WHERE player.username = '$USERNAME'")"
REWARD_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT COUNT(*) AS reward_count FROM player_library_reward_claim JOIN player ON player_library_reward_claim.player_id = player.id WHERE player.username = '$USERNAME'")"
printf '%s\n%s\n%s\n' "$FREEZE_RESULT" "$GRANT_RESULT" "$REWARD_COUNT"
grep -Eq '^[[:space:]]*\(none = \(\)\)[[:space:]]*\|[[:space:]]*0[[:space:]]*\|[[:space:]]*0[[:space:]]*$' \
  <<<"$(tail -n 1 <<<"$FREEZE_RESULT")"
grep -q '"library_milestone.tutorial_complete"' <<<"$GRANT_RESULT"
grep -q '"tutorial_step"' <<<"$GRANT_RESULT"
grep -Eq '^[[:space:]]*0[[:space:]]*$' <<<"$(tail -n 1 <<<"$REWARD_COUNT")"

spacetime call --no-config --server "$SERVER" --yes "$DATABASE" \
  development_ping "library-migration-$USERNAME"
MODULE_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT module_version, schema_version FROM module_info')"
printf '%s\n' "$MODULE_RESULT"
grep -q '"0.19.0-partner-library-foundation"' <<<"$MODULE_RESULT"
grep -Eq '[|[:space:]]19[[:space:]]*$' <<<"$MODULE_RESULT"

printf '%s\n' 'Schema 18 to 19 preserved private state, added one neutral clock and one 2/8 tutorial grant, and created no reward or partner.'
