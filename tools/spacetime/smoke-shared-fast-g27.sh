#!/usr/bin/env bash
set -euo pipefail

export PATH="$PWD/node_modules/.bin:$HOME/.local/bin:$PATH"
SERVER="${SPACETIME_SHARED_FAST_SERVER:-maincloud}"
SERVER_URL="${SPACETIME_SHARED_FAST_SERVER_URL:-https://maincloud.spacetimedb.com}"
WEB_PORT="${SPACETIME_SHARED_FAST_G27_WEB_PORT:-4193}"
WEB_SERVER="http://127.0.0.1:${WEB_PORT}"
DATABASE="digital-realms-g27-fast-$(date +%s)-$$"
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

diagnose_failure() {
  if [[ "$DATABASE_CREATED" != "true" ]]; then
    return
  fi
  printf '%s\n' '--- G27 automatic Mega diagnostics ---' >&2
  spacetime sql --no-config --server "$SERVER" "$DATABASE" \
    "SELECT source_species_key, source_stage, outcome, selection_reason, metric_snapshot_json, candidate_snapshot_json FROM partner_evolution_window_result WHERE source_stage = 'Ultimate'" >&2 || true
  spacetime sql --no-config --server "$SERVER" "$DATABASE" \
    "SELECT pet.species_key, partner_evolution_clock.state, partner_evolution_clock.evaluation_due_at, partner_evolution_clock.remaining_milliseconds FROM partner_evolution_clock JOIN pet ON partner_evolution_clock.pet_id = pet.id WHERE pet.stage = 'Ultimate'" >&2 || true
}

if ! spacetime login show >/dev/null 2>&1; then
  printf '%s\n' 'Shared fast G27 smoke requires an authenticated SpaceTimeDB CLI identity.' >&2
  exit 1
fi
if ss -ltn 2>/dev/null | grep -q ":${WEB_PORT}"; then
  printf 'Required shared G27 web port is already occupied: %s\n' "$WEB_PORT" >&2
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
VITE_CONTENT_RELEASE=g27-fast-mega \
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

run_mega_test() {
  local config="$1"
  local file="$2"
  local grep_pattern="$3"
  if ! DIGITAL_REALMS_E2E_MEGA=1 PLAYWRIGHT_BASE_URL="$WEB_SERVER" \
    bash tools/playwright/run-e2e.sh --config="$config" "$file" --grep "$grep_pattern"; then
    diagnose_failure
    exit 1
  fi
}

run_mega_test playwright.cross-stack.config.ts \
  apps/web/e2e-cross-stack/bastiora-convergent-route.spec.ts \
  'evolves rampartusk into Bastiora'
run_mega_test playwright.cross-stack.config.ts \
  apps/web/e2e-cross-stack/kernox-convergent-route.spec.ts \
  'evolves gravemaw into Kernox'
run_mega_test playwright.cross-stack.mobile.config.ts \
  apps/web/e2e-cross-stack/bastiora-convergent-route.spec.ts \
  'evolves rampartusk into Bastiora'
run_mega_test playwright.cross-stack.mobile.config.ts \
  apps/web/e2e-cross-stack/kernox-convergent-route.spec.ts \
  'evolves gravemaw into Kernox'
DIGITAL_REALMS_E2E_MEGA_FAILURE=1 PLAYWRIGHT_BASE_URL="$WEB_SERVER" \
  bash tools/playwright/run-e2e.sh --config=playwright.cross-stack.config.ts \
  apps/web/e2e-cross-stack/bastiora-convergent-route.spec.ts \
  --grep 'evolves rampartusk into Bastiora'

MEGA_PET_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT species_key, stage FROM pet WHERE stage = 'Mega'")"
MEGA_FORM_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT species_key, stage, entered_via_route_key, requirement_set_key, exited_at FROM pet_form_history WHERE stage = 'Mega'")"
MEGA_DECISION_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT route_key, requirement_set_key, source_species_key, source_stage, target_species_key, target_stage, metric_snapshot_json FROM partner_evolution_decision WHERE target_stage = 'Mega'")"
MEGA_RESULT_LEDGER="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT outcome, selected_route_key, target_species_key, selection_reason, metric_snapshot_json FROM partner_evolution_window_result WHERE source_stage = 'Ultimate'")"
MEGA_LOADOUT_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT pet.species_key, partner_combat_loadout.slot_one, partner_combat_loadout.slot_two, partner_combat_loadout.strategy_one, partner_combat_loadout.strategy_two FROM partner_combat_loadout JOIN pet ON partner_combat_loadout.pet_id = pet.id WHERE pet.stage = 'Mega'")"
MODULE_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT module_version, schema_version FROM module_info')"

printf '%s\n%s\n%s\n%s\n%s\n%s\n' \
  "$MEGA_PET_RESULT" "$MEGA_FORM_RESULT" "$MEGA_DECISION_RESULT" \
  "$MEGA_RESULT_LEDGER" "$MEGA_LOADOUT_RESULT" "$MODULE_RESULT"

for species in auralith_sovereign kinetarch; do
  if [[ "$(grep -c "\"species.${species}\"" <<<"$MEGA_PET_RESULT")" -ne 2 ]]; then
    printf 'Expected two persisted Mega pets for species.%s.\n' "$species" >&2
    exit 1
  fi
done
for route in bastiora.auralith_sovereign kernox.kinetarch; do
  if [[ "$(grep -c "\"route.${route}\"" <<<"$MEGA_FORM_RESULT")" -ne 2 ]]; then
    printf 'Expected two open Mega forms through route.%s.\n' "$route" >&2
    exit 1
  fi
  if [[ "$(grep -c "\"route.${route}\"" <<<"$MEGA_DECISION_RESULT")" -ne 2 ]]; then
    printf 'Expected two immutable Mega decisions through route.%s.\n' "$route" >&2
    exit 1
  fi
done
if [[ "$(grep -c '"evolved"' <<<"$MEGA_RESULT_LEDGER")" -ne 4 ]]; then
  printf '%s\n' 'Expected four successful automatic Ultimate-to-Mega window results.' >&2
  exit 1
fi
if [[ "$(grep -c '"failed"' <<<"$MEGA_RESULT_LEDGER")" -ne 1 ]]; then
  printf '%s\n' 'Expected one terminal failed automatic Ultimate-to-Mega window result.' >&2
  exit 1
fi
grep -q '"route_requirements_failed"' <<<"$MEGA_RESULT_LEDGER"
for metric in combat.current_form_battle_count combat.lifetime_win_ratio evolution.battle_chance_permille; do
  if [[ "$(grep -c "\"${metric}\"" <<<"$MEGA_RESULT_LEDGER")" -ne 5 ]]; then
    printf 'Mega result ledger does not preserve metric %s.\n' "$metric" >&2
    exit 1
  fi
done
grep -q '"technique.auralith_sovereign.worldline_aegis"' <<<"$MEGA_LOADOUT_RESULT"
grep -q '"technique.auralith_sovereign.orbital_counterpulse"' <<<"$MEGA_LOADOUT_RESULT"
grep -q '"technique.kinetarch.judgment_ring"' <<<"$MEGA_LOADOUT_RESULT"
grep -q '"technique.kinetarch.zero_momentum_verdict"' <<<"$MEGA_LOADOUT_RESULT"
grep -q '"0.43.0-automatic-mega-evolution"' <<<"$MODULE_RESULT"
grep -Eq '[|[:space:]]43[[:space:]]*$' <<<"$MODULE_RESULT"

spacetime delete --no-config --server "$SERVER" --yes "$DATABASE" >/dev/null
DATABASE_CREATED="false"

printf '%s\n' 'G27 automatic Bastiora-to-Auralith and Kernox-to-Kinetarch evolution, immutable decisions, Mega combat, desktop/mobile persistence, and cleanup smoke passed.'
