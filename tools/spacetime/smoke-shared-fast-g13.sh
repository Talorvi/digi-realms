#!/usr/bin/env bash
set -euo pipefail

export PATH="$HOME/.local/bin:$PATH"
SERVER="${SPACETIME_SHARED_FAST_SERVER:-maincloud}"
SERVER_URL="${SPACETIME_SHARED_FAST_SERVER_URL:-https://maincloud.spacetimedb.com}"
WEB_PORT="${SPACETIME_SHARED_FAST_G13_WEB_PORT:-4178}"
WEB_SERVER="http://127.0.0.1:${WEB_PORT}"
DATABASE="digital-realms-g13-fast-$(date +%s)-$$"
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
  printf '%s\n' 'Shared fast G13 smoke requires an authenticated SpaceTimeDB CLI identity.' >&2
  exit 1
fi
if ss -ltn 2>/dev/null | grep -q ":${WEB_PORT}"; then
  printf 'Required shared G13 web port is already occupied: %s\n' "$WEB_PORT" >&2
  exit 1
fi

bash tools/spacetime/create-fast-test-module.sh "$FAST_MODULE"
spacetime publish --no-config --server "$SERVER" --module-path "$FAST_MODULE" \
  --delete-data=never --yes "$DATABASE"
DATABASE_CREATED="true"

pushd apps/web >/dev/null
VITE_DIGITAL_REALMS_ENV=staging \
VITE_LOG_LEVEL=info \
VITE_SPACETIME_SERVER_URL="$SERVER_URL" \
VITE_SPACETIME_DATABASE="$DATABASE" \
VITE_CONTENT_RELEASE=g13-fast-shared \
VITE_RULESET_VERSION=pulseglass-foundation-1 \
VITE_OIDC_ISSUER='' \
VITE_OIDC_CLIENT_ID='' \
  node_modules/.bin/vite --mode local-development --host 127.0.0.1 --port "$WEB_PORT" \
  --strictPort >"$WEB_LOG" 2>&1 &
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

PLAYWRIGHT_BASE_URL="$WEB_SERVER" bash tools/playwright/run-e2e.sh \
  --config=playwright.cross-stack.config.ts \
  apps/web/e2e-cross-stack/veilwing-shared-route.spec.ts

PLAYWRIGHT_BASE_URL="$WEB_SERVER" bash tools/playwright/run-e2e.sh \
  --config=playwright.cross-stack.mobile.config.ts \
  apps/web/e2e-cross-stack/veilwing-shared-route.spec.ts

VEILWING_PET_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT COUNT(*) AS veilwing_pet_count FROM pet WHERE species_key = 'species.veilwing' AND stage = 'Champion'")"
VEILWING_FORM_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT species_key, stage, entered_via_route_key, requirement_set_key, exited_at FROM pet_form_history WHERE species_key = 'species.veilwing'")"
VEILWING_DECISION_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT command_id, route_key, requirement_set_key, source_species_key, source_stage, target_species_key, target_stage, score, resonance_threshold, matched_signal_ids_json, metric_snapshot_json FROM partner_evolution_decision WHERE target_species_key = 'species.veilwing'")"
OTHER_CHAMPION_DECISION_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT COUNT(*) AS other_champion_decision_count FROM partner_evolution_decision WHERE target_species_key <> 'species.veilwing'")"
VEILWING_LOADOUT_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT partner_combat_loadout.revision, partner_combat_loadout.slot_one, partner_combat_loadout.slot_two, partner_combat_loadout.strategy_one, partner_combat_loadout.strategy_two FROM partner_combat_loadout JOIN pet ON partner_combat_loadout.pet_id = pet.id WHERE pet.species_key = 'species.veilwing'")"
VEILWING_KNOWLEDGE_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT COUNT(*) AS veilwing_knowledge_count FROM partner_technique_knowledge JOIN pet ON partner_technique_knowledge.pet_id = pet.id WHERE pet.species_key = 'species.veilwing'")"
PRACTICE_BATTLE_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT COUNT(*) AS practice_battle_count FROM practice_battle')"
MODULE_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT module_version, schema_version FROM module_info')"

printf '%s\n%s\n%s\n%s\n%s\n%s\n%s\n%s\n' \
  "$VEILWING_PET_COUNT" \
  "$VEILWING_FORM_RESULT" \
  "$VEILWING_DECISION_RESULT" \
  "$OTHER_CHAMPION_DECISION_COUNT" \
  "$VEILWING_LOADOUT_RESULT" \
  "$VEILWING_KNOWLEDGE_COUNT" \
  "$PRACTICE_BATTLE_COUNT" \
  "$MODULE_RESULT"

grep -Eq '^[[:space:]]*4[[:space:]]*$' <<<"$(tail -n 1 <<<"$VEILWING_PET_COUNT")"
if [[ "$(grep -c '"species.veilwing"' <<<"$VEILWING_FORM_RESULT")" -ne 4 ]] || \
  [[ "$(grep -c '"route.cinderlyn.veilwing"' <<<"$VEILWING_FORM_RESULT")" -ne 2 ]] || \
  [[ "$(grep -c '"route.mirebit.veilwing"' <<<"$VEILWING_FORM_RESULT")" -ne 2 ]] || \
  [[ "$(grep -c '(none = ())' <<<"$VEILWING_FORM_RESULT")" -ne 4 ]]; then
  printf '%s\n' 'Expected four open canonical Veilwing Champion forms from both Rookie sources.' >&2
  exit 1
fi
if [[ "$(grep -c '"route.cinderlyn.veilwing"' <<<"$VEILWING_DECISION_RESULT")" -ne 2 ]] || \
  [[ "$(grep -c '"route.mirebit.veilwing"' <<<"$VEILWING_DECISION_RESULT")" -ne 2 ]] || \
  [[ "$(grep -c '"species.cinderlyn"' <<<"$VEILWING_DECISION_RESULT")" -ne 2 ]] || \
  [[ "$(grep -c '"species.mirebit"' <<<"$VEILWING_DECISION_RESULT")" -ne 2 ]] || \
  [[ "$(grep -c '"training.threat_identification_count"' <<<"$VEILWING_DECISION_RESULT")" -ne 4 ]] || \
  [[ "$(grep -c '"personality.protective_restraint"' <<<"$VEILWING_DECISION_RESULT")" -ne 4 ]]; then
  printf '%s\n' 'Veilwing decision ledger does not preserve both source routes and restraint evidence.' >&2
  exit 1
fi
grep -Eq '^[[:space:]]*0[[:space:]]*$' <<<"$(tail -n 1 <<<"$OTHER_CHAMPION_DECISION_COUNT")"
if [[ "$(grep -c '"technique.veilwing.quiet_eclipse"' <<<"$VEILWING_LOADOUT_RESULT")" -ne 4 ]] || \
  [[ "$(grep -c '"technique.veilwing.crescent_intercept"' <<<"$VEILWING_LOADOUT_RESULT")" -ne 4 ]]; then
  printf '%s\n' 'Veilwing loadouts do not contain both canonical Champion techniques.' >&2
  exit 1
fi
grep -Eq '^[[:space:]]*20[[:space:]]*$' <<<"$(tail -n 1 <<<"$VEILWING_KNOWLEDGE_COUNT")"
grep -Eq '^[[:space:]]*8[[:space:]]*$' <<<"$(tail -n 1 <<<"$PRACTICE_BATTLE_COUNT")"
grep -q '"0.23.0-shared-restraint-champion"' <<<"$MODULE_RESULT"
grep -Eq '[|[:space:]]23[[:space:]]*$' <<<"$MODULE_RESULT"

spacetime delete --no-config --server "$SERVER" --yes "$DATABASE" >/dev/null
DATABASE_CREATED="false"
set +e
CLEANUP_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT schema_version FROM module_info' 2>&1)"
CLEANUP_STATUS=$?
set -e
if [[ "$CLEANUP_STATUS" -eq 0 ]]; then
  printf '%s\n' 'Temporary G13 database still exists after cleanup.' >&2
  exit 1
fi
grep -Eq '404|No such database' <<<"$CLEANUP_RESULT"

printf '%s\n' 'G13 shared Veilwing routes, priority, immutable decisions, Champion combat, desktop/mobile persistence, and cleanup smoke passed.'
