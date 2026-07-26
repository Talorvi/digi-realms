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
  --grep='registers a private player|selects and preserves the positive Mirebit route|selects Patchmire from Cinderlyn'

PLAYWRIGHT_BASE_URL="$WEB_SERVER" \
  bash tools/playwright/run-e2e.sh \
  --config=playwright.cross-stack.mobile.config.ts \
  --grep='registers a private player|selects and preserves the positive Mirebit route|selects Patchmire from Cinderlyn'

CINDERLYN_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT COUNT(*) AS cinderlyn_count FROM pet_form_history WHERE species_key = 'species.cinderlyn'")"
MIREBIT_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT COUNT(*) AS mirebit_count FROM pet_form_history WHERE species_key = 'species.mirebit'")"
RAMPARTUSK_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT COUNT(*) AS rampartusk_count FROM pet WHERE species_key = 'species.rampartusk' AND stage = 'Champion'")"
PATCHMIRE_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT COUNT(*) AS patchmire_count FROM pet WHERE species_key = 'species.patchmire' AND stage = 'Champion'")"
RAMPARTUSK_FORM_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT species_key, stage, entered_via_route_key, requirement_set_key, exited_at FROM pet_form_history WHERE species_key = 'species.rampartusk'")"
CINDERLYN_FORM_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT species_key, stage, exited_at FROM pet_form_history WHERE species_key = 'species.cinderlyn'")"
PATCHMIRE_FORM_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT species_key, stage, entered_via_route_key, requirement_set_key, exited_at FROM pet_form_history WHERE species_key = 'species.patchmire'")"
CARE_CALL_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT COUNT(*) AS care_call_count FROM partner_care_call')"
PRACTICE_BATTLE_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT COUNT(*) AS practice_battle_count FROM practice_battle')"
PRACTICE_EVENT_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT COUNT(*) AS practice_event_count FROM practice_battle_event')"
LOADOUT_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT COUNT(*) AS loadout_count FROM partner_combat_loadout')"
CHAMPION_LOADOUT_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT COUNT(*) AS champion_loadout_count FROM partner_combat_loadout JOIN pet ON partner_combat_loadout.pet_id = pet.id WHERE pet.stage = 'Champion'")"
CHAMPION_LOADOUT_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT pet.species_key, partner_combat_loadout.revision, partner_combat_loadout.slot_one, partner_combat_loadout.slot_two, partner_combat_loadout.strategy_one, partner_combat_loadout.strategy_two FROM partner_combat_loadout JOIN pet ON partner_combat_loadout.pet_id = pet.id WHERE pet.stage = 'Champion'")"
TECHNIQUE_KNOWLEDGE_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT COUNT(*) AS technique_knowledge_count FROM partner_technique_knowledge')"
SHARED_TECHNIQUE_UNLOCK_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT COUNT(*) AS shared_technique_unlock_count FROM player_technique_unlock')"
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
CHAMPION_DECISION_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT COUNT(*) AS champion_decision_count FROM partner_evolution_decision')"
CHAMPION_DECISION_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT command_id, form_sequence, route_key, requirement_set_key, source_species_key, source_stage, target_species_key, target_stage, score, resonance_threshold, matched_signal_ids_json, metric_snapshot_json, content_release, ruleset_version FROM partner_evolution_decision')"
CHAMPION_EVOLUTION_COMMAND_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT command_id, reducer_name, result_ref FROM processed_command WHERE reducer_name = 'evolve_partner'")"
GUARDIAN_TRAINING_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT action_key FROM care_evidence_event')"
printf '%s\n%s\n%s\n%s\n%s\n%s\n%s\n%s\n%s\n%s\n%s\n%s\n%s\n%s\n%s\n%s\n%s\n%s\n%s\n%s\n%s\n%s\n%s\n%s\n%s\n%s\n%s\n%s\n%s\n%s\n%s\n%s\n' \
  "$CINDERLYN_COUNT" \
  "$MIREBIT_COUNT" \
  "$RAMPARTUSK_COUNT" \
  "$PATCHMIRE_COUNT" \
  "$RAMPARTUSK_FORM_RESULT" \
  "$CINDERLYN_FORM_RESULT" \
  "$PATCHMIRE_FORM_RESULT" \
  "$CARE_CALL_COUNT" \
  "$PRACTICE_BATTLE_COUNT" \
  "$PRACTICE_EVENT_COUNT" \
  "$LOADOUT_COUNT" \
  "$CHAMPION_LOADOUT_COUNT" \
  "$CHAMPION_LOADOUT_RESULT" \
  "$TECHNIQUE_KNOWLEDGE_COUNT" \
  "$SHARED_TECHNIQUE_UNLOCK_COUNT" \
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
  "$ACCUMULATED_FREEZE_COUNT" \
  "$CHAMPION_DECISION_COUNT" \
  "$CHAMPION_DECISION_RESULT" \
  "$CHAMPION_EVOLUTION_COMMAND_RESULT" \
  "$GUARDIAN_TRAINING_RESULT"
grep -Eq '^[[:space:]]*4[[:space:]]*$' <<<"$(tail -n 1 <<<"$CINDERLYN_COUNT")"
grep -Eq '^[[:space:]]*2[[:space:]]*$' <<<"$(tail -n 1 <<<"$MIREBIT_COUNT")"
grep -Eq '^[[:space:]]*2[[:space:]]*$' <<<"$(tail -n 1 <<<"$RAMPARTUSK_COUNT")"
grep -Eq '^[[:space:]]*4[[:space:]]*$' <<<"$(tail -n 1 <<<"$PATCHMIRE_COUNT")"
if [[ "$(grep -c '"species.rampartusk"' <<<"$RAMPARTUSK_FORM_RESULT")" -ne 2 ]] || \
  [[ "$(grep -c '"Champion"' <<<"$RAMPARTUSK_FORM_RESULT")" -ne 2 ]] || \
  [[ "$(grep -c '"route.cinderlyn.rampartusk"' <<<"$RAMPARTUSK_FORM_RESULT")" -ne 2 ]] || \
  [[ "$(grep -c '"requirements.cinderlyn.rampartusk"' <<<"$RAMPARTUSK_FORM_RESULT")" -ne 2 ]] || \
  [[ "$(grep -c '(none = ())' <<<"$RAMPARTUSK_FORM_RESULT")" -ne 2 ]]; then
  printf '%s\n' 'Expected exactly two open canonical Rampartusk Champion forms.' >&2
  exit 1
fi
if [[ "$(grep -c '"species.cinderlyn"' <<<"$CINDERLYN_FORM_RESULT")" -ne 4 ]] || \
  [[ "$(grep -c '"Rookie"' <<<"$CINDERLYN_FORM_RESULT")" -ne 4 ]] || \
  [[ "$(grep -c '(some =' <<<"$CINDERLYN_FORM_RESULT")" -ne 4 ]]; then
  printf '%s\n' 'Expected exactly four closed Cinderlyn Rookie forms.' >&2
  exit 1
fi
if [[ "$(grep -c '"species.patchmire"' <<<"$PATCHMIRE_FORM_RESULT")" -ne 4 ]] || \
  [[ "$(grep -c '"Champion"' <<<"$PATCHMIRE_FORM_RESULT")" -ne 4 ]] || \
  [[ "$(grep -c '"route.mirebit.patchmire"' <<<"$PATCHMIRE_FORM_RESULT")" -ne 2 ]] || \
  [[ "$(grep -c '"route.cinderlyn.patchmire"' <<<"$PATCHMIRE_FORM_RESULT")" -ne 2 ]] || \
  [[ "$(grep -c '(none = ())' <<<"$PATCHMIRE_FORM_RESULT")" -ne 4 ]]; then
  printf '%s\n' 'Expected exactly four open canonical Patchmire Champion forms.' >&2
  exit 1
fi
grep -Eq '^[[:space:]]*12[[:space:]]*$' <<<"$(tail -n 1 <<<"$CARE_CALL_COUNT")"
grep -Eq '^[[:space:]]*6[[:space:]]*$' <<<"$(tail -n 1 <<<"$PRACTICE_BATTLE_COUNT")"
if [[ "$(tail -n 1 <<<"$PRACTICE_EVENT_COUNT" | tr -dc '0-9')" -le 4 ]]; then
  printf '%s\n' 'Shared practice battles did not persist complete event replays.' >&2
  exit 1
fi
grep -Eq '^[[:space:]]*6[[:space:]]*$' <<<"$(tail -n 1 <<<"$LOADOUT_COUNT")"
grep -Eq '^[[:space:]]*6[[:space:]]*$' <<<"$(tail -n 1 <<<"$CHAMPION_LOADOUT_COUNT")"
if [[ "$(grep -c '"technique.rampartusk.citadel_charge"' <<<"$CHAMPION_LOADOUT_RESULT")" -ne 2 ]] || \
  [[ "$(grep -c '"technique.rampartusk.warning_bulwark"' <<<"$CHAMPION_LOADOUT_RESULT")" -ne 2 ]]; then
  printf '%s\n' 'Shared Rampartusk loadouts do not contain both Champion techniques.' >&2
  exit 1
fi
if [[ "$(grep -c '"technique.patchmire.scrap_bloom"' <<<"$CHAMPION_LOADOUT_RESULT")" -ne 4 ]]; then
  printf '%s\n' 'Shared Patchmire loadouts do not contain canonical Scrap Bloom.' >&2
  exit 1
fi
grep -Eq '^[[:space:]]*38[[:space:]]*$' <<<"$(tail -n 1 <<<"$TECHNIQUE_KNOWLEDGE_COUNT")"
grep -Eq '^[[:space:]]*12[[:space:]]*$' <<<"$(tail -n 1 <<<"$SHARED_TECHNIQUE_UNLOCK_COUNT")"
grep -Eq '^[[:space:]]*10[[:space:]]*$' <<<"$(tail -n 1 <<<"$HEALTH_STATE_COUNT")"
grep -Eq '^[[:space:]]*6[[:space:]]*$' <<<"$(tail -n 1 <<<"$HEALTH_REVISION_THREE_COUNT")"
grep -Eq '^[[:space:]]*18[[:space:]]*$' <<<"$(tail -n 1 <<<"$HEALTH_EVENT_COUNT")"
grep -Eq '^[[:space:]]*6[[:space:]]*$' <<<"$(tail -n 1 <<<"$HEALTH_CALL_COUNT")"
grep -Eq '^[[:space:]]*6[[:space:]]*$' <<<"$(tail -n 1 <<<"$PROGRESSION_STATE_COUNT")"
grep -Eq '^[[:space:]]*6[[:space:]]*$' <<<"$(tail -n 1 <<<"$PROGRESSION_EVENT_COUNT")"
grep -Eq '^[[:space:]]*6[[:space:]]*$' <<<"$(tail -n 1 <<<"$TECHNIQUE_UNLOCK_COUNT")"
grep -Eq '^[[:space:]]*10[[:space:]]*$' <<<"$(tail -n 1 <<<"$PARTNER_COUNT")"
if [[ "$(grep -c '(none = ())' <<<"$TIME_FREEZE_RESULT")" -ne 10 ]]; then
  printf '%s\n' 'All ten shared partner clocks were not resumed after the library flow.' >&2
  exit 1
fi
grep -Eq '^[[:space:]]*6[[:space:]]*$' <<<"$(tail -n 1 <<<"$TUTORIAL_GRANT_COUNT")"
grep -Eq '^[[:space:]]*4[[:space:]]*$' <<<"$(tail -n 1 <<<"$COMPANION_REWARD_COUNT")"
grep -Eq '^[[:space:]]*4[[:space:]]*$' <<<"$(tail -n 1 <<<"$COMPANION_PROVENANCE_COUNT")"
grep -Eq '^[[:space:]]*4[[:space:]]*$' <<<"$(tail -n 1 <<<"$ACCUMULATED_FREEZE_COUNT")"
grep -Eq '^[[:space:]]*6[[:space:]]*$' <<<"$(tail -n 1 <<<"$CHAMPION_DECISION_COUNT")"
mapfile -t CHAMPION_DECISION_COMMAND_IDS < <(
  grep -oE '[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}' \
    <<<"$CHAMPION_DECISION_RESULT"
)
if [[ "${#CHAMPION_DECISION_COMMAND_IDS[@]}" -ne 6 ]]; then
  printf '%s\n' 'Expected exactly six command IDs in the Champion decision ledger.' >&2
  exit 1
fi
for champion_command_id in "${CHAMPION_DECISION_COMMAND_IDS[@]}"; do
  if [[ "$(grep -c "$champion_command_id" <<<"$CHAMPION_EVOLUTION_COMMAND_RESULT")" -ne 1 ]]; then
    printf 'Champion decision command is missing or duplicated in processed_command: %s\n' \
      "$champion_command_id" >&2
    exit 1
  fi
done
if [[ "$(grep -c '"route.cinderlyn.rampartusk"' <<<"$CHAMPION_DECISION_RESULT")" -ne 2 ]]; then
  printf '%s\n' 'Expected exactly two immutable Cinderlyn-to-Rampartusk decision snapshots.' >&2
  exit 1
fi
if [[ "$(grep -c '"route.mirebit.patchmire"' <<<"$CHAMPION_DECISION_RESULT")" -ne 2 ]] || \
  [[ "$(grep -c '"route.cinderlyn.patchmire"' <<<"$CHAMPION_DECISION_RESULT")" -ne 2 ]]; then
  printf '%s\n' 'Expected two Mirebit and two Cinderlyn immutable Patchmire decision snapshots.' >&2
  exit 1
fi
if [[ "$(grep -c '"requirements.cinderlyn.rampartusk"' <<<"$CHAMPION_DECISION_RESULT")" -ne 2 ]] || \
  [[ "$(grep -c '"species.cinderlyn"' <<<"$CHAMPION_DECISION_RESULT")" -ne 4 ]] || \
  [[ "$(grep -c '"species.mirebit"' <<<"$CHAMPION_DECISION_RESULT")" -ne 2 ]] || \
  [[ "$(grep -c '"Rookie"' <<<"$CHAMPION_DECISION_RESULT")" -ne 6 ]] || \
  [[ "$(grep -c '"species.rampartusk"' <<<"$CHAMPION_DECISION_RESULT")" -ne 2 ]] || \
  [[ "$(grep -c '"species.patchmire"' <<<"$CHAMPION_DECISION_RESULT")" -ne 4 ]] || \
  [[ "$(grep -c '"Champion"' <<<"$CHAMPION_DECISION_RESULT")" -ne 6 ]]; then
  printf '%s\n' 'Champion decision provenance does not match the canonical route.' >&2
  exit 1
fi
if [[ "$(grep -cE '\|[[:space:]]*[3-9][0-9][[:space:]]*\|[[:space:]]*30[[:space:]]*\|' <<<"$CHAMPION_DECISION_RESULT")" -ne 2 ]]; then
  printf '%s\n' 'Fast Champion decisions did not satisfy the test-only resonance threshold.' >&2
  exit 1
fi
if [[ "$(grep -c 'guardian_mastery' <<<"$CHAMPION_DECISION_RESULT")" -ne 2 ]] || \
  [[ "$(grep -Fc '"progression.level":3' <<<"$CHAMPION_DECISION_RESULT")" -ne 6 ]] || \
  [[ "$(grep -Fc '"combat.practice_battle_count":1' <<<"$CHAMPION_DECISION_RESULT")" -ne 6 ]] || \
  [[ "$(grep -Fc '"training.guardian_intercept_count":1' <<<"$CHAMPION_DECISION_RESULT")" -ne 2 ]] || \
  [[ "$(grep -Fc '"health.is_healthy":true' <<<"$CHAMPION_DECISION_RESULT")" -ne 6 ]] || \
  [[ "$(grep -Fc '"evolution.patchmire_recovery_signal_ready":true' <<<"$CHAMPION_DECISION_RESULT")" -ne 4 ]] || \
  [[ "$(grep -c '"pulseglass-foundation-1"' <<<"$CHAMPION_DECISION_RESULT")" -ne 6 ]]; then
  printf '%s\n' 'Champion decision metric snapshots or version provenance are incomplete.' >&2
  exit 1
fi
if [[ "$(grep -c '"training.guardian_intercept"' <<<"$GUARDIAN_TRAINING_RESULT")" -ne 2 ]]; then
  printf '%s\n' 'Expected exactly two shared Guardian Intercept evidence rows.' >&2
  exit 1
fi

printf 'Shared fast G3/G4/G5/G6/G7/G8/G9/G10/G11 smoke passed: server=%s database=%s\n' "$SERVER" "$DATABASE"
