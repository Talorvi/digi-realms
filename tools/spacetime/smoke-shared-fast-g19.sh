#!/usr/bin/env bash
set -euo pipefail

export PATH="$PWD/node_modules/.bin:$HOME/.local/bin:$PATH"
SERVER="${SPACETIME_SHARED_FAST_SERVER:-maincloud}"
SERVER_URL="${SPACETIME_SHARED_FAST_SERVER_URL:-https://maincloud.spacetimedb.com}"
WEB_PORT="${SPACETIME_SHARED_FAST_G19_WEB_PORT:-4186}"
WEB_SERVER="http://127.0.0.1:${WEB_PORT}"
DATABASE="digital-realms-g19-fast-$(date +%s)-$$"
TEMP_DIR="$(mktemp -d)"
FAST_MODULE="$TEMP_DIR/game-module"
WEB_LOG="$TEMP_DIR/vite.log"
WEB_PID=""
DATABASE_CREATED="false"

cleanup() {
  local status=$?
  if [[ -n "$WEB_PID" ]]; then
    pkill -P "$WEB_PID" 2>/dev/null || true
    kill "$WEB_PID" 2>/dev/null || true
    wait "$WEB_PID" 2>/dev/null || true
  fi
  if [[ "$DATABASE_CREATED" == "true" ]]; then
    if [[ "$status" -ne 0 ]]; then
      printf '%s\n' '--- Hearthloom automatic-evolution diagnostics ---' >&2
      spacetime sql --no-config --server "$SERVER" "$DATABASE" \
        "SELECT outcome, selection_reason, metric_snapshot_json, candidate_snapshot_json FROM partner_evolution_window_result WHERE source_species_key = 'species.patchmire'" >&2 2>/dev/null || true
      spacetime sql --no-config --server "$SERVER" "$DATABASE" \
        "SELECT state, natural_evolution_available, evaluation_due_at FROM partner_evolution_clock JOIN pet ON partner_evolution_clock.pet_id = pet.id WHERE pet.species_key = 'species.patchmire'" >&2 2>/dev/null || true
      spacetime sql --no-config --server "$SERVER" "$DATABASE" \
        "SELECT training_session.drill_key, training_session.status, training_session.form_sequence, training_session.progress_units, training_session.started_at, training_session.completed_at FROM training_session JOIN pet ON training_session.pet_id = pet.id WHERE pet.species_key = 'species.patchmire'" >&2 2>/dev/null || true
      spacetime sql --no-config --server "$SERVER" "$DATABASE" \
        "SELECT care_evidence_event.action_key, care_evidence_event.kind, care_evidence_event.form_sequence FROM care_evidence_event JOIN pet ON care_evidence_event.pet_id = pet.id WHERE pet.species_key = 'species.patchmire'" >&2 2>/dev/null || true
      spacetime sql --no-config --server "$SERVER" "$DATABASE" \
        "SELECT pet_form_history.entered_at, partner_evolution_window_result.scheduled_for, partner_evolution_window_result.resolved_at FROM pet_form_history JOIN partner_evolution_window_result ON pet_form_history.pet_id = partner_evolution_window_result.pet_id AND pet_form_history.sequence = partner_evolution_window_result.form_sequence WHERE pet_form_history.species_key = 'species.patchmire'" >&2 2>/dev/null || true
    fi
    spacetime delete --no-config --server "$SERVER" --yes "$DATABASE" >/dev/null 2>&1 || true
  fi
  rm -rf "$TEMP_DIR"
  return "$status"
}
trap cleanup EXIT INT TERM

if ! spacetime login show >/dev/null 2>&1; then
  printf '%s\n' 'Shared fast G19 smoke requires an authenticated SpaceTimeDB CLI identity.' >&2
  exit 1
fi
if ss -ltn 2>/dev/null | grep -q ":${WEB_PORT}"; then
  printf 'Required shared G19 web port is already occupied: %s\n' "$WEB_PORT" >&2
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
VITE_CONTENT_RELEASE=g19-fast-hearthloom \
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
  apps/web/e2e-cross-stack/hearthloom-recovery-route.spec.ts

PLAYWRIGHT_BASE_URL="$WEB_SERVER" bash tools/playwright/run-e2e.sh \
  --config=playwright.cross-stack.mobile.config.ts \
  apps/web/e2e-cross-stack/hearthloom-recovery-route.spec.ts

HEARTHLOOM_PET_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT COUNT(*) AS hearthloom_pet_count FROM pet WHERE species_key = 'species.hearthloom' AND stage = 'Ultimate'")"
HEARTHLOOM_FORM_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT species_key, stage, entered_via_route_key, requirement_set_key, exited_at FROM pet_form_history WHERE species_key = 'species.hearthloom'")"
HEARTHLOOM_DECISION_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT command_id, route_key, requirement_set_key, source_species_key, source_stage, target_species_key, target_stage, score, resonance_threshold, matched_signal_ids_json, metric_snapshot_json FROM partner_evolution_decision WHERE target_species_key = 'species.hearthloom'")"
OTHER_ULTIMATE_DECISION_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT COUNT(*) AS other_ultimate_decision_count FROM partner_evolution_decision WHERE target_stage = 'Ultimate' AND target_species_key <> 'species.hearthloom'")"
HEARTHLOOM_LOADOUT_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT pet.id, partner_combat_loadout.revision, partner_combat_loadout.slot_one, partner_combat_loadout.slot_two, partner_combat_loadout.strategy_one, partner_combat_loadout.strategy_two FROM partner_combat_loadout JOIN pet ON partner_combat_loadout.pet_id = pet.id WHERE pet.species_key = 'species.hearthloom'")"
KNOWLEDGE_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT COUNT(*) AS hearthloom_knowledge_count FROM partner_technique_knowledge JOIN pet ON partner_technique_knowledge.pet_id = pet.id WHERE pet.species_key = 'species.hearthloom'")"
PRACTICE_BATTLE_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT COUNT(*) AS practice_battle_count FROM practice_battle')"
HEALTH_EVENT_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT COUNT(*) AS health_event_count FROM practice_battle_event WHERE kind = 'health_changed'")"
REMOVED_STATUS_EVENTS="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT event_json FROM practice_battle_event WHERE kind = 'status_changed'")"
BARRIER_EVENTS="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT event_json FROM practice_battle_event WHERE kind = 'barrier_changed'")"
MODULE_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT module_version, schema_version FROM module_info')"

printf '%s\n%s\n%s\n%s\n%s\n%s\n%s\n%s\n%s\n%s\n%s\n' \
  "$HEARTHLOOM_PET_COUNT" "$HEARTHLOOM_FORM_RESULT" "$HEARTHLOOM_DECISION_RESULT" \
  "$OTHER_ULTIMATE_DECISION_COUNT" "$HEARTHLOOM_LOADOUT_RESULT" "$KNOWLEDGE_COUNT" \
  "$PRACTICE_BATTLE_COUNT" "$HEALTH_EVENT_COUNT" "$REMOVED_STATUS_EVENTS" "$BARRIER_EVENTS" \
  "$MODULE_RESULT"

grep -Eq '^[[:space:]]*2[[:space:]]*$' <<<"$(tail -n 1 <<<"$HEARTHLOOM_PET_COUNT")"
if [[ "$(grep -c '"route.patchmire.hearthloom"' <<<"$HEARTHLOOM_FORM_RESULT")" -ne 2 ]]; then
  printf '%s\n' 'Expected two canonical Patchmire-to-Hearthloom forms.' >&2
  exit 1
fi
if [[ "$(grep -c '(none = ())' <<<"$HEARTHLOOM_FORM_RESULT")" -ne 2 ]]; then
  printf '%s\n' 'Expected two open canonical Hearthloom Ultimate forms.' >&2
  exit 1
fi
for metric in \
  training.restorative_weaving_count \
  combat.recovery_technique_use_count \
  environment.community_repair_project_count \
  health.recovered_memory_count \
  bond.experience_normalized \
  wellbeing.care_stability \
  health.is_healthy; do
  if [[ "$(grep -c "\"${metric}\"" <<<"$HEARTHLOOM_DECISION_RESULT")" -ne 2 ]]; then
    printf 'Hearthloom decisions do not preserve metric %s.\n' "$metric" >&2
    exit 1
  fi
done
if [[ "$(grep -c '"route.patchmire.hearthloom"' <<<"$HEARTHLOOM_DECISION_RESULT")" -ne 2 ]]; then
  printf '%s\n' 'Expected two immutable Patchmire-to-Hearthloom decisions.' >&2
  exit 1
fi
grep -Eq '^[[:space:]]*0[[:space:]]*$' <<<"$(tail -n 1 <<<"$OTHER_ULTIMATE_DECISION_COUNT")"
for technique in sanctuary_weave memory_alcove; do
  if [[ "$(grep -c "\"technique.hearthloom.${technique}\"" <<<"$HEARTHLOOM_LOADOUT_RESULT")" -ne 2 ]]; then
    printf 'Expected both Hearthloom loadouts to contain %s.\n' "$technique" >&2
    exit 1
  fi
done
OBSERVED_KNOWLEDGE_COUNT="$(tail -n 1 <<<"$KNOWLEDGE_COUNT" | tr -d '[:space:]')"
if [[ "$OBSERVED_KNOWLEDGE_COUNT" -lt 12 ]]; then
  printf 'Expected at least 12 Hearthloom knowledge records, observed %s.\n' "$OBSERVED_KNOWLEDGE_COUNT" >&2
  exit 1
fi
grep -Eq '^[[:space:]]*6[[:space:]]*$' <<<"$(tail -n 1 <<<"$PRACTICE_BATTLE_COUNT")"
grep -Eq '^[[:space:]]*[1-9][0-9]*[[:space:]]*$' <<<"$(tail -n 1 <<<"$HEALTH_EVENT_COUNT")"
grep -q '"change":"removed"' <<<"$REMOVED_STATUS_EVENTS"
grep -q 'technique.hearthloom.sanctuary_weave' <<<"$BARRIER_EVENTS"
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
  printf '%s\n' 'Temporary G19 database still exists after cleanup.' >&2
  exit 1
fi
grep -Eq '404|No such database' <<<"$CLEANUP_RESULT"

printf '%s\n' 'G19 Hearthloom recovery route, immutable recovery evidence, restorative combat replay, desktop/mobile persistence, and cleanup smoke passed.'
