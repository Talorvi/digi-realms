#!/usr/bin/env bash
set -euo pipefail

export PATH="$PWD/node_modules/.bin:$HOME/.local/bin:$PATH"
SERVER="${SPACETIME_SHARED_FAST_SERVER:-maincloud}"
SERVER_URL="${SPACETIME_SHARED_FAST_SERVER_URL:-https://maincloud.spacetimedb.com}"
WEB_PORT="${SPACETIME_SHARED_FAST_G17_WEB_PORT:-4184}"
WEB_SERVER="http://127.0.0.1:${WEB_PORT}"
DATABASE="digital-realms-g17-fast-$(date +%s)-$$"
TEMP_DIR="$(mktemp -d)"
FAST_MODULE="$TEMP_DIR/game-module"
WEB_LOG="$TEMP_DIR/vite.log"
WEB_PID=""
DATABASE_CREATED="false"

cleanup() {
  if [[ -n "$WEB_PID" ]]; then
    pkill -P "$WEB_PID" 2>/dev/null || true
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
  printf '%s\n' 'Shared fast G17 smoke requires an authenticated SpaceTimeDB CLI identity.' >&2
  exit 1
fi
if ss -ltn 2>/dev/null | grep -q ":${WEB_PORT}"; then
  printf 'Required shared G17 web port is already occupied: %s\n' "$WEB_PORT" >&2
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
VITE_CONTENT_RELEASE=g17-fast-bastiora \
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
  apps/web/e2e-cross-stack/bastiora-convergent-route.spec.ts

PLAYWRIGHT_BASE_URL="$WEB_SERVER" bash tools/playwright/run-e2e.sh \
  --config=playwright.cross-stack.mobile.config.ts \
  apps/web/e2e-cross-stack/bastiora-convergent-route.spec.ts

BASTIORA_PET_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT COUNT(*) AS bastiora_pet_count FROM pet WHERE species_key = 'species.bastiora' AND stage = 'Ultimate'")"
BASTIORA_FORM_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT species_key, stage, entered_via_route_key, requirement_set_key, exited_at FROM pet_form_history WHERE species_key = 'species.bastiora'")"
BASTIORA_DECISION_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT command_id, route_key, requirement_set_key, source_species_key, source_stage, target_species_key, target_stage, score, resonance_threshold, matched_signal_ids_json, metric_snapshot_json FROM partner_evolution_decision WHERE target_species_key = 'species.bastiora'")"
OTHER_ULTIMATE_DECISION_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT COUNT(*) AS other_ultimate_decision_count FROM partner_evolution_decision WHERE target_stage = 'Ultimate' AND target_species_key <> 'species.bastiora'")"
BASTIORA_LOADOUT_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT pet.id, partner_combat_loadout.revision, partner_combat_loadout.slot_one, partner_combat_loadout.slot_two, partner_combat_loadout.slot_three, partner_combat_loadout.strategy_one, partner_combat_loadout.strategy_two, partner_combat_loadout.strategy_three FROM partner_combat_loadout JOIN pet ON partner_combat_loadout.pet_id = pet.id WHERE pet.species_key = 'species.bastiora'")"
KNOWLEDGE_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT COUNT(*) AS bastiora_knowledge_count FROM partner_technique_knowledge JOIN pet ON partner_technique_knowledge.pet_id = pet.id WHERE pet.species_key = 'species.bastiora'")"
PRACTICE_BATTLE_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT COUNT(*) AS practice_battle_count FROM practice_battle')"
MODULE_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT module_version, schema_version FROM module_info')"

printf '%s\n%s\n%s\n%s\n%s\n%s\n%s\n%s\n' \
  "$BASTIORA_PET_COUNT" "$BASTIORA_FORM_RESULT" "$BASTIORA_DECISION_RESULT" \
  "$OTHER_ULTIMATE_DECISION_COUNT" "$BASTIORA_LOADOUT_RESULT" "$KNOWLEDGE_COUNT" \
  "$PRACTICE_BATTLE_COUNT" "$MODULE_RESULT"

grep -Eq '^[[:space:]]*6[[:space:]]*$' <<<"$(tail -n 1 <<<"$BASTIORA_PET_COUNT")"
for route in rampartusk veilwing skyribbon; do
  if [[ "$(grep -c "\"route.${route}.bastiora\"" <<<"$BASTIORA_FORM_RESULT")" -ne 2 ]]; then
    printf 'Expected two Bastiora forms from route.%s.bastiora.\n' "$route" >&2
    exit 1
  fi
done
if [[ "$(grep -c '(none = ())' <<<"$BASTIORA_FORM_RESULT")" -ne 6 ]]; then
  printf '%s\n' 'Expected six open canonical Bastiora Ultimate forms.' >&2
  exit 1
fi
for metric in \
  training.perimeter_coordination_count \
  combat.route_mastery_technique_use_count \
  environment.settlement_corridor_exposure_count \
  bond.experience_normalized; do
  if [[ "$(grep -c "\"${metric}\"" <<<"$BASTIORA_DECISION_RESULT")" -ne 6 ]]; then
    printf 'Bastiora decisions do not preserve metric %s.\n' "$metric" >&2
    exit 1
  fi
done
for route in rampartusk veilwing skyribbon; do
  if [[ "$(grep -c "\"route.${route}.bastiora\"" <<<"$BASTIORA_DECISION_RESULT")" -ne 2 ]]; then
    printf 'Expected two immutable decisions for route.%s.bastiora.\n' "$route" >&2
    exit 1
  fi
done
grep -Eq '^[[:space:]]*0[[:space:]]*$' <<<"$(tail -n 1 <<<"$OTHER_ULTIMATE_DECISION_COUNT")"
if [[ "$(grep -c '"technique.bastiora.interception_lattice"' <<<"$BASTIORA_LOADOUT_RESULT")" -ne 6 ]] || \
  [[ "$(grep -c '"technique.bastiora.route_counterpulse"' <<<"$BASTIORA_LOADOUT_RESULT")" -ne 6 ]]; then
  printf '%s\n' 'Bastiora loadouts do not contain both common Ultimate techniques.' >&2
  exit 1
fi
for technique in guardian_bulwark silent_perimeter tailwind_corridor; do
  if [[ "$(grep -c "\"technique.bastiora.${technique}\"" <<<"$BASTIORA_LOADOUT_RESULT")" -ne 2 ]]; then
    printf 'Expected exactly two Bastiora loadouts with %s.\n' "$technique" >&2
    exit 1
  fi
done
OBSERVED_KNOWLEDGE_COUNT="$(tail -n 1 <<<"$KNOWLEDGE_COUNT" | tr -d '[:space:]')"
if [[ "$OBSERVED_KNOWLEDGE_COUNT" -lt 60 ]]; then
  printf 'Expected at least 60 Bastiora knowledge records, observed %s.\n' "$OBSERVED_KNOWLEDGE_COUNT" >&2
  exit 1
fi
grep -Eq '^[[:space:]]*18[[:space:]]*$' <<<"$(tail -n 1 <<<"$PRACTICE_BATTLE_COUNT")"
grep -q '"0.42.0-automatic-ultimate-evolution"' <<<"$MODULE_RESULT"
grep -Eq '[|[:space:]]42[[:space:]]*$' <<<"$MODULE_RESULT"

spacetime delete --no-config --server "$SERVER" --yes "$DATABASE" >/dev/null
DATABASE_CREATED="false"
set +e
CLEANUP_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT schema_version FROM module_info' 2>&1)"
CLEANUP_STATUS=$?
set -e
if [[ "$CLEANUP_STATUS" -eq 0 ]]; then
  printf '%s\n' 'Temporary G17 database still exists after cleanup.' >&2
  exit 1
fi
grep -Eq '404|No such database' <<<"$CLEANUP_RESULT"

printf '%s\n' 'G17 convergent Bastiora routes, route-history techniques, immutable decisions, Ultimate combat, desktop/mobile persistence, and cleanup smoke passed.'
