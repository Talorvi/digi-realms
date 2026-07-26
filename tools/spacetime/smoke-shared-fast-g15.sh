#!/usr/bin/env bash
set -euo pipefail

export PATH="$PWD/node_modules/.bin:$HOME/.local/bin:$PATH"
SERVER="${SPACETIME_SHARED_FAST_SERVER:-maincloud}"
SERVER_URL="${SPACETIME_SHARED_FAST_SERVER_URL:-https://maincloud.spacetimedb.com}"
WEB_PORT="${SPACETIME_SHARED_FAST_G15_WEB_PORT:-4180}"
WEB_SERVER="http://127.0.0.1:${WEB_PORT}"
DATABASE="digital-realms-g15-fast-$(date +%s)-$$"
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
  printf '%s\n' 'Shared fast G15 smoke requires an authenticated SpaceTimeDB CLI identity.' >&2
  exit 1
fi
if ss -ltn 2>/dev/null | grep -q ":${WEB_PORT}"; then
  printf 'Required shared G15 web port is already occupied: %s\n' "$WEB_PORT" >&2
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
VITE_CONTENT_RELEASE=g15-fast-gravemaw \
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
  apps/web/e2e-cross-stack/gravemaw-specialist-route.spec.ts

PLAYWRIGHT_BASE_URL="$WEB_SERVER" bash tools/playwright/run-e2e.sh \
  --config=playwright.cross-stack.mobile.config.ts \
  apps/web/e2e-cross-stack/gravemaw-specialist-route.spec.ts

GRAVEMAW_PET_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT COUNT(*) AS gravemaw_pet_count FROM pet WHERE species_key = 'species.gravemaw' AND stage = 'Champion'")"
RAMPARTUSK_PET_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT COUNT(*) AS rampartusk_pet_count FROM pet WHERE species_key = 'species.rampartusk' AND stage = 'Champion'")"
GRAVEMAW_FORM_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT species_key, stage, entered_via_route_key, requirement_set_key, exited_at FROM pet_form_history WHERE species_key = 'species.gravemaw'")"
RAMPARTUSK_FORM_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT species_key, stage, entered_via_route_key, requirement_set_key, exited_at FROM pet_form_history WHERE species_key = 'species.rampartusk'")"
GRAVEMAW_DECISION_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT command_id, route_key, requirement_set_key, source_species_key, source_stage, target_species_key, target_stage, score, resonance_threshold, matched_signal_ids_json, metric_snapshot_json FROM partner_evolution_decision WHERE target_species_key = 'species.gravemaw'")"
RAMPARTUSK_DECISION_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT command_id, route_key, requirement_set_key, source_species_key, source_stage, target_species_key, target_stage, score, resonance_threshold, matched_signal_ids_json, metric_snapshot_json FROM partner_evolution_decision WHERE target_species_key = 'species.rampartusk'")"
OTHER_CHAMPION_DECISION_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT COUNT(*) AS other_champion_decision_count FROM partner_evolution_decision WHERE target_species_key <> 'species.gravemaw' AND target_species_key <> 'species.rampartusk'")"
GRAVEMAW_LOADOUT_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT partner_combat_loadout.revision, partner_combat_loadout.slot_one, partner_combat_loadout.slot_two, partner_combat_loadout.strategy_one, partner_combat_loadout.strategy_two FROM partner_combat_loadout JOIN pet ON partner_combat_loadout.pet_id = pet.id WHERE pet.species_key = 'species.gravemaw'")"
RAMPARTUSK_LOADOUT_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT partner_combat_loadout.revision, partner_combat_loadout.slot_one, partner_combat_loadout.slot_two, partner_combat_loadout.strategy_one, partner_combat_loadout.strategy_two FROM partner_combat_loadout JOIN pet ON partner_combat_loadout.pet_id = pet.id WHERE pet.species_key = 'species.rampartusk'")"
KNOWLEDGE_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT COUNT(*) AS champion_knowledge_count FROM partner_technique_knowledge JOIN pet ON partner_technique_knowledge.pet_id = pet.id WHERE pet.species_key = 'species.gravemaw' OR pet.species_key = 'species.rampartusk'")"
PRACTICE_BATTLE_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT COUNT(*) AS practice_battle_count FROM practice_battle')"
MODULE_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT module_version, schema_version FROM module_info')"

printf '%s\n%s\n%s\n%s\n%s\n%s\n%s\n%s\n%s\n%s\n%s\n%s\n' \
  "$GRAVEMAW_PET_COUNT" "$RAMPARTUSK_PET_COUNT" \
  "$GRAVEMAW_FORM_RESULT" "$RAMPARTUSK_FORM_RESULT" \
  "$GRAVEMAW_DECISION_RESULT" "$RAMPARTUSK_DECISION_RESULT" \
  "$OTHER_CHAMPION_DECISION_COUNT" "$GRAVEMAW_LOADOUT_RESULT" \
  "$RAMPARTUSK_LOADOUT_RESULT" "$KNOWLEDGE_COUNT" "$PRACTICE_BATTLE_COUNT" "$MODULE_RESULT"

grep -Eq '^[[:space:]]*2[[:space:]]*$' <<<"$(tail -n 1 <<<"$GRAVEMAW_PET_COUNT")"
grep -Eq '^[[:space:]]*2[[:space:]]*$' <<<"$(tail -n 1 <<<"$RAMPARTUSK_PET_COUNT")"
if [[ "$(grep -c '"route.cinderlyn.gravemaw"' <<<"$GRAVEMAW_FORM_RESULT")" -ne 2 ]] || \
  [[ "$(grep -c '(none = ())' <<<"$GRAVEMAW_FORM_RESULT")" -ne 2 ]]; then
  printf '%s\n' 'Expected two open canonical Gravemaw Champion forms.' >&2
  exit 1
fi
if [[ "$(grep -c '"route.cinderlyn.rampartusk"' <<<"$RAMPARTUSK_FORM_RESULT")" -ne 2 ]] || \
  [[ "$(grep -c '(none = ())' <<<"$RAMPARTUSK_FORM_RESULT")" -ne 2 ]]; then
  printf '%s\n' 'Expected two open canonical Rampartusk Champion forms.' >&2
  exit 1
fi
if [[ "$(grep -c '"route.cinderlyn.gravemaw"' <<<"$GRAVEMAW_DECISION_RESULT")" -ne 2 ]] || \
  [[ "$(grep -c '"training.controlled_impact_count"' <<<"$GRAVEMAW_DECISION_RESULT")" -ne 2 ]] || \
  [[ "$(grep -c '"care.dense_ration_count"' <<<"$GRAVEMAW_DECISION_RESULT")" -ne 2 ]] || \
  [[ "$(grep -c '"wellbeing.satiety"' <<<"$GRAVEMAW_DECISION_RESULT")" -ne 2 ]] || \
  [[ "$(grep -c '"personality.power_expression"' <<<"$GRAVEMAW_DECISION_RESULT")" -ne 2 ]]; then
  printf '%s\n' 'Gravemaw decision ledger does not preserve momentum and care evidence.' >&2
  exit 1
fi
if [[ "$(grep -c '"route.cinderlyn.rampartusk"' <<<"$RAMPARTUSK_DECISION_RESULT")" -ne 2 ]] || \
  [[ "$(grep -c '"training.guardian_intercept_count"' <<<"$RAMPARTUSK_DECISION_RESULT")" -ne 2 ]]; then
  printf '%s\n' 'Rampartusk priority decisions were not preserved.' >&2
  exit 1
fi
grep -Eq '^[[:space:]]*0[[:space:]]*$' <<<"$(tail -n 1 <<<"$OTHER_CHAMPION_DECISION_COUNT")"
if [[ "$(grep -c '"technique.gravemaw.quarry_windup"' <<<"$GRAVEMAW_LOADOUT_RESULT")" -ne 2 ]] || \
  [[ "$(grep -c '"technique.gravemaw.mass_driver"' <<<"$GRAVEMAW_LOADOUT_RESULT")" -ne 2 ]]; then
  printf '%s\n' 'Gravemaw loadouts do not contain both canonical Champion techniques.' >&2
  exit 1
fi
if [[ "$(grep -c '"technique.rampartusk.citadel_charge"' <<<"$RAMPARTUSK_LOADOUT_RESULT")" -ne 2 ]] || \
  [[ "$(grep -c '"technique.rampartusk.warning_bulwark"' <<<"$RAMPARTUSK_LOADOUT_RESULT")" -ne 2 ]]; then
  printf '%s\n' 'Rampartusk loadouts do not contain both canonical Champion techniques.' >&2
  exit 1
fi
grep -Eq '^[[:space:]]*20[[:space:]]*$' <<<"$(tail -n 1 <<<"$KNOWLEDGE_COUNT")"
grep -Eq '^[[:space:]]*6[[:space:]]*$' <<<"$(tail -n 1 <<<"$PRACTICE_BATTLE_COUNT")"
grep -q '"0.25.0-cinderlyn-momentum-champion"' <<<"$MODULE_RESULT"
grep -Eq '[|[:space:]]25[[:space:]]*$' <<<"$MODULE_RESULT"

spacetime delete --no-config --server "$SERVER" --yes "$DATABASE" >/dev/null
DATABASE_CREATED="false"
set +e
CLEANUP_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT schema_version FROM module_info' 2>&1)"
CLEANUP_STATUS=$?
set -e
if [[ "$CLEANUP_STATUS" -eq 0 ]]; then
  printf '%s\n' 'Temporary G15 database still exists after cleanup.' >&2
  exit 1
fi
grep -Eq '404|No such database' <<<"$CLEANUP_RESULT"

printf '%s\n' 'G15 Gravemaw specialist, Rampartusk priority, immutable decisions, Champion combat, desktop/mobile persistence, and cleanup smoke passed.'

