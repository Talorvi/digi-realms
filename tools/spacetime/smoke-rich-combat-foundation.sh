#!/usr/bin/env bash
set -euo pipefail

export PATH="$HOME/.local/bin:$PATH"
SERVER="${SPACETIME_RICH_COMBAT_SERVER:-maincloud}"
SERVER_URL="${SPACETIME_RICH_COMBAT_SERVER_URL:-https://maincloud.spacetimedb.com}"
WEB_PORT="${SPACETIME_RICH_COMBAT_WEB_PORT:-4298}"
WEB_SERVER="http://127.0.0.1:${WEB_PORT}"
PROFILE="${SPACETIME_RICH_COMBAT_PROFILE:-both}"
DATABASE="digital-realms-rich-combat-$(date +%s)-$$"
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
  printf '%s\n' 'Rich-combat smoke requires an authenticated SpaceTimeDB CLI identity.' >&2
  exit 1
fi
if ss -ltn 2>/dev/null | grep -q ":${WEB_PORT}"; then
  printf 'Required rich-combat web port is already occupied: %s\n' "$WEB_PORT" >&2
  exit 1
fi
if [[ "$PROFILE" != "desktop" && "$PROFILE" != "mobile" && "$PROFILE" != "both" ]]; then
  printf 'Unsupported rich-combat profile: %s\n' "$PROFILE" >&2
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
VITE_CONTENT_RELEASE=rich-combat-foundation \
VITE_RULESET_VERSION=combat-rich-effects-2 \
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
    apps/web/e2e-cross-stack/rich-combat-foundation.spec.ts
}

if [[ "$PROFILE" == "desktop" || "$PROFILE" == "both" ]]; then
  run_profile playwright.cross-stack.config.ts
fi
if [[ "$PROFILE" == "mobile" || "$PROFILE" == "both" ]]; then
  run_profile playwright.cross-stack.mobile.config.ts
fi

EXPECTED_PROFILES=1
if [[ "$PROFILE" == "both" ]]; then EXPECTED_PROFILES=2; fi
EXPECTED_BATTLES=$((EXPECTED_PROFILES * 2))

RICH_BATTLE_COUNT="$(sql 'SELECT COUNT(*) AS rich_battle_count FROM rich_practice_battle')"
QUICK_BATTLE_COUNT="$(sql \
  "SELECT COUNT(*) AS quick_battle_count FROM rich_practice_battle WHERE technique_key = 'technique.shared.body.quick_claw'")"
WILDFIRE_BATTLE_COUNT="$(sql \
  "SELECT COUNT(*) AS wildfire_battle_count FROM rich_practice_battle WHERE technique_key = 'technique.shared.ember.wildfire_front'")"
RULESET_BATTLE_COUNT="$(sql \
  "SELECT COUNT(*) AS ruleset_battle_count FROM rich_practice_battle WHERE ruleset_version = 'combat-rich-effects-2'")"
RICH_BATTLE_RESULT="$(sql \
  'SELECT technique_key, random_rolls_consumed, ruleset_version, result_snapshot_json FROM rich_practice_battle')"
RICH_EVENT_RESULT="$(sql \
  'SELECT kind, event_json FROM rich_practice_battle_event')"
V1_BATTLE_COUNT="$(sql 'SELECT COUNT(*) AS v1_battle_count FROM practice_battle')"
V1_EVENT_COUNT="$(sql 'SELECT COUNT(*) AS v1_event_count FROM practice_battle_event')"
UNLOCK_RESULT="$(sql 'SELECT technique_key FROM player_technique_unlock')"
KNOWLEDGE_RESULT="$(sql 'SELECT technique_key FROM partner_technique_knowledge')"
LOADOUT_RESULT="$(sql \
  'SELECT slot_one, slot_two, slot_three, slot_four FROM partner_combat_loadout')"
MODULE_RESULT="$(sql 'SELECT module_version, schema_version FROM module_info')"

printf '%s\n%s\n%s\n%s\n%s\n%s\n%s\n%s\n%s\n%s\n%s\n%s\n' \
  "$RICH_BATTLE_COUNT" \
  "$QUICK_BATTLE_COUNT" \
  "$WILDFIRE_BATTLE_COUNT" \
  "$RULESET_BATTLE_COUNT" \
  "$RICH_BATTLE_RESULT" \
  "$RICH_EVENT_RESULT" \
  "$V1_BATTLE_COUNT" \
  "$V1_EVENT_COUNT" \
  "$UNLOCK_RESULT" \
  "$KNOWLEDGE_RESULT" \
  "$LOADOUT_RESULT" \
  "$MODULE_RESULT"

grep -Eq "^[[:space:]]*${EXPECTED_BATTLES}[[:space:]]*$" <<<"$(tail -n 1 <<<"$RICH_BATTLE_COUNT")"
grep -Eq "^[[:space:]]*${EXPECTED_PROFILES}[[:space:]]*$" <<<"$(tail -n 1 <<<"$QUICK_BATTLE_COUNT")"
grep -Eq "^[[:space:]]*${EXPECTED_PROFILES}[[:space:]]*$" <<<"$(tail -n 1 <<<"$WILDFIRE_BATTLE_COUNT")"
grep -Eq "^[[:space:]]*${EXPECTED_BATTLES}[[:space:]]*$" <<<"$(tail -n 1 <<<"$RULESET_BATTLE_COUNT")"
grep -q '"kind":"effect_roll"' <<<"$RICH_BATTLE_RESULT"
grep -q '"kind":"battle_finished"' <<<"$RICH_BATTLE_RESULT"
grep -q '"effect_roll"' <<<"$RICH_EVENT_RESULT"
grep -q '"damage_applied"' <<<"$RICH_EVENT_RESULT"
grep -q '"field_changed"' <<<"$RICH_EVENT_RESULT"
grep -q '"field.wildfire"' <<<"$RICH_EVENT_RESULT"
grep -q '"battle_finished"' <<<"$RICH_EVENT_RESULT"
grep -Eq '^[[:space:]]*0[[:space:]]*$' <<<"$(tail -n 1 <<<"$V1_BATTLE_COUNT")"
grep -Eq '^[[:space:]]*0[[:space:]]*$' <<<"$(tail -n 1 <<<"$V1_EVENT_COUNT")"
if [[ "$(grep -c '"technique.shared.body.quick_claw"' <<<"$UNLOCK_RESULT")" -ne "$EXPECTED_BATTLES" ]]; then
  printf '%s\n' 'Quick Claw account ownership is missing or duplicated.' >&2
  exit 1
fi
if [[ "$(grep -c '"technique.shared.ember.wildfire_front"' <<<"$UNLOCK_RESULT")" -ne "$EXPECTED_BATTLES" ]]; then
  printf '%s\n' 'Wildfire Front account ownership is missing or duplicated.' >&2
  exit 1
fi
if [[ "$(grep -c '"technique.shared.body.quick_claw"' <<<"$KNOWLEDGE_RESULT")" -ne "$EXPECTED_BATTLES" ]]; then
  printf '%s\n' 'Quick Claw partner materialization is missing or duplicated.' >&2
  exit 1
fi
if [[ "$(grep -c '"technique.shared.ember.wildfire_front"' <<<"$KNOWLEDGE_RESULT")" -ne "$EXPECTED_BATTLES" ]]; then
  printf '%s\n' 'Wildfire Front partner materialization is missing or duplicated.' >&2
  exit 1
fi
if grep -Eq '"technique.shared.(body.quick_claw|ember.wildfire_front)"' <<<"$LOADOUT_RESULT"; then
  printf '%s\n' 'Rich techniques were auto-equipped into a V1 loadout.' >&2
  exit 1
fi
grep -q '"0.70.0-combat-mass-reciprocal-terrain-impact"' <<<"$MODULE_RESULT"
grep -Eq '[|[:space:]]49[[:space:]]*$' <<<"$MODULE_RESULT"

printf 'Rich-combat foundation passed profile %s: deterministic damage and persistent-field replays, account ownership, reconnect persistence, and unchanged V1 tables/loadout.\n' "$PROFILE"
