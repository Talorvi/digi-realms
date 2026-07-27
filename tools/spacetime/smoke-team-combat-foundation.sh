#!/usr/bin/env bash
set -euo pipefail

export PATH="$HOME/.local/bin:$PATH"
SERVER="${SPACETIME_TEAM_COMBAT_SERVER:-maincloud}"
SERVER_URL="${SPACETIME_TEAM_COMBAT_SERVER_URL:-https://maincloud.spacetimedb.com}"
WEB_PORT="${SPACETIME_TEAM_COMBAT_WEB_PORT:-4299}"
WEB_SERVER="http://127.0.0.1:${WEB_PORT}"
PROFILE="${SPACETIME_TEAM_COMBAT_PROFILE:-both}"
DATABASE="digital-realms-team-combat-$(date +%s)-$$"
TEMP_DIR="$(mktemp -d)"
FAST_MODULE="$TEMP_DIR/game-module"
WEB_LOG="$TEMP_DIR/vite.log"
WEB_PID=""
DATABASE_CREATED="false"

cleanup() {
  if [[ -n "$WEB_PID" ]] && kill -0 "$WEB_PID" 2>/dev/null; then
    kill "$WEB_PID" 2>/dev/null || true
    wait "$WEB_PID" 2>/dev/null || true
  fi
  if [[ "$DATABASE_CREATED" == "true" ]]; then
    spacetime delete --no-config --server "$SERVER" --yes "$DATABASE" >/dev/null 2>&1 || true
  fi
  rm -rf "$TEMP_DIR"
}
trap cleanup EXIT INT TERM

sql() {
  local query="$1"
  local attempt
  for attempt in 1 2 3; do
    if timeout 90s spacetime sql --no-config --server "$SERVER" "$DATABASE" "$query"; then
      return 0
    fi
    if [[ "$attempt" -lt 3 ]]; then sleep 2; fi
  done
  printf 'SpaceTimeDB SQL query failed after three attempts: %s\n' "$query" >&2
  return 1
}

if ! spacetime login show >/dev/null 2>&1; then
  printf '%s\n' 'Team-combat smoke requires an authenticated SpaceTimeDB CLI identity.' >&2
  exit 1
fi
if ss -ltn 2>/dev/null | grep -q ":${WEB_PORT}"; then
  printf 'Required team-combat web port is already occupied: %s\n' "$WEB_PORT" >&2
  exit 1
fi
if [[ "$PROFILE" != "desktop" && "$PROFILE" != "mobile" && "$PROFILE" != "both" ]]; then
  printf 'Unsupported team-combat profile: %s\n' "$PROFILE" >&2
  exit 1
fi

bash tools/spacetime/create-fast-test-module.sh "$FAST_MODULE"
spacetime publish \
  --no-config \
  --server "$SERVER" \
  --module-path "$FAST_MODULE" \
  --delete-data=never \
  --yes \
  "$DATABASE"
DATABASE_CREATED="true"

pushd apps/web >/dev/null
VITE_DIGITAL_REALMS_ENV=staging \
VITE_LOG_LEVEL=info \
VITE_SPACETIME_SERVER_URL="$SERVER_URL" \
VITE_SPACETIME_DATABASE="$DATABASE" \
VITE_CONTENT_RELEASE=team-combat-foundation \
VITE_RULESET_VERSION=combat-team-effects-1 \
VITE_OIDC_ISSUER='' \
VITE_OIDC_CLIENT_ID='' \
  node_modules/.bin/vite \
    --mode local-development \
    --host 127.0.0.1 \
    --port "$WEB_PORT" \
    --strictPort >"$WEB_LOG" 2>&1 &
WEB_PID=$!
popd >/dev/null

for _ in {1..120}; do
  if curl --silent --fail --connect-timeout 1 --max-time 2 "$WEB_SERVER/battle" >/dev/null 2>&1; then
    break
  fi
  if ! kill -0 "$WEB_PID" 2>/dev/null; then
    cat "$WEB_LOG" >&2
    exit 1
  fi
  sleep 0.25
done

run_profile() {
  local config="$1"
  PLAYWRIGHT_BASE_URL="$WEB_SERVER" \
    bash tools/playwright/run-e2e.sh \
    --config="$config" \
    apps/web/e2e-cross-stack/team-combat-foundation.spec.ts
}

if [[ "$PROFILE" == "desktop" || "$PROFILE" == "both" ]]; then
  run_profile playwright.cross-stack.config.ts
fi
if [[ "$PROFILE" == "mobile" || "$PROFILE" == "both" ]]; then
  run_profile playwright.cross-stack.mobile.config.ts
fi

EXPECTED_PROFILE_RUNS=1
if [[ "$PROFILE" == "both" ]]; then EXPECTED_PROFILE_RUNS=2; fi
EXPECTED_BATTLES=$((EXPECTED_PROFILE_RUNS * 2))
EXPECTED_PARTICIPANTS=$((EXPECTED_PROFILE_RUNS * 3))
EXPECTED_COMBATANTS=$((EXPECTED_PROFILE_RUNS * 9))
EXPECTED_CHALLENGES=$((EXPECTED_PROFILE_RUNS * 3))

BATTLE_COUNT="$(sql 'SELECT COUNT(*) AS team_battle_count FROM team_battle')"
BATTLE_PVE_COUNT="$(sql \
  "SELECT COUNT(*) AS pve_battle_count FROM team_battle WHERE mode = 'pve'")"
BATTLE_PVP_COUNT="$(sql \
  "SELECT COUNT(*) AS pvp_battle_count FROM team_battle WHERE mode = 'pvp'")"
BATTLE_PVE_SHAPE_COUNT="$(sql \
  "SELECT COUNT(*) AS pve_shape_count FROM team_battle WHERE mode = 'pve' AND alpha_combatant_count = 1 AND beta_combatant_count = 6")"
BATTLE_PVP_SHAPE_COUNT="$(sql \
  "SELECT COUNT(*) AS pvp_shape_count FROM team_battle WHERE mode = 'pvp' AND alpha_controller = 'player' AND beta_controller = 'player' AND alpha_combatant_count = 1 AND beta_combatant_count = 1")"
BATTLE_RESULT="$(sql \
  'SELECT mode, alpha_controller, beta_controller, alpha_combatant_count, beta_combatant_count, ruleset_version FROM team_battle')"
SNAPSHOT_RESULT="$(sql 'SELECT teams_snapshot_json, roster_snapshot_json FROM team_battle')"
PARTICIPANT_COUNT="$(sql 'SELECT COUNT(*) AS participant_count FROM team_battle_participant')"
COMBATANT_COUNT="$(sql 'SELECT COUNT(*) AS combatant_count FROM team_battle_combatant')"
COMBATANT_RESULT="$(sql \
  'SELECT side, controller, owner_id, combatant_id, pet_id, ordinal FROM team_battle_combatant')"
EVENT_RESULT="$(sql 'SELECT kind FROM team_battle_event')"
CHALLENGE_COUNT="$(sql 'SELECT COUNT(*) AS challenge_count FROM team_battle_challenge')"
DECLINED_CHALLENGE_COUNT="$(sql \
  "SELECT COUNT(*) AS declined_challenge_count FROM team_battle_challenge WHERE status = 'declined'")"
CANCELLED_CHALLENGE_COUNT="$(sql \
  "SELECT COUNT(*) AS cancelled_challenge_count FROM team_battle_challenge WHERE status = 'cancelled'")"
RESOLVED_CHALLENGE_COUNT="$(sql \
  "SELECT COUNT(*) AS resolved_challenge_count FROM team_battle_challenge WHERE status = 'resolved'")"
CHALLENGE_RESULT="$(sql \
  'SELECT status, challenger_username, opponent_username, challenger_combatant_count, opponent_combatant_count, battle_id FROM team_battle_challenge')"
V1_BATTLE_COUNT="$(sql 'SELECT COUNT(*) AS v1_battle_count FROM practice_battle')"
RICH_BATTLE_COUNT="$(sql 'SELECT COUNT(*) AS rich_battle_count FROM rich_practice_battle')"
LOADOUT_RESULT="$(sql 'SELECT revision, slot_one, slot_two, slot_three, slot_four FROM partner_combat_loadout')"
MODULE_RESULT="$(sql 'SELECT module_version, schema_version FROM module_info')"

printf '%s\n%s\n%s\n%s\n%s\n%s\n%s\n%s\n%s\n%s\n' \
  "$BATTLE_COUNT" \
  "$BATTLE_RESULT" \
  "$PARTICIPANT_COUNT" \
  "$COMBATANT_COUNT" \
  "$COMBATANT_RESULT" \
  "$CHALLENGE_COUNT" \
  "$CHALLENGE_RESULT" \
  "$V1_BATTLE_COUNT" \
  "$RICH_BATTLE_COUNT" \
  "$MODULE_RESULT"

grep -Eq "^[[:space:]]*${EXPECTED_BATTLES}[[:space:]]*$" <<<"$(tail -n 1 <<<"$BATTLE_COUNT")"
grep -Eq "^[[:space:]]*${EXPECTED_PARTICIPANTS}[[:space:]]*$" <<<"$(tail -n 1 <<<"$PARTICIPANT_COUNT")"
grep -Eq "^[[:space:]]*${EXPECTED_COMBATANTS}[[:space:]]*$" <<<"$(tail -n 1 <<<"$COMBATANT_COUNT")"
grep -Eq "^[[:space:]]*${EXPECTED_CHALLENGES}[[:space:]]*$" <<<"$(tail -n 1 <<<"$CHALLENGE_COUNT")"
grep -Eq "^[[:space:]]*${EXPECTED_PROFILE_RUNS}[[:space:]]*$" <<<"$(tail -n 1 <<<"$BATTLE_PVE_COUNT")"
grep -Eq "^[[:space:]]*${EXPECTED_PROFILE_RUNS}[[:space:]]*$" <<<"$(tail -n 1 <<<"$BATTLE_PVP_COUNT")"
grep -Eq "^[[:space:]]*${EXPECTED_PROFILE_RUNS}[[:space:]]*$" <<<"$(tail -n 1 <<<"$BATTLE_PVE_SHAPE_COUNT")"
grep -Eq "^[[:space:]]*${EXPECTED_PROFILE_RUNS}[[:space:]]*$" <<<"$(tail -n 1 <<<"$BATTLE_PVP_SHAPE_COUNT")"
grep -q '"controller":"player"' <<<"$SNAPSHOT_RESULT"
grep -q '"controller":"computer"' <<<"$SNAPSHOT_RESULT"
grep -q '"computer:signal_drone:06"' <<<"$SNAPSHOT_RESULT"
grep -q '"targetPreference":"highest_health"' <<<"$SNAPSHOT_RESULT"
grep -q '"targetPreference":"lowest_id"' <<<"$SNAPSHOT_RESULT"
grep -q '"target_roll"' <<<"$EVENT_RESULT"
grep -q '"battle_finished"' <<<"$EVENT_RESULT"
grep -q '"computer:signal_drone:06"' <<<"$COMBATANT_RESULT"
grep -Eq "^[[:space:]]*${EXPECTED_PROFILE_RUNS}[[:space:]]*$" <<<"$(tail -n 1 <<<"$DECLINED_CHALLENGE_COUNT")"
grep -Eq "^[[:space:]]*${EXPECTED_PROFILE_RUNS}[[:space:]]*$" <<<"$(tail -n 1 <<<"$CANCELLED_CHALLENGE_COUNT")"
grep -Eq "^[[:space:]]*${EXPECTED_PROFILE_RUNS}[[:space:]]*$" <<<"$(tail -n 1 <<<"$RESOLVED_CHALLENGE_COUNT")"
grep -Eq '^[[:space:]]*0[[:space:]]*$' <<<"$(tail -n 1 <<<"$V1_BATTLE_COUNT")"
grep -Eq '^[[:space:]]*0[[:space:]]*$' <<<"$(tail -n 1 <<<"$RICH_BATTLE_COUNT")"
if grep -Eq 'technique.shared.(body.tail_sweep|body.rallying_roar|ember.cinder_fan|current.riptide_arc|current.cooling_mist|gale.crosswind_barrage|gale.tailwind_path|stone.faultline_wave|resonance.resonant_wave|resonance.harmonic_lattice)' <<<"$LOADOUT_RESULT"; then
  printf '%s\n' 'A bounded-team technique was auto-equipped into the V1 loadout.' >&2
  exit 1
fi
grep -q '"0.36.1-team-target-preferences"' <<<"$MODULE_RESULT"
grep -Eq '[|[:space:]]36[[:space:]]*$' <<<"$MODULE_RESULT"

printf 'Team-combat foundation passed profile %s: persisted one-versus-six PvE, explicit decline/cancel/accept PvP consent, caller-scoped replay for both players, bounded roster ownership, and unchanged V1/G21 battle tables.\n' "$PROFILE"
