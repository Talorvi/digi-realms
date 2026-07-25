#!/usr/bin/env bash
set -euo pipefail

export PATH="$HOME/.local/bin:$PATH"
SERVER="${SPACETIME_SHARED_FAST_SERVER:-maincloud}"
SERVER_URL="${SPACETIME_SHARED_FAST_SERVER_URL:-https://maincloud.spacetimedb.com}"
WEB_PORT="${SPACETIME_SHARED_FAST_WEB_PORT:-4176}"
WEB_SERVER="http://127.0.0.1:${WEB_PORT}"
DATABASE="digital-realms-g3-fast-$(date +%s)-$$"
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

if ! spacetime login show >/dev/null 2>&1; then
  printf '%s\n' 'Shared fast G3 smoke requires an authenticated SpaceTimeDB CLI identity.' >&2
  exit 1
fi
if ss -ltn 2>/dev/null | grep -q ":${WEB_PORT}"; then
  printf 'Required shared-smoke web port is already occupied: %s\n' "$WEB_PORT" >&2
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
VITE_CONTENT_RELEASE=g3-fast-shared \
VITE_RULESET_VERSION=pulseglass-foundation-1 \
VITE_OIDC_ISSUER='' \
VITE_OIDC_CLIENT_ID='' \
  node_modules/.bin/vite \
    --mode local-development \
    --host 127.0.0.1 \
    --port "$WEB_PORT" >"$WEB_LOG" 2>&1 &
WEB_PID=$!
popd >/dev/null

for _ in {1..120}; do
  if curl --silent --fail --connect-timeout 1 --max-time 2 "$WEB_SERVER/habitat" >/dev/null 2>&1; then
    break
  fi
  if ! kill -0 "$WEB_PID" 2>/dev/null; then
    cat "$WEB_LOG" >&2
    exit 1
  fi
  sleep 0.25
done

PLAYWRIGHT_BASE_URL="$WEB_SERVER" \
  bash tools/playwright/run-e2e.sh \
  --config=playwright.cross-stack.config.ts \
  --grep='registers a private player|selects and preserves the positive Mirebit route'

PLAYWRIGHT_BASE_URL="$WEB_SERVER" \
  bash tools/playwright/run-e2e.sh \
  --config=playwright.cross-stack.mobile.config.ts \
  --grep='registers a private player|selects and preserves the positive Mirebit route'

CINDERLYN_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT COUNT(*) AS cinderlyn_count FROM pet_form_history WHERE species_key = 'species.cinderlyn'")"
MIREBIT_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT COUNT(*) AS mirebit_count FROM pet_form_history WHERE species_key = 'species.mirebit'")"
CARE_CALL_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT COUNT(*) AS care_call_count FROM partner_care_call')"
PRACTICE_BATTLE_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT COUNT(*) AS practice_battle_count FROM practice_battle')"
PRACTICE_EVENT_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT COUNT(*) AS practice_event_count FROM practice_battle_event')"
LOADOUT_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT COUNT(*) AS loadout_count FROM partner_combat_loadout')"
LOADOUT_REVISION_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT COUNT(*) AS loadout_revision_count FROM partner_combat_loadout WHERE revision = 2')"
TECHNIQUE_KNOWLEDGE_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT COUNT(*) AS technique_knowledge_count FROM partner_technique_knowledge')"
HEALTH_STATE_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT COUNT(*) AS health_state_count FROM partner_health_state')"
HEALTH_REVISION_THREE_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT COUNT(*) AS health_revision_three_count FROM partner_health_state WHERE status = 'healthy' AND revision = 3")"
HEALTH_EVENT_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT COUNT(*) AS health_event_count FROM partner_health_event')"
HEALTH_CALL_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT COUNT(*) AS health_call_count FROM partner_health_call WHERE status = 'resolved' AND can_generate_care_mistake = false")"
PROGRESSION_STATE_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT COUNT(*) AS progression_state_count FROM partner_progression_state WHERE revision = 1 AND experience = 300 AND level = 3')"
PROGRESSION_EVENT_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT COUNT(*) AS progression_event_count FROM partner_progression_event WHERE reward_key = 'progression_reward.practice.signal_calibration' AND experience_delta = 300")"
TECHNIQUE_UNLOCK_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT COUNT(*) AS technique_unlock_count FROM partner_technique_knowledge WHERE source = 'level_unlock'")"
PARTNER_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT COUNT(*) AS partner_count FROM pet WHERE status = 'active'")"
TIME_FREEZE_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT frozen_at FROM partner_time_freeze')"
TUTORIAL_GRANT_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT COUNT(*) AS tutorial_grant_count FROM player_library_milestone_grant WHERE milestone_key = 'library_milestone.tutorial_complete'")"
COMPANION_REWARD_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT COUNT(*) AS companion_reward_count FROM player_library_reward_claim WHERE reward_key = 'library_reward.tutorial_companion_egg'")"
COMPANION_PROVENANCE_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT COUNT(*) AS companion_provenance_count FROM partner_provenance WHERE provenance_source = 'tutorial_companion_hatch'")"
ACCUMULATED_FREEZE_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT COUNT(*) AS accumulated_freeze_count FROM partner_time_freeze WHERE accumulated_frozen_milliseconds >= 1000')"
printf '%s\n%s\n%s\n%s\n%s\n%s\n%s\n%s\n%s\n%s\n%s\n%s\n%s\n%s\n%s\n%s\n%s\n%s\n%s\n%s\n%s\n' \
  "$CINDERLYN_COUNT" \
  "$MIREBIT_COUNT" \
  "$CARE_CALL_COUNT" \
  "$PRACTICE_BATTLE_COUNT" \
  "$PRACTICE_EVENT_COUNT" \
  "$LOADOUT_COUNT" \
  "$LOADOUT_REVISION_COUNT" \
  "$TECHNIQUE_KNOWLEDGE_COUNT" \
  "$HEALTH_STATE_COUNT" \
  "$HEALTH_REVISION_THREE_COUNT" \
  "$HEALTH_EVENT_COUNT" \
  "$HEALTH_CALL_COUNT" \
  "$PROGRESSION_STATE_COUNT" \
  "$PROGRESSION_EVENT_COUNT" \
  "$TECHNIQUE_UNLOCK_COUNT" \
  "$PARTNER_COUNT" \
  "$TIME_FREEZE_RESULT" \
  "$TUTORIAL_GRANT_COUNT" \
  "$COMPANION_REWARD_COUNT" \
  "$COMPANION_PROVENANCE_COUNT" \
  "$ACCUMULATED_FREEZE_COUNT"
grep -Eq '^[[:space:]]*2[[:space:]]*$' <<<"$(tail -n 1 <<<"$CINDERLYN_COUNT")"
grep -Eq '^[[:space:]]*2[[:space:]]*$' <<<"$(tail -n 1 <<<"$MIREBIT_COUNT")"
grep -Eq '^[[:space:]]*8[[:space:]]*$' <<<"$(tail -n 1 <<<"$CARE_CALL_COUNT")"
grep -Eq '^[[:space:]]*4[[:space:]]*$' <<<"$(tail -n 1 <<<"$PRACTICE_BATTLE_COUNT")"
if [[ "$(tail -n 1 <<<"$PRACTICE_EVENT_COUNT" | tr -dc '0-9')" -le 4 ]]; then
  printf '%s\n' 'Shared practice battles did not persist complete event replays.' >&2
  exit 1
fi
grep -Eq '^[[:space:]]*4[[:space:]]*$' <<<"$(tail -n 1 <<<"$LOADOUT_COUNT")"
grep -Eq '^[[:space:]]*4[[:space:]]*$' <<<"$(tail -n 1 <<<"$LOADOUT_REVISION_COUNT")"
grep -Eq '^[[:space:]]*12[[:space:]]*$' <<<"$(tail -n 1 <<<"$TECHNIQUE_KNOWLEDGE_COUNT")"
grep -Eq '^[[:space:]]*6[[:space:]]*$' <<<"$(tail -n 1 <<<"$HEALTH_STATE_COUNT")"
grep -Eq '^[[:space:]]*2[[:space:]]*$' <<<"$(tail -n 1 <<<"$HEALTH_REVISION_THREE_COUNT")"
grep -Eq '^[[:space:]]*6[[:space:]]*$' <<<"$(tail -n 1 <<<"$HEALTH_EVENT_COUNT")"
grep -Eq '^[[:space:]]*2[[:space:]]*$' <<<"$(tail -n 1 <<<"$HEALTH_CALL_COUNT")"
grep -Eq '^[[:space:]]*4[[:space:]]*$' <<<"$(tail -n 1 <<<"$PROGRESSION_STATE_COUNT")"
grep -Eq '^[[:space:]]*4[[:space:]]*$' <<<"$(tail -n 1 <<<"$PROGRESSION_EVENT_COUNT")"
grep -Eq '^[[:space:]]*4[[:space:]]*$' <<<"$(tail -n 1 <<<"$TECHNIQUE_UNLOCK_COUNT")"
grep -Eq '^[[:space:]]*6[[:space:]]*$' <<<"$(tail -n 1 <<<"$PARTNER_COUNT")"
if [[ "$(grep -c '(none = ())' <<<"$TIME_FREEZE_RESULT")" -ne 6 ]]; then
  printf '%s\n' 'All six shared partner clocks were not resumed after the library flow.' >&2
  exit 1
fi
grep -Eq '^[[:space:]]*4[[:space:]]*$' <<<"$(tail -n 1 <<<"$TUTORIAL_GRANT_COUNT")"
grep -Eq '^[[:space:]]*2[[:space:]]*$' <<<"$(tail -n 1 <<<"$COMPANION_REWARD_COUNT")"
grep -Eq '^[[:space:]]*2[[:space:]]*$' <<<"$(tail -n 1 <<<"$COMPANION_PROVENANCE_COUNT")"
grep -Eq '^[[:space:]]*2[[:space:]]*$' <<<"$(tail -n 1 <<<"$ACCUMULATED_FREEZE_COUNT")"

printf 'Shared fast G3/G4/G5/G6/G7/G8/G9 smoke passed: server=%s database=%s\n' "$SERVER" "$DATABASE"
