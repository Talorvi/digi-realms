#!/usr/bin/env bash
set -euo pipefail

export PATH="$HOME/.local/bin:$PATH"
DB_PORT="${SPACETIME_WEB_SMOKE_DB_PORT:-3104}"
WEB_PORT="${SPACETIME_WEB_SMOKE_WEB_PORT:-4175}"
DB_SERVER="http://127.0.0.1:${DB_PORT}"
WEB_SERVER="http://127.0.0.1:${WEB_PORT}"
DATABASE="digital-realms-web-smoke-$(date +%s)-$$"
TEMP_DIR="$(mktemp -d)"
SMOKE_MODULE="$TEMP_DIR/game-module"
DB_LOG="$TEMP_DIR/spacetimedb.log"
WEB_LOG="$TEMP_DIR/vite.log"
DB_PID=""
WEB_PID=""

uuid_call_arg() {
  local uuid="$1"
  local decimal
  decimal="$(python3 -c "print(int('$uuid'.replace('-', ''), 16))")"
  printf '[%s]' "$decimal"
}

cleanup() {
  local status=$?
  if [[ "$status" -ne 0 ]]; then
    printf '%s\n' '--- SpaceTimeDB smoke log after failure ---' >&2
    cat "$DB_LOG" >&2 2>/dev/null || true
    printf '%s\n' '--- Vite smoke log after failure ---' >&2
    cat "$WEB_LOG" >&2 2>/dev/null || true
  fi
  for pid in "$WEB_PID" "$DB_PID"; do
    if [[ -n "$pid" ]] && kill -0 "$pid" 2>/dev/null; then
      kill "$pid" 2>/dev/null || true
    fi
  done
  for pid in "$WEB_PID" "$DB_PID"; do
    if [[ -n "$pid" ]]; then
      wait "$pid" 2>/dev/null || true
    fi
  done
  rm -rf "$TEMP_DIR"
  return "$status"
}
trap cleanup EXIT INT TERM

bash tools/spacetime/create-fast-test-module.sh "$SMOKE_MODULE"

for port in "$DB_PORT" "$WEB_PORT"; do
  if ss -ltn 2>/dev/null | grep -q ":${port}"; then
    printf 'Required smoke-test port is already occupied: %s\n' "$port" >&2
    exit 1
  fi
done

spacetime start \
  --data-dir "$TEMP_DIR/database" \
  --non-interactive \
  --listen-addr "127.0.0.1:${DB_PORT}" >"$DB_LOG" 2>&1 &
DB_PID=$!

for _ in {1..120}; do
  if curl --silent --fail --connect-timeout 1 --max-time 2 "$DB_SERVER/v1/ping" >/dev/null 2>&1; then
    break
  fi
  if ! kill -0 "$DB_PID" 2>/dev/null; then
    cat "$DB_LOG" >&2
    exit 1
  fi
  sleep 0.25
done

spacetime publish \
  --no-config \
  --server "$DB_SERVER" \
  --module-path "$SMOKE_MODULE" \
  --delete-data=on-conflict \
  --yes \
  "$DATABASE"

pushd apps/web >/dev/null
VITE_DIGITAL_REALMS_ENV=local \
VITE_LOG_LEVEL=debug \
VITE_SPACETIME_SERVER_URL="$DB_SERVER" \
VITE_SPACETIME_DATABASE="$DATABASE" \
VITE_CONTENT_RELEASE=web-smoke \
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

if [[ "${SPACETIME_WEB_SMOKE_SKIP_E2E:-0}" != "1" ]]; then
  PLAYWRIGHT_BASE_URL="$WEB_SERVER" \
    bash tools/playwright/run-e2e.sh \
    --config=playwright.cross-stack.config.ts \
    --grep='connects through generated bindings|registers a private player|persists a terrarium background|resolves universal and origin-line events|selects and preserves the positive Mirebit route|selects Patchmire from Cinderlyn|uses a fixed daily window|records an exhaustion care mistake while the player is offline|starts a private expedition|shows the shared fixed calendar'

  PLAYWRIGHT_BASE_URL="$WEB_SERVER" \
    bash tools/playwright/run-e2e.sh \
    --config=playwright.cross-stack.mobile.config.ts \
    --grep='registers a private player|persists a terrarium background|selects and preserves the positive Mirebit route|selects Patchmire from Cinderlyn|uses a fixed daily window|starts a private expedition|shows the shared fixed calendar'
fi

RESULT="$(spacetime sql \
  --no-config \
  --server "$DB_SERVER" \
  "$DATABASE" \
  'SELECT ping_count, last_ping_request_id FROM module_info')"
printf '%s\n' "$RESULT"
if [[ "${SPACETIME_WEB_SMOKE_SKIP_E2E:-0}" == "1" ]]; then
  grep -Eq '^[[:space:]]*0[[:space:]]*\|' <<<"$RESULT"
else
  grep -Eq '^[[:space:]]*[1-9][0-9]*[[:space:]]*\|' <<<"$RESULT"
  grep -q 'web-diagnostic-' <<<"$RESULT"
fi

CLI_USERNAME="cli_$(date +%s)_$(( $$ % 1000 ))"
spacetime call \
  --no-config \
  --server "$DB_SERVER" \
  --yes \
  "$DATABASE" \
  register_player \
  "$CLI_USERNAME" \
  'CLI Player' \
  UTC \
  en

set +e
DUPLICATE_REGISTRATION="$(spacetime call \
  --no-config \
  --server "$DB_SERVER" \
  --yes \
  "$DATABASE" \
  register_player \
  "${CLI_USERNAME}_other" \
  'Duplicate CLI Player' \
  UTC \
  en 2>&1)"
DUPLICATE_STATUS=$?
set -e
if [[ "$DUPLICATE_STATUS" -eq 0 ]]; then
  printf '%s\n' 'Repeated registration unexpectedly succeeded.' >&2
  exit 1
fi
grep -q 'player.already_registered' <<<"$DUPLICATE_REGISTRATION"

spacetime call \
  --no-config \
  --server "$DB_SERVER" \
  --yes \
  "$DATABASE" \
  update_player_profile \
  'CLI Updated' \
  Europe/Warsaw \
  pl-PL

spacetime call \
  --no-config \
  --server "$DB_SERVER" \
  --yes \
  "$DATABASE" \
  choose_starter_egg \
  starter.pulseglass.first_signal

set +e
DUPLICATE_STARTER="$(spacetime call \
  --no-config \
  --server "$DB_SERVER" \
  --yes \
  "$DATABASE" \
  choose_starter_egg \
  starter.pulseglass.first_signal 2>&1)"
DUPLICATE_STARTER_STATUS=$?
set -e
if [[ "$DUPLICATE_STARTER_STATUS" -eq 0 ]]; then
  printf '%s\n' 'Repeated starter selection unexpectedly succeeded.' >&2
  exit 1
fi
grep -q 'starter.already_chosen' <<<"$DUPLICATE_STARTER"

CLI_EGG_QUERY="$(spacetime sql \
  --no-config \
  --server "$DB_SERVER" \
  "$DATABASE" \
  "SELECT owned_egg.id FROM owned_egg JOIN player ON owned_egg.player_id = player.id WHERE player.username = '$CLI_USERNAME'")"
printf '%s\n' "$CLI_EGG_QUERY"
CLI_EGG_ID="$(grep -oE '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}' <<<"$CLI_EGG_QUERY" | head -n 1)"
if [[ -z "$CLI_EGG_ID" ]]; then
  printf '%s\n' 'Unable to resolve the CLI-owned Egg ID.' >&2
  exit 1
fi
CLI_EGG_ARG="$(uuid_call_arg "$CLI_EGG_ID")"

# The fast profile keeps a real one-second incubation boundary. Wait just long
# enough to verify acknowledgement independently from maturity.
sleep 2

set +e
MISSING_ACKNOWLEDGEMENT="$(spacetime call \
  --no-config \
  --server "$DB_SERVER" \
  --yes \
  "$DATABASE" \
  hatch_egg \
  "$CLI_EGG_ARG" 2>&1)"
MISSING_ACKNOWLEDGEMENT_STATUS=$?
set -e
if [[ "$MISSING_ACKNOWLEDGEMENT_STATUS" -eq 0 ]]; then
  printf '%s\n' 'An Egg hatched without acknowledgement.' >&2
  exit 1
fi
grep -q 'egg.acknowledgement_missing' <<<"$MISSING_ACKNOWLEDGEMENT"

spacetime call \
  --no-config \
  --server "$DB_SERVER" \
  --yes \
  "$DATABASE" \
  acknowledge_egg \
  "$CLI_EGG_ARG"

spacetime call \
  --no-config \
  --server "$DB_SERVER" \
  --yes \
  "$DATABASE" \
  hatch_egg \
  "$CLI_EGG_ARG"

CLI_PET_QUERY="$(spacetime sql \
  --no-config \
  --server "$DB_SERVER" \
  "$DATABASE" \
  "SELECT pet.id FROM pet JOIN player ON pet.player_id = player.id WHERE player.username = '$CLI_USERNAME'")"
printf '%s\n' "$CLI_PET_QUERY"
CLI_PET_ID="$(grep -oE '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}' <<<"$CLI_PET_QUERY" | head -n 1)"
if [[ -z "$CLI_PET_ID" ]]; then
  printf '%s\n' 'Unable to resolve the CLI-owned partner ID.' >&2
  exit 1
fi
CLI_PET_ARG="$(uuid_call_arg "$CLI_PET_ID")"

FEED_COMMAND_ID="$(cat /proc/sys/kernel/random/uuid)"
spacetime call --no-config --server "$DB_SERVER" --yes "$DATABASE" \
  feed_partner "$FEED_COMMAND_ID" "$CLI_PET_ARG" food.balanced_meal
spacetime call --no-config --server "$DB_SERVER" --yes "$DATABASE" \
  feed_partner "$FEED_COMMAND_ID" "$CLI_PET_ARG" food.balanced_meal

TRAIN_COMMAND_ID="$(cat /proc/sys/kernel/random/uuid)"
SECOND_TRAIN_COMMAND_ID="$(cat /proc/sys/kernel/random/uuid)"
CLEAN_COMMAND_ID="$(cat /proc/sys/kernel/random/uuid)"
spacetime call --no-config --server "$DB_SERVER" --yes "$DATABASE" \
  train_partner "$TRAIN_COMMAND_ID" "$CLI_PET_ARG" training.pulse_focus
spacetime call --no-config --server "$DB_SERVER" --yes "$DATABASE" \
  train_partner "$SECOND_TRAIN_COMMAND_ID" "$CLI_PET_ARG" training.pulse_focus
spacetime call --no-config --server "$DB_SERVER" --yes "$DATABASE" \
  train_partner "$SECOND_TRAIN_COMMAND_ID" "$CLI_PET_ARG" training.pulse_focus
spacetime call --no-config --server "$DB_SERVER" --yes "$DATABASE" \
  clean_partner "$CLEAN_COMMAND_ID" "$CLI_PET_ARG"

for _ in {1..40}; do
  CLI_SPECIES_RESULT="$(spacetime sql \
    --no-config \
    --server "$DB_SERVER" \
    "$DATABASE" \
    "SELECT species_key FROM pet WHERE id = '$CLI_PET_ID'")"
  if grep -q '"species.pollen"' <<<"$CLI_SPECIES_RESULT"; then
    break
  fi
  sleep 0.25
done
printf '%s\n' "$CLI_SPECIES_RESULT"
grep -q '"species.pollen"' <<<"$CLI_SPECIES_RESULT"

AUTOMATIC_EVOLUTION_RESULT="$(spacetime sql \
  --no-config \
  --server "$DB_SERVER" \
  "$DATABASE" \
  "SELECT outcome, selected_route_key, target_species_key, selection_reason FROM partner_evolution_window_result WHERE pet_id = '$CLI_PET_ID'")"
printf '%s\n' "$AUTOMATIC_EVOLUTION_RESULT"
grep -q '"evolved"' <<<"$AUTOMATIC_EVOLUTION_RESULT"
grep -q '"route.blinkseed.pollen"' <<<"$AUTOMATIC_EVOLUTION_RESULT"
grep -q '"species.pollen"' <<<"$AUTOMATIC_EVOLUTION_RESULT"
grep -q '"single_route_due"' <<<"$AUTOMATIC_EVOLUTION_RESULT"

ENVIRONMENT_COMMAND_ID="$(cat /proc/sys/kernel/random/uuid)"
SECOND_ENVIRONMENT_COMMAND_ID="$(cat /proc/sys/kernel/random/uuid)"
spacetime call --no-config --server "$DB_SERVER" --yes "$DATABASE" \
  interact_with_environment "$ENVIRONMENT_COMMAND_ID" "$CLI_PET_ARG" environment.warm_lamp
sleep 2
spacetime call --no-config --server "$DB_SERVER" --yes "$DATABASE" \
  interact_with_environment "$SECOND_ENVIRONMENT_COMMAND_ID" "$CLI_PET_ARG" environment.warm_lamp
spacetime call --no-config --server "$DB_SERVER" --yes "$DATABASE" \
  interact_with_environment "$SECOND_ENVIRONMENT_COMMAND_ID" "$CLI_PET_ARG" environment.warm_lamp

set +e
REUSED_COMMAND="$(spacetime call --no-config --server "$DB_SERVER" --yes "$DATABASE" \
  clean_partner "$FEED_COMMAND_ID" "$CLI_PET_ARG" 2>&1)"
REUSED_COMMAND_STATUS=$?
set -e
if [[ "$REUSED_COMMAND_STATUS" -eq 0 ]]; then
  printf '%s\n' 'A command ID reused for another reducer unexpectedly succeeded.' >&2
  exit 1
fi
grep -q 'command.id_reused' <<<"$REUSED_COMMAND"

LEDGER_RESULT="$(spacetime sql \
  --no-config \
  --server "$DB_SERVER" \
  "$DATABASE" \
  "SELECT command_id, reducer_name FROM processed_command WHERE command_id = '$FEED_COMMAND_ID'")"
printf '%s\n' "$LEDGER_RESULT"
grep -q '"feed_partner"' <<<"$LEDGER_RESULT"
if [[ "$(grep -c "$FEED_COMMAND_ID" <<<"$LEDGER_RESULT")" -ne 1 ]]; then
  printf '%s\n' 'The duplicate feed command was recorded more than once.' >&2
  exit 1
fi

if [[ "$(grep -c '"route.blinkseed.pollen"' <<<"$AUTOMATIC_EVOLUTION_RESULT")" -ne 1 ]]; then
  printf '%s\n' 'The automatic Blinkseed evolution was recorded more than once.' >&2
  exit 1
fi

PROVENANCE_RESULT="$(spacetime sql \
  --no-config \
  --server "$DB_SERVER" \
  "$DATABASE" \
  "SELECT partner_provenance.origin_egg_id, partner_provenance.starter_key, partner_provenance.origin_line_key, partner_provenance.provenance_source, partner_provenance.content_release, partner_provenance.ruleset_version FROM partner_provenance JOIN player ON partner_provenance.player_id = player.id WHERE player.username = '$CLI_USERNAME'")"
printf '%s\n' "$PROVENANCE_RESULT"
grep -q "$CLI_EGG_ID" <<<"$PROVENANCE_RESULT"
grep -q '"starter.pulseglass.first_signal"' <<<"$PROVENANCE_RESULT"
grep -q '"line.pulseglass"' <<<"$PROVENANCE_RESULT"
grep -q '"hatch"' <<<"$PROVENANCE_RESULT"
grep -q '"pulseglass-foundation-1"' <<<"$PROVENANCE_RESULT"

RANDOM_EVENT_SELECTION_RESULT="$(spacetime sql \
  --no-config \
  --server "$DB_SERVER" \
  "$DATABASE" \
  "SELECT random_event_selection.trigger_reason, random_event_selection.trigger_ref, random_event_selection.form_sequence, random_event_selection.origin_line_key, random_event_selection.catalog_key, random_event_selection.catalog_version, random_event_selection.eligible_count, random_event_selection.selected_event_key, random_event_selection.selected_definition_version, random_event_selection.selected_scope, random_event_selection.scope_roll, random_event_selection.scope_total_weight, random_event_selection.event_roll, random_event_selection.event_total_weight, random_event_selection.random_seed_at FROM random_event_selection JOIN player ON random_event_selection.player_id = player.id WHERE player.username = '$CLI_USERNAME'")"
printf '%s\n' "$RANDOM_EVENT_SELECTION_RESULT"
grep -q '"evolution.entered_form"' <<<"$RANDOM_EVENT_SELECTION_RESULT"
grep -q 'evolution-schedule:' <<<"$RANDOM_EVENT_SELECTION_RESULT"
grep -q '"line.pulseglass"' <<<"$RANDOM_EVENT_SELECTION_RESULT"
grep -q '"event_catalog.pulseglass.foundation"' <<<"$RANDOM_EVENT_SELECTION_RESULT"
grep -q '"pulseglass-foundation-1"' <<<"$RANDOM_EVENT_SELECTION_RESULT"
grep -Eq '[|[:space:]]3[[:space:]]*\|' <<<"$RANDOM_EVENT_SELECTION_RESULT"
grep -Eq '"event\.(universal\.quiet_observation|pulseglass\.first_pulse_echo|pollen\.repeated_reply)"' <<<"$RANDOM_EVENT_SELECTION_RESULT"
grep -Eq '"(universal|origin_line|species)"' <<<"$RANDOM_EVENT_SELECTION_RESULT"
grep -Eq '[|[:space:]]440[[:space:]]*\|' <<<"$RANDOM_EVENT_SELECTION_RESULT"
if [[ "$(grep -c '"evolution.entered_form"' <<<"$RANDOM_EVENT_SELECTION_RESULT")" -ne 1 ]]; then
  printf '%s\n' 'The duplicate evolution command created duplicate event selections.' >&2
  exit 1
fi

RANDOM_EVENT_CANDIDATE_RESULT="$(spacetime sql \
  --no-config \
  --server "$DB_SERVER" \
  "$DATABASE" \
  "SELECT random_event_selection_candidate.event_key, random_event_selection_candidate.definition_version, random_event_selection_candidate.primary_scope, random_event_selection_candidate.rarity_weight, random_event_selection_candidate.scope_budget, random_event_selection_candidate.selected FROM random_event_selection_candidate JOIN player ON random_event_selection_candidate.player_id = player.id WHERE player.username = '$CLI_USERNAME'")"
printf '%s\n' "$RANDOM_EVENT_CANDIDATE_RESULT"
grep -q '"event.universal.quiet_observation"' <<<"$RANDOM_EVENT_CANDIDATE_RESULT"
grep -q '"event.pulseglass.first_pulse_echo"' <<<"$RANDOM_EVENT_CANDIDATE_RESULT"
grep -q '"event.pollen.repeated_reply"' <<<"$RANDOM_EVENT_CANDIDATE_RESULT"
grep -q '"universal"' <<<"$RANDOM_EVENT_CANDIDATE_RESULT"
grep -q '"origin_line"' <<<"$RANDOM_EVENT_CANDIDATE_RESULT"
grep -q '"species"' <<<"$RANDOM_EVENT_CANDIDATE_RESULT"
if [[ "$(grep -c '"event\.' <<<"$RANDOM_EVENT_CANDIDATE_RESULT")" -ne 3 ]]; then
  printf '%s\n' 'The Pollen event selection did not persist exactly three eligible candidates.' >&2
  exit 1
fi
if [[ "$(grep -c 'true' <<<"$RANDOM_EVENT_CANDIDATE_RESULT")" -ne 1 ]]; then
  printf '%s\n' 'The event candidate ledger did not mark exactly one selected definition.' >&2
  exit 1
fi

RANDOM_EVENT_INSTANCE_RESULT="$(spacetime sql \
  --no-config \
  --server "$DB_SERVER" \
  "$DATABASE" \
  "SELECT random_event_instance.id, random_event_instance.event_key, random_event_instance.definition_version, random_event_instance.shape, random_event_instance.status, random_event_instance.display_name, random_event_instance.summary, random_event_instance.response_deadline, random_event_instance.default_choice_key, random_event_instance.resolved_choice_key, random_event_instance.resolution_source, random_event_instance.resolved_at FROM random_event_instance JOIN player ON random_event_instance.player_id = player.id WHERE player.username = '$CLI_USERNAME'")"
printf '%s\n' "$RANDOM_EVENT_INSTANCE_RESULT"
grep -Eq '"event\.(universal\.quiet_observation|pulseglass\.first_pulse_echo|pollen\.repeated_reply)"' <<<"$RANDOM_EVENT_INSTANCE_RESULT"
grep -Eq '"(automatic|choice|timed_choice)"' <<<"$RANDOM_EVENT_INSTANCE_RESULT"
RANDOM_EVENT_INSTANCE_ID="$(grep -oE '"[^"]+:random_event:[0-9]+"' <<<"$RANDOM_EVENT_INSTANCE_RESULT" | head -n 1 | tr -d '"')"
if [[ -z "$RANDOM_EVENT_INSTANCE_ID" ]]; then
  printf '%s\n' 'The selected definition did not materialize exactly one event instance.' >&2
  exit 1
fi

RANDOM_EVENT_CHOICE_RESULT="$(spacetime sql \
  --no-config \
  --server "$DB_SERVER" \
  "$DATABASE" \
  "SELECT choice_key, display_name, summary, ordinal, is_default FROM random_event_instance_choice WHERE instance_id = '$RANDOM_EVENT_INSTANCE_ID'")"
printf '%s\n' "$RANDOM_EVENT_CHOICE_RESULT"

RANDOM_EVENT_OUTCOME_SNAPSHOT_RESULT="$(spacetime sql \
  --no-config \
  --server "$DB_SERVER" \
  "$DATABASE" \
  "SELECT choice_key, ordinal, operator, reference_key, numeric_delta FROM random_event_instance_outcome WHERE instance_id = '$RANDOM_EVENT_INSTANCE_ID'")"
printf '%s\n' "$RANDOM_EVENT_OUTCOME_SNAPSHOT_RESULT"
if [[ "$(grep -cE '"(research_clue|growth_timer_delta|evolution_evidence|journal_observation|environment_exposure)"' <<<"$RANDOM_EVENT_OUTCOME_SNAPSHOT_RESULT")" -ne 6 ]]; then
  printf '%s\n' 'The Pollen event did not snapshot all six choice outcomes.' >&2
  exit 1
fi
grep -q '"choice.pollen.compare"' <<<"$RANDOM_EVENT_OUTCOME_SNAPSHOT_RESULT"
grep -q '"choice.pollen.wait"' <<<"$RANDOM_EVENT_OUTCOME_SNAPSHOT_RESULT"
grep -q '"environment.event.imperfect_reply"' <<<"$RANDOM_EVENT_OUTCOME_SNAPSHOT_RESULT"
grep -q '"evidence.pollen.response_consistency"' <<<"$RANDOM_EVENT_OUTCOME_SNAPSHOT_RESULT"
grep -q '"evidence.pollen.adaptive_listening"' <<<"$RANDOM_EVENT_OUTCOME_SNAPSHOT_RESULT"

if grep -q '"timed_choice"' <<<"$RANDOM_EVENT_INSTANCE_RESULT"; then
  if [[ "$(grep -c '"choice\.' <<<"$RANDOM_EVENT_CHOICE_RESULT")" -ne 2 ]]; then
    printf '%s\n' 'An offered event did not expose exactly two snapshotted legal choices.' >&2
    exit 1
  fi
  RANDOM_EVENT_CHOICE_KEY="$(grep -oE '"choice\.[^"]+"' <<<"$RANDOM_EVENT_CHOICE_RESULT" | head -n 1 | tr -d '"')"
  sleep 2
  RESOLVE_EVENT_COMMAND_ID="$(cat /proc/sys/kernel/random/uuid)"
  spacetime call --no-config --server "$DB_SERVER" --yes "$DATABASE" \
    resolve_random_event "$RESOLVE_EVENT_COMMAND_ID" "$RANDOM_EVENT_INSTANCE_ID" "$RANDOM_EVENT_CHOICE_KEY"
  spacetime call --no-config --server "$DB_SERVER" --yes "$DATABASE" \
    resolve_random_event "$RESOLVE_EVENT_COMMAND_ID" "$RANDOM_EVENT_INSTANCE_ID" "$RANDOM_EVENT_CHOICE_KEY"

  RANDOM_EVENT_RESOLUTION_RESULT="$(spacetime sql \
    --no-config \
    --server "$DB_SERVER" \
    "$DATABASE" \
    "SELECT status, resolved_choice_key, resolution_source, resolved_at FROM random_event_instance WHERE id = '$RANDOM_EVENT_INSTANCE_ID'")"
  printf '%s\n' "$RANDOM_EVENT_RESOLUTION_RESULT"
  grep -q '"expired"' <<<"$RANDOM_EVENT_RESOLUTION_RESULT"
  grep -q '"choice.pollen.wait"' <<<"$RANDOM_EVENT_RESOLUTION_RESULT"
  grep -q '"expiry_default"' <<<"$RANDOM_EVENT_RESOLUTION_RESULT"

  RESOLVE_EVENT_LEDGER="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
    "SELECT command_id, reducer_name, result_ref FROM processed_command WHERE command_id = '$RESOLVE_EVENT_COMMAND_ID'")"
  printf '%s\n' "$RESOLVE_EVENT_LEDGER"
  grep -q '"resolve_random_event"' <<<"$RESOLVE_EVENT_LEDGER"
  if [[ "$(grep -c "$RESOLVE_EVENT_COMMAND_ID" <<<"$RESOLVE_EVENT_LEDGER")" -ne 1 ]]; then
    printf '%s\n' 'A retried event resolution was recorded more than once.' >&2
    exit 1
  fi

  RANDOM_EVENT_OUTCOME_EVIDENCE_RESULT="$(spacetime sql \
    --no-config \
    --server "$DB_SERVER" \
    "$DATABASE" \
    "SELECT choice_key, resolution_source, operator, state_domain, state_revision_before, state_revision_after, public_summary FROM random_event_outcome_evidence WHERE instance_id = '$RANDOM_EVENT_INSTANCE_ID'")"
  printf '%s\n' "$RANDOM_EVENT_OUTCOME_EVIDENCE_RESULT"
  if [[ "$(grep -c '"choice.pollen.wait"' <<<"$RANDOM_EVENT_OUTCOME_EVIDENCE_RESULT")" -ne 3 ]]; then
    printf '%s\n' 'The safe-default choice did not apply exactly three outcome records.' >&2
    exit 1
  fi
  if [[ "$(grep -c '"expiry_default"' <<<"$RANDOM_EVENT_OUTCOME_EVIDENCE_RESULT")" -ne 3 ]]; then
    printf '%s\n' 'The outcome evidence did not retain server-authoritative expiry provenance.' >&2
    exit 1
  fi
  grep -q '"journal_observation"' <<<"$RANDOM_EVENT_OUTCOME_EVIDENCE_RESULT"
  grep -q '"environment_exposure"' <<<"$RANDOM_EVENT_OUTCOME_EVIDENCE_RESULT"
  grep -q '"evolution_evidence"' <<<"$RANDOM_EVENT_OUTCOME_EVIDENCE_RESULT"
  if grep -Eq '"(item_grant|health_condition|injury|lifespan_delta)"' <<<"$RANDOM_EVENT_OUTCOME_EVIDENCE_RESULT"; then
    printf '%s\n' 'A reserved outcome capability was applied during the G3 smoke.' >&2
    exit 1
  fi

  JOURNAL_OUTCOME_RESULT="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
    "SELECT observation_key, revision, text FROM partner_journal_observation WHERE instance_id = '$RANDOM_EVENT_INSTANCE_ID'")"
  printf '%s\n' "$JOURNAL_OUTCOME_RESULT"
  grep -q '"journal.event.pollen_imperfect_reply"' <<<"$JOURNAL_OUTCOME_RESULT"
  grep -Eq '[|[:space:]]1[[:space:]]*\|' <<<"$JOURNAL_OUTCOME_RESULT"

  EVOLUTION_EVIDENCE_OUTCOME_RESULT="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
    "SELECT evidence_key, requested_delta, applied_delta, value_before, value_after, state_revision_before, state_revision_after FROM partner_evolution_evidence_event WHERE instance_id = '$RANDOM_EVENT_INSTANCE_ID'")"
  printf '%s\n' "$EVOLUTION_EVIDENCE_OUTCOME_RESULT"
  grep -q '"evidence.pollen.adaptive_listening"' <<<"$EVOLUTION_EVIDENCE_OUTCOME_RESULT"
  grep -Eq '[|[:space:]]1[[:space:]]*\|[[:space:]]1[[:space:]]*\|[[:space:]]0[[:space:]]*\|[[:space:]]1[[:space:]]*\|[[:space:]]0[[:space:]]*\|[[:space:]]1[[:space:]]*$' <<<"$EVOLUTION_EVIDENCE_OUTCOME_RESULT"

  GROWTH_OUTCOME_RESULT="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
    "SELECT COUNT(*) AS growth_count FROM partner_growth_event WHERE instance_id = '$RANDOM_EVENT_INSTANCE_ID'")"
  printf '%s\n' "$GROWTH_OUTCOME_RESULT"
  grep -Eq '^[[:space:]]*0[[:space:]]*$' <<<"$GROWTH_OUTCOME_RESULT"
else
  grep -q '"automatic"' <<<"$RANDOM_EVENT_INSTANCE_RESULT"
  grep -q '"resolved"' <<<"$RANDOM_EVENT_INSTANCE_RESULT"
  grep -q '"automatic"' <<<"$RANDOM_EVENT_INSTANCE_RESULT"
  if grep -q '"choice\.' <<<"$RANDOM_EVENT_CHOICE_RESULT"; then
    printf '%s\n' 'An automatic event unexpectedly exposed choices.' >&2
    exit 1
  fi
fi

DISMISS_EVENT_COMMAND_ID="$(cat /proc/sys/kernel/random/uuid)"
spacetime call --no-config --server "$DB_SERVER" --yes "$DATABASE" \
  dismiss_random_event "$DISMISS_EVENT_COMMAND_ID" "$RANDOM_EVENT_INSTANCE_ID"
spacetime call --no-config --server "$DB_SERVER" --yes "$DATABASE" \
  dismiss_random_event "$DISMISS_EVENT_COMMAND_ID" "$RANDOM_EVENT_INSTANCE_ID"

RANDOM_EVENT_DISMISS_RESULT="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
  "SELECT status, dismissed_at FROM random_event_instance WHERE id = '$RANDOM_EVENT_INSTANCE_ID'")"
printf '%s\n' "$RANDOM_EVENT_DISMISS_RESULT"
grep -q '"dismissed"' <<<"$RANDOM_EVENT_DISMISS_RESULT"

DISMISS_EVENT_LEDGER="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
  "SELECT command_id, reducer_name, result_ref FROM processed_command WHERE command_id = '$DISMISS_EVENT_COMMAND_ID'")"
printf '%s\n' "$DISMISS_EVENT_LEDGER"
grep -q '"dismiss_random_event"' <<<"$DISMISS_EVENT_LEDGER"
if [[ "$(grep -c "$DISMISS_EVENT_COMMAND_ID" <<<"$DISMISS_EVENT_LEDGER")" -ne 1 ]]; then
  printf '%s\n' 'A retried event dismissal was recorded more than once.' >&2
  exit 1
fi

CARE_EVIDENCE_RESULT="$(spacetime sql \
  --no-config \
  --server "$DB_SERVER" \
  "$DATABASE" \
  "SELECT care_evidence_event.command_id, care_evidence_event.kind, care_evidence_event.action_key, care_evidence_event.form_sequence, care_evidence_event.state_revision_before, care_evidence_event.state_revision_after FROM care_evidence_event JOIN player ON care_evidence_event.player_id = player.id WHERE player.username = '$CLI_USERNAME'")"
printf '%s\n' "$CARE_EVIDENCE_RESULT"
for kind in feed train clean; do
  grep -q "\"$kind\"" <<<"$CARE_EVIDENCE_RESULT"
done
if [[ "$(grep -cE '"(feed|train|clean)"' <<<"$CARE_EVIDENCE_RESULT")" -ne 4 ]]; then
  printf '%s\n' 'The CLI partner did not receive exactly four successful care evidence events.' >&2
  exit 1
fi
if [[ "$(grep -c "$FEED_COMMAND_ID" <<<"$CARE_EVIDENCE_RESULT")" -ne 1 ]]; then
  printf '%s\n' 'The duplicate feed command created duplicate care evidence.' >&2
  exit 1
fi
if grep -qE '[|[:space:]]1[[:space:]]*\|' <<<"$CARE_EVIDENCE_RESULT"; then
  printf '%s\n' 'Pre-evolution care evidence was assigned to the wrong form sequence.' >&2
  exit 1
fi

PERSONALITY_STATE_RESULT="$(spacetime sql \
  --no-config \
  --server "$DB_SERVER" \
  "$DATABASE" \
  "SELECT partner_personality_state.courage, partner_personality_state.discipline, partner_personality_state.curiosity, partner_personality_state.sociability, partner_personality_state.patience, partner_personality_state.aggression, partner_personality_state.playfulness, partner_personality_state.resilience, partner_personality_state.content_release, partner_personality_state.ruleset_version FROM partner_personality_state JOIN player ON partner_personality_state.player_id = player.id WHERE player.username = '$CLI_USERNAME'")"
printf '%s\n' "$PERSONALITY_STATE_RESULT"
grep -Eq '[|[:space:]]210[[:space:]]*\|' <<<"$PERSONALITY_STATE_RESULT"
grep -Eq '[|[:space:]]175[[:space:]]*\|' <<<"$PERSONALITY_STATE_RESULT"
grep -q '"pulseglass-foundation-1"' <<<"$PERSONALITY_STATE_RESULT"

PERSONALITY_EVENT_RESULT="$(spacetime sql \
  --no-config \
  --server "$DB_SERVER" \
  "$DATABASE" \
  "SELECT partner_personality_event.command_id, partner_personality_event.form_sequence, partner_personality_event.impulse_key, partner_personality_event.source_action_key, partner_personality_event.repetition_index, partner_personality_event.multiplier, partner_personality_event.discipline_delta, partner_personality_event.patience_delta, partner_personality_event.discipline_after, partner_personality_event.patience_after FROM partner_personality_event JOIN player ON partner_personality_event.player_id = player.id WHERE player.username = '$CLI_USERNAME'")"
printf '%s\n' "$PERSONALITY_EVENT_RESULT"
grep -q "$TRAIN_COMMAND_ID" <<<"$PERSONALITY_EVENT_RESULT"
grep -q "$SECOND_TRAIN_COMMAND_ID" <<<"$PERSONALITY_EVENT_RESULT"
grep -q '"personality.training.pulse_focus"' <<<"$PERSONALITY_EVENT_RESULT"
grep -q '"training.pulse_focus"' <<<"$PERSONALITY_EVENT_RESULT"
grep -Eq '[|[:space:]]1000[[:space:]]*\|' <<<"$PERSONALITY_EVENT_RESULT"
grep -Eq '[|[:space:]]750[[:space:]]*\|' <<<"$PERSONALITY_EVENT_RESULT"
grep -Eq '[|[:space:]]120[[:space:]]*\|' <<<"$PERSONALITY_EVENT_RESULT"
grep -Eq '[|[:space:]]100[[:space:]]*\|' <<<"$PERSONALITY_EVENT_RESULT"
grep -Eq '[|[:space:]]90[[:space:]]*\|' <<<"$PERSONALITY_EVENT_RESULT"
grep -Eq '[|[:space:]]75[[:space:]]*\|' <<<"$PERSONALITY_EVENT_RESULT"
if [[ "$(grep -c '"personality.training.pulse_focus"' <<<"$PERSONALITY_EVENT_RESULT")" -ne 2 ]]; then
  printf '%s\n' 'The duplicate training command created duplicate personality evidence.' >&2
  exit 1
fi

ENVIRONMENT_STATE_RESULT="$(spacetime sql \
  --no-config \
  --server "$DB_SERVER" \
  "$DATABASE" \
  "SELECT partner_environment_state.state_revision, partner_environment_state.warmth, partner_environment_state.moisture, partner_environment_state.exploration, partner_environment_state.content_release, partner_environment_state.ruleset_version FROM partner_environment_state JOIN player ON partner_environment_state.player_id = player.id WHERE player.username = '$CLI_USERNAME'")"
printf '%s\n' "$ENVIRONMENT_STATE_RESULT"
grep -Eq '[|[:space:]]3[[:space:]]*\|' <<<"$ENVIRONMENT_STATE_RESULT"
grep -Eq '[|[:space:]](210|240)[[:space:]]*\|' <<<"$ENVIRONMENT_STATE_RESULT"
grep -Eq '[|[:space:]]40[[:space:]]*\|[[:space:]]80[[:space:]]*\|' <<<"$ENVIRONMENT_STATE_RESULT"
grep -q '"pulseglass-foundation-1"' <<<"$ENVIRONMENT_STATE_RESULT"

ENVIRONMENT_EVENT_RESULT="$(spacetime sql \
  --no-config \
  --server "$DB_SERVER" \
  "$DATABASE" \
  "SELECT partner_environment_event.command_id, partner_environment_event.form_sequence, partner_environment_event.exposure_key, partner_environment_event.repetition_index, partner_environment_event.multiplier, partner_environment_event.state_revision_before, partner_environment_event.state_revision_after, partner_environment_event.warmth_delta, partner_environment_event.moisture_delta, partner_environment_event.exploration_delta, partner_environment_event.warmth_after FROM partner_environment_event JOIN player ON partner_environment_event.player_id = player.id WHERE player.username = '$CLI_USERNAME'")"
printf '%s\n' "$ENVIRONMENT_EVENT_RESULT"
grep -q "$ENVIRONMENT_COMMAND_ID" <<<"$ENVIRONMENT_EVENT_RESULT"
grep -q "$SECOND_ENVIRONMENT_COMMAND_ID" <<<"$ENVIRONMENT_EVENT_RESULT"
grep -q '"environment.warm_lamp"' <<<"$ENVIRONMENT_EVENT_RESULT"
grep -q '"environment.event.imperfect_reply"' <<<"$ENVIRONMENT_EVENT_RESULT"
grep -Eq '[|[:space:]]1000[[:space:]]*\|' <<<"$ENVIRONMENT_EVENT_RESULT"
grep -Eq '[|[:space:]]120[[:space:]]*\|' <<<"$ENVIRONMENT_EVENT_RESULT"
grep -Eq '[|[:space:]](210|240)[[:space:]]*$' <<<"$ENVIRONMENT_EVENT_RESULT"
if [[ "$(grep -c '"environment.warm_lamp"' <<<"$ENVIRONMENT_EVENT_RESULT")" -ne 2 ]]; then
  printf '%s\n' 'The duplicate environment command created duplicate affinity evidence.' >&2
  exit 1
fi
if [[ "$(grep -c '"environment.event.imperfect_reply"' <<<"$ENVIRONMENT_EVENT_RESULT")" -ne 1 ]]; then
  printf '%s\n' 'The safe-default outcome did not create exactly one environment event.' >&2
  exit 1
fi

CARE_CALL_RESULT="$(spacetime sql \
  --no-config \
  --server "$DB_SERVER" \
  "$DATABASE" \
  "SELECT partner_care_call.call_key, partner_care_call.status, partner_care_call.resolution_command_id, partner_care_call.resolution_kind, partner_care_call.source, partner_care_call.can_generate_care_mistake FROM partner_care_call JOIN player ON partner_care_call.player_id = player.id WHERE player.username = '$CLI_USERNAME'")"
printf '%s\n' "$CARE_CALL_RESULT"
grep -q '"care_call.pollen.first_reply"' <<<"$CARE_CALL_RESULT"
grep -q '"care_call.pollen.followup_reply"' <<<"$CARE_CALL_RESULT"
grep -q "$ENVIRONMENT_COMMAND_ID" <<<"$CARE_CALL_RESULT"
grep -q "$SECOND_ENVIRONMENT_COMMAND_ID" <<<"$CARE_CALL_RESULT"
grep -q '"environment"' <<<"$CARE_CALL_RESULT"
grep -q '"evolution"' <<<"$CARE_CALL_RESULT"
grep -q 'false' <<<"$CARE_CALL_RESULT"
if [[ "$(grep -c '"resolved"' <<<"$CARE_CALL_RESULT")" -ne 2 ]]; then
  printf '%s\n' 'The two Pollen care calls were not resolved exactly once.' >&2
  exit 1
fi

CINDERLYN_READINESS_RESULT="$(spacetime sql \
  --no-config \
  --server "$DB_SERVER" \
  "$DATABASE" \
  'SELECT resonance_state, resonance_ready, resolved_care_calls, total_care_calls FROM my_pollen_cinderlyn_readiness')"
printf '%s\n' "$CINDERLYN_READINESS_RESULT"
grep -q '"ready"' <<<"$CINDERLYN_READINESS_RESULT"
grep -q 'true' <<<"$CINDERLYN_READINESS_RESULT"
grep -Eq '[|[:space:]]2[[:space:]]*\|[[:space:]]2[[:space:]]*$' <<<"$CINDERLYN_READINESS_RESULT"

for _ in {1..180}; do
  CLI_AUTOMATIC_ROOKIE_RESULT="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
    "SELECT species_key FROM pet WHERE id = '$CLI_PET_ID'")"
  if grep -q '"species.cinderlyn"' <<<"$CLI_AUTOMATIC_ROOKIE_RESULT"; then
    break
  fi
  sleep 0.25
done
printf '%s\n' "$CLI_AUTOMATIC_ROOKIE_RESULT"
grep -q '"species.cinderlyn"' <<<"$CLI_AUTOMATIC_ROOKIE_RESULT"

PRACTICE_COMMAND_ID="$(cat /proc/sys/kernel/random/uuid)"

CLI_TECHNIQUE_RESULT="$(spacetime sql \
  --no-config \
  --server "$DB_SERVER" \
  "$DATABASE" \
  "SELECT technique_key, source FROM partner_technique_knowledge WHERE pet_id = '$CLI_PET_ID'")"
CLI_LOADOUT_RESULT="$(spacetime sql \
  --no-config \
  --server "$DB_SERVER" \
  "$DATABASE" \
  "SELECT revision, slot_one, slot_two, strategy_one, strategy_two FROM partner_combat_loadout WHERE pet_id = '$CLI_PET_ID'")"
printf '%s\n%s\n' "$CLI_TECHNIQUE_RESULT" "$CLI_LOADOUT_RESULT"
if [[ "$(grep -c '"evolution"' <<<"$CLI_TECHNIQUE_RESULT")" -ne 2 ]]; then
  printf '%s\n' 'Rookie evolution did not create exactly two learned techniques.' >&2
  exit 1
fi
grep -q '"technique.cinderlyn.ember_packet"' <<<"$CLI_TECHNIQUE_RESULT"
grep -q '"technique.cinderlyn.ember_relay"' <<<"$CLI_TECHNIQUE_RESULT"
grep -Eq '^[[:space:]]*0[[:space:]]*\|' <<<"$(tail -n 1 <<<"$CLI_LOADOUT_RESULT")"

HEALTH_TRAIN_COMMAND_ID="$(cat /proc/sys/kernel/random/uuid)"
SECOND_HEALTH_TRAIN_COMMAND_ID="$(cat /proc/sys/kernel/random/uuid)"
HEALTH_TREATMENT_COMMAND_ID="$(cat /proc/sys/kernel/random/uuid)"
spacetime call --no-config --server "$DB_SERVER" --yes "$DATABASE" \
  train_partner "$HEALTH_TRAIN_COMMAND_ID" "$CLI_PET_ARG" training.overclock_sprint
spacetime call --no-config --server "$DB_SERVER" --yes "$DATABASE" \
  train_partner "$SECOND_HEALTH_TRAIN_COMMAND_ID" "$CLI_PET_ARG" training.overclock_sprint
spacetime call --no-config --server "$DB_SERVER" --yes "$DATABASE" \
  start_health_treatment "$HEALTH_TREATMENT_COMMAND_ID" "$CLI_PET_ARG" treatment.guided_recovery
spacetime call --no-config --server "$DB_SERVER" --yes "$DATABASE" \
  start_health_treatment "$HEALTH_TREATMENT_COMMAND_ID" "$CLI_PET_ARG" treatment.guided_recovery
sleep 1.1
spacetime call --no-config --server "$DB_SERVER" --yes "$DATABASE" \
  development_ping "health-recovery-$CLI_USERNAME"

CLI_HEALTH_RESULT="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
  "SELECT status, revision, condition_key, treatment_key, recovery_ready_at FROM partner_health_state WHERE pet_id = '$CLI_PET_ID'")"
CLI_HEALTH_EVENT_RESULT="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
  "SELECT event_type, revision_before, revision_after FROM partner_health_event WHERE pet_id = '$CLI_PET_ID'")"
CLI_HEALTH_CALL_RESULT="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
  "SELECT status, treatment_key, can_generate_care_mistake, resolution_command_id FROM partner_health_call WHERE pet_id = '$CLI_PET_ID'")"
CLI_HEALTH_COMMAND_RESULT="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
  "SELECT command_id, reducer_name FROM processed_command WHERE command_id = '$HEALTH_TREATMENT_COMMAND_ID'")"
printf '%s\n%s\n%s\n%s\n' \
  "$CLI_HEALTH_RESULT" \
  "$CLI_HEALTH_EVENT_RESULT" \
  "$CLI_HEALTH_CALL_RESULT" \
  "$CLI_HEALTH_COMMAND_RESULT"
grep -Eq '^[[:space:]]*"healthy"[[:space:]]*\|[[:space:]]*3[[:space:]]*\|' <<<"$(tail -n 1 <<<"$CLI_HEALTH_RESULT")"
if [[ "$(grep -c '"condition_started"' <<<"$CLI_HEALTH_EVENT_RESULT")" -ne 1 ]] || \
  [[ "$(grep -c '"treatment_started"' <<<"$CLI_HEALTH_EVENT_RESULT")" -ne 1 ]] || \
  [[ "$(grep -c '"recovered"' <<<"$CLI_HEALTH_EVENT_RESULT")" -ne 1 ]]; then
  printf '%s\n' 'The CLI health flow did not create exactly one event per transition.' >&2
  exit 1
fi
grep -q '"resolved"' <<<"$CLI_HEALTH_CALL_RESULT"
grep -q '"treatment.guided_recovery"' <<<"$CLI_HEALTH_CALL_RESULT"
grep -q 'false' <<<"$CLI_HEALTH_CALL_RESULT"
if [[ "$(grep -c "$HEALTH_TREATMENT_COMMAND_ID" <<<"$CLI_HEALTH_COMMAND_RESULT")" -ne 1 ]]; then
  printf '%s\n' 'The duplicate treatment command was recorded more than once.' >&2
  exit 1
fi

spacetime call --no-config --server "$DB_SERVER" --yes "$DATABASE" \
  start_practice_battle "$PRACTICE_COMMAND_ID" encounter.practice.signal_droid
spacetime call --no-config --server "$DB_SERVER" --yes "$DATABASE" \
  start_practice_battle "$PRACTICE_COMMAND_ID" encounter.practice.signal_droid

PRACTICE_IDEMPOTENCY_RESULT="$(spacetime sql \
  --no-config \
  --server "$DB_SERVER" \
  "$DATABASE" \
  "SELECT practice_battle.command_id, practice_battle.encounter_key, practice_battle.status, practice_battle.event_count, practice_battle.ruleset_version FROM practice_battle JOIN player ON practice_battle.player_id = player.id WHERE player.username = '$CLI_USERNAME'")"
printf '%s\n' "$PRACTICE_IDEMPOTENCY_RESULT"
grep -q "$PRACTICE_COMMAND_ID" <<<"$PRACTICE_IDEMPOTENCY_RESULT"
grep -q '"encounter.practice.signal_droid"' <<<"$PRACTICE_IDEMPOTENCY_RESULT"
grep -q '"completed"' <<<"$PRACTICE_IDEMPOTENCY_RESULT"
grep -q '"pulseglass-foundation-1"' <<<"$PRACTICE_IDEMPOTENCY_RESULT"
if [[ "$(grep -c "$PRACTICE_COMMAND_ID" <<<"$PRACTICE_IDEMPOTENCY_RESULT")" -ne 1 ]]; then
  printf '%s\n' 'The duplicate practice command created multiple battle snapshots.' >&2
  exit 1
fi

PRACTICE_LEDGER_RESULT="$(spacetime sql \
  --no-config \
  --server "$DB_SERVER" \
  "$DATABASE" \
  "SELECT command_id, reducer_name, result_ref FROM processed_command WHERE command_id = '$PRACTICE_COMMAND_ID'")"
printf '%s\n' "$PRACTICE_LEDGER_RESULT"
grep -q '"start_practice_battle"' <<<"$PRACTICE_LEDGER_RESULT"
if [[ "$(grep -c "$PRACTICE_COMMAND_ID" <<<"$PRACTICE_LEDGER_RESULT")" -ne 1 ]]; then
  printf '%s\n' 'The duplicate practice command was recorded more than once.' >&2
  exit 1
fi

PRACTICE_PROGRESSION_RESULT="$(spacetime sql \
  --no-config \
  --server "$DB_SERVER" \
  "$DATABASE" \
  "SELECT partner_progression_event.reward_key, partner_progression_event.experience_delta, partner_progression_event.experience_before, partner_progression_event.experience_after, partner_progression_event.level_before, partner_progression_event.level_after, partner_progression_event.revision_before, partner_progression_event.revision_after FROM partner_progression_event JOIN practice_battle ON partner_progression_event.source_ref = practice_battle.id WHERE practice_battle.command_id = '$PRACTICE_COMMAND_ID'")"
printf '%s\n' "$PRACTICE_PROGRESSION_RESULT"
grep -q '"progression_reward.practice.signal_calibration"' <<<"$PRACTICE_PROGRESSION_RESULT"
grep -Eq '[|[:space:]]300[[:space:]]*\|' <<<"$PRACTICE_PROGRESSION_RESULT"
grep -Eq '[|[:space:]]0[[:space:]]*\|[[:space:]]300[[:space:]]*\|[[:space:]]1[[:space:]]*\|[[:space:]]3[[:space:]]*\|[[:space:]]0[[:space:]]*\|[[:space:]]1[[:space:]]*$' <<<"$PRACTICE_PROGRESSION_RESULT"
if [[ "$(grep -c '"progression_reward.practice.signal_calibration"' <<<"$PRACTICE_PROGRESSION_RESULT")" -ne 1 ]]; then
  printf '%s\n' 'The duplicate practice command created multiple progression events.' >&2
  exit 1
fi

PRACTICE_EVENT_RESULT="$(spacetime sql \
  --no-config \
  --server "$DB_SERVER" \
  "$DATABASE" \
  "SELECT practice_battle_event.sequence, practice_battle_event.kind, practice_battle_event.round FROM practice_battle_event JOIN player ON practice_battle_event.player_id = player.id WHERE player.username = '$CLI_USERNAME'")"
printf '%s\n' "$PRACTICE_EVENT_RESULT"
grep -q '"battle_started"' <<<"$PRACTICE_EVENT_RESULT"
grep -q '"battle_finished"' <<<"$PRACTICE_EVENT_RESULT"
grep -q '"technique_used"' <<<"$PRACTICE_EVENT_RESULT"
grep -q '"damage_applied"' <<<"$PRACTICE_EVENT_RESULT"

PRACTICE_BATTLE_RECORD_RESULT="$(spacetime sql \
  --no-config \
  --server "$DB_SERVER" \
  "$DATABASE" \
  "SELECT partner_battle_record.form_sequence, partner_battle_record.current_form_battles, partner_battle_record.current_form_wins, partner_battle_record.current_form_losses, partner_battle_record.current_form_draws, partner_battle_record.lifetime_battles FROM partner_battle_record JOIN player ON partner_battle_record.player_id = player.id WHERE player.username = '$CLI_USERNAME'")"
PRACTICE_BATTLE_RECORD_EVENT_RESULT="$(spacetime sql \
  --no-config \
  --server "$DB_SERVER" \
  "$DATABASE" \
  "SELECT partner_battle_record_event.battle_kind, partner_battle_record_event.outcome, partner_battle_record_event.form_sequence FROM partner_battle_record_event JOIN player ON partner_battle_record_event.player_id = player.id WHERE player.username = '$CLI_USERNAME'")"
printf '%s\n%s\n' "$PRACTICE_BATTLE_RECORD_RESULT" "$PRACTICE_BATTLE_RECORD_EVENT_RESULT"
grep -Eq '^[[:space:]]*2[[:space:]]*\|[[:space:]]*1[[:space:]]*\|' <<<"$PRACTICE_BATTLE_RECORD_RESULT"
grep -Eq '\|[[:space:]]*1[[:space:]]*$' <<<"$PRACTICE_BATTLE_RECORD_RESULT"
if [[ "$(grep -c '"practice"' <<<"$PRACTICE_BATTLE_RECORD_EVENT_RESULT")" -ne 1 ]]; then
  printf '%s\n' 'The duplicate practice command did not create exactly one immutable partner battle-record event.' >&2
  exit 1
fi

BOND_STATE_RESULT="$(spacetime sql \
  --no-config \
  --server "$DB_SERVER" \
  "$DATABASE" \
  "SELECT partner_bond_state.experience, partner_bond_state.level_key, partner_bond_state.normalized_level, partner_bond_state.content_release, partner_bond_state.ruleset_version FROM partner_bond_state JOIN player ON partner_bond_state.player_id = player.id WHERE player.username = '$CLI_USERNAME'")"
printf '%s\n' "$BOND_STATE_RESULT"
grep -Eq '[|[:space:]]300[[:space:]]*\|' <<<"$BOND_STATE_RESULT"
grep -q '"bond.trusted"' <<<"$BOND_STATE_RESULT"
grep -Eq '[|[:space:]]250[[:space:]]*\|' <<<"$BOND_STATE_RESULT"
grep -q '"pulseglass-foundation-1"' <<<"$BOND_STATE_RESULT"

BOND_EVENT_RESULT="$(spacetime sql \
  --no-config \
  --server "$DB_SERVER" \
  "$DATABASE" \
  "SELECT partner_bond_event.command_id, partner_bond_event.form_sequence, partner_bond_event.event_key, partner_bond_event.experience_delta, partner_bond_event.experience_before, partner_bond_event.experience_after, partner_bond_event.level_key_before, partner_bond_event.level_key_after FROM partner_bond_event JOIN player ON partner_bond_event.player_id = player.id WHERE player.username = '$CLI_USERNAME'")"
printf '%s\n' "$BOND_EVENT_RESULT"
grep -q "automatic-$CLI_PET_ID-0" <<<"$BOND_EVENT_RESULT"
grep -q '"bond.memory.evolution"' <<<"$BOND_EVENT_RESULT"
grep -q '"bond.care_call.timely_response"' <<<"$BOND_EVENT_RESULT"
grep -Eq '[|[:space:]]1[[:space:]]*\|' <<<"$BOND_EVENT_RESULT"
grep -Eq '[|[:space:]]100[[:space:]]*\|' <<<"$BOND_EVENT_RESULT"
grep -Eq '[|[:space:]]50[[:space:]]*\|' <<<"$BOND_EVENT_RESULT"
if [[ "$(grep -c '"bond.memory.evolution"' <<<"$BOND_EVENT_RESULT")" -ne 2 ]]; then
  printf '%s\n' 'The automatic and Rookie transitions did not create exactly two bond memories.' >&2
  exit 1
fi
if [[ "$(grep -c '"bond.care_call.timely_response"' <<<"$BOND_EVENT_RESULT")" -ne 2 ]]; then
  printf '%s\n' 'Care-call responses did not create exactly two bond events.' >&2
  exit 1
fi

PLAYER_RESULT="$(spacetime sql \
  --no-config \
  --server "$DB_SERVER" \
  "$DATABASE" \
  'SELECT username, display_name, timezone, locale, status, tutorial_step FROM player')"
printf '%s\n' "$PLAYER_RESULT"
grep -q "$CLI_USERNAME" <<<"$PLAYER_RESULT"
grep -q '"CLI Updated"' <<<"$PLAYER_RESULT"
grep -q '"Europe/Warsaw"' <<<"$PLAYER_RESULT"
grep -q '"pl-PL"' <<<"$PLAYER_RESULT"
grep -q '"active"' <<<"$PLAYER_RESULT"

EGG_RESULT="$(spacetime sql \
  --no-config \
  --server "$DB_SERVER" \
  "$DATABASE" \
  'SELECT starter_key, egg_key, requirement_set_key, content_release, ruleset_version, status, ready_at, acknowledgement_completed_at FROM owned_egg')"
printf '%s\n' "$EGG_RESULT"
grep -q '"starter.pulseglass.first_signal"' <<<"$EGG_RESULT"
grep -q '"egg.pulseglass.first_signal"' <<<"$EGG_RESULT"
grep -q '"requirements.pulseglass.hatch"' <<<"$EGG_RESULT"
grep -q '"pulseglass-foundation-1"' <<<"$EGG_RESULT"
grep -q '"hatched"' <<<"$EGG_RESULT"

PARTNER_RESULT="$(spacetime sql \
  --no-config \
  --server "$DB_SERVER" \
  "$DATABASE" \
  'SELECT species_key, stage, status, state_revision, satiety_milli, energy_milli, hygiene_milli, mood_milli, asleep, last_state_at FROM pet')"
printf '%s\n' "$PARTNER_RESULT"
GLOBAL_PARTNER_COUNT_RESULT="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
  'SELECT COUNT(*) AS partner_count FROM pet')"
GLOBAL_PARTNER_COUNT="$(tail -n 1 <<<"$GLOBAL_PARTNER_COUNT_RESULT" | tr -d '[:space:]')"
printf '%s\n' "$GLOBAL_PARTNER_COUNT_RESULT"
if ! [[ "$GLOBAL_PARTNER_COUNT" =~ ^[0-9]+$ ]] || [[ "$GLOBAL_PARTNER_COUNT" -lt 1 ]]; then
  printf 'Unable to resolve the persisted partner count: %s\n' "$GLOBAL_PARTNER_COUNT" >&2
  exit 1
fi
grep -q '"species.cinderlyn"' <<<"$PARTNER_RESULT"
grep -q '"Rookie"' <<<"$PARTNER_RESULT"
if [[ "${SPACETIME_WEB_SMOKE_SKIP_E2E:-0}" != "1" ]]; then
  grep -q '"species.rampartusk"' <<<"$PARTNER_RESULT"
  grep -q '"species.patchmire"' <<<"$PARTNER_RESULT"
  grep -q '"Champion"' <<<"$PARTNER_RESULT"
fi
grep -q '"active"' <<<"$PARTNER_RESULT"
grep -q 'false' <<<"$PARTNER_RESULT"

FORM_HISTORY_RESULT="$(spacetime sql \
  --no-config \
  --server "$DB_SERVER" \
  "$DATABASE" \
  'SELECT pet_id, species_key, stage, sequence, entered_via_route_key, requirement_set_key, exited_at FROM pet_form_history')"
printf '%s\n' "$FORM_HISTORY_RESULT"
grep -q '"species.blinkseed"' <<<"$FORM_HISTORY_RESULT"
grep -q '"species.pollen"' <<<"$FORM_HISTORY_RESULT"
grep -q '"species.cinderlyn"' <<<"$FORM_HISTORY_RESULT"
grep -q '"route.blinkseed.pollen"' <<<"$FORM_HISTORY_RESULT"
grep -q '"requirements.blinkseed.pollen"' <<<"$FORM_HISTORY_RESULT"
grep -q '"route.pollen.cinderlyn"' <<<"$FORM_HISTORY_RESULT"
grep -q '"requirements.pollen.cinderlyn"' <<<"$FORM_HISTORY_RESULT"
if [[ "${SPACETIME_WEB_SMOKE_SKIP_E2E:-0}" != "1" ]]; then
  grep -q '"species.mirebit"' <<<"$FORM_HISTORY_RESULT"
  grep -q '"species.rampartusk"' <<<"$FORM_HISTORY_RESULT"
  grep -q '"species.patchmire"' <<<"$FORM_HISTORY_RESULT"
  grep -q '"route.pollen.mirebit"' <<<"$FORM_HISTORY_RESULT"
  grep -q '"requirements.pollen.mirebit"' <<<"$FORM_HISTORY_RESULT"
  grep -q '"route.cinderlyn.rampartusk"' <<<"$FORM_HISTORY_RESULT"
  grep -q '"requirements.cinderlyn.rampartusk"' <<<"$FORM_HISTORY_RESULT"
  grep -q '"route.mirebit.patchmire"' <<<"$FORM_HISTORY_RESULT"
  grep -q '"requirements.mirebit.patchmire"' <<<"$FORM_HISTORY_RESULT"
fi

POLLEN_FORM_COUNT="$(grep -c '"species.pollen"' <<<"$FORM_HISTORY_RESULT" || true)"
ROOKIE_FORM_COUNT="$(grep -Ec '"species\.(cinderlyn|mirebit)"' <<<"$FORM_HISTORY_RESULT" || true)"
CHAMPION_FORM_COUNT="$(grep -Ec '"species\.(rampartusk|patchmire)"' <<<"$FORM_HISTORY_RESULT" || true)"

GLOBAL_BATTLE_RECORD_RESULT="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
  'SELECT partner_battle_record.current_form_battles, partner_battle_record.lifetime_battles, pet.species_key, pet.stage FROM partner_battle_record JOIN pet ON partner_battle_record.pet_id = pet.id')"
GLOBAL_BATTLE_LIFETIME_RESULT="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
  'SELECT lifetime_battles FROM partner_battle_record')"
GLOBAL_BATTLE_EVENT_COUNT="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
  'SELECT COUNT(*) AS event_count FROM partner_battle_record_event')"
printf '%s\n%s\n%s\n' \
  "$GLOBAL_BATTLE_RECORD_RESULT" \
  "$GLOBAL_BATTLE_LIFETIME_RESULT" \
  "$GLOBAL_BATTLE_EVENT_COUNT"
GLOBAL_BATTLE_LIFETIME_TOTAL="$(awk '/^[[:space:]]*[0-9]+[[:space:]]*$/ { total += $1 } END { print total + 0 }' <<<"$GLOBAL_BATTLE_LIFETIME_RESULT")"
GLOBAL_BATTLE_EVENT_TOTAL="$(tail -n 1 <<<"$GLOBAL_BATTLE_EVENT_COUNT" | tr -d '[:space:]')"
if [[ "$GLOBAL_BATTLE_LIFETIME_TOTAL" -ne "$GLOBAL_BATTLE_EVENT_TOTAL" ]]; then
  printf 'Partner battle lifetime total (%s) does not match immutable event count (%s).\n' \
    "$GLOBAL_BATTLE_LIFETIME_TOTAL" \
    "$GLOBAL_BATTLE_EVENT_TOTAL" >&2
  exit 1
fi
if [[ "${SPACETIME_WEB_SMOKE_SKIP_E2E:-0}" != "1" ]] && \
  [[ "$(grep -Ec '^[[:space:]]*0[[:space:]]*\|[[:space:]]*1[[:space:]]*\|[[:space:]]*"species\.(rampartusk|patchmire)"[[:space:]]*\|[[:space:]]*"Champion"' <<<"$GLOBAL_BATTLE_RECORD_RESULT")" -lt 4 ]]; then
  printf '%s\n' 'Expected at least four Champion partners with reset current-form battles and one preserved lifetime battle.' >&2
  exit 1
fi

EVOLUTION_LEDGER_RESULT="$(spacetime sql \
  --no-config \
  --server "$DB_SERVER" \
  "$DATABASE" \
  "SELECT reducer_name, result_ref FROM processed_command WHERE reducer_name = 'evolve_partner'")"
printf '%s\n' "$EVOLUTION_LEDGER_RESULT"
if grep -q '"evolve_partner"' <<<"$EVOLUTION_LEDGER_RESULT"; then
  printf '%s\n' 'An automatic Fresh, In-Training, or Rookie transition unexpectedly used the manual evolution reducer.' >&2
  exit 1
fi

AUTOMATIC_WINDOW_RESULT="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
  'SELECT outcome, selected_route_key, target_species_key FROM partner_evolution_window_result')"
printf '%s\n' "$AUTOMATIC_WINDOW_RESULT"
if [[ "$(grep -c '"route.blinkseed.pollen"' <<<"$AUTOMATIC_WINDOW_RESULT")" -ne "$POLLEN_FORM_COUNT" ]]; then
  printf '%s\n' 'The automatic evolution ledger does not match the persisted Pollen transitions.' >&2
  exit 1
fi
if [[ "$(grep -Ec '"route\.pollen\.(cinderlyn|mirebit)"' <<<"$AUTOMATIC_WINDOW_RESULT")" -ne "$ROOKIE_FORM_COUNT" ]]; then
  printf '%s\n' 'The automatic evolution ledger does not match the persisted Rookie transitions.' >&2
  exit 1
fi
if [[ "$(grep -Ec '"route\.(cinderlyn|mirebit)\.(rampartusk|gravemaw|veilwing|kilnkin|skyribbon|tidecoil|patchmire)"' <<<"$AUTOMATIC_WINDOW_RESULT")" -ne "$CHAMPION_FORM_COUNT" ]]; then
  printf '%s\n' 'The automatic evolution ledger does not match the persisted Champion transitions.' >&2
  exit 1
fi

CHAMPION_DECISION_RESULT="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
  'SELECT route_key, requirement_set_key, source_species_key, source_stage, target_species_key, target_stage, score, resonance_threshold, matched_signal_ids_json, metric_snapshot_json FROM partner_evolution_decision')"
printf '%s\n' "$CHAMPION_DECISION_RESULT"
if [[ "${SPACETIME_WEB_SMOKE_SKIP_E2E:-0}" != "1" ]]; then
if [[ "$(grep -c '"route.cinderlyn.rampartusk"' <<<"$CHAMPION_DECISION_RESULT")" -lt 2 ]]; then
  printf '%s\n' 'Expected at least two immutable Cinderlyn-to-Rampartusk decisions.' >&2
  exit 1
fi
if [[ "$(grep -c '"route.mirebit.patchmire"' <<<"$CHAMPION_DECISION_RESULT")" -lt 2 ]]; then
  printf '%s\n' 'Expected at least two immutable Mirebit-to-Patchmire decisions.' >&2
  exit 1
fi
if [[ "$(grep -c '"route.cinderlyn.patchmire"' <<<"$CHAMPION_DECISION_RESULT")" -lt 2 ]]; then
  printf '%s\n' 'Expected at least two immutable Cinderlyn-to-Patchmire recovery decisions.' >&2
  exit 1
fi
if [[ "$(grep -c '"requirements.cinderlyn.rampartusk"' <<<"$CHAMPION_DECISION_RESULT")" -lt 2 ]] || \
  [[ "$(grep -c '"species.rampartusk"' <<<"$CHAMPION_DECISION_RESULT")" -lt 2 ]]; then
  printf '%s\n' 'Champion decision provenance does not match the canonical route.' >&2
  exit 1
fi
if [[ "$(grep -c '"requirements.mirebit.patchmire"' <<<"$CHAMPION_DECISION_RESULT")" -lt 2 ]] || \
  [[ "$(grep -c '"requirements.cinderlyn.patchmire"' <<<"$CHAMPION_DECISION_RESULT")" -lt 2 ]] || \
  [[ "$(grep -c '"species.mirebit"' <<<"$CHAMPION_DECISION_RESULT")" -lt 2 ]] || \
  [[ "$(grep -c '"species.patchmire"' <<<"$CHAMPION_DECISION_RESULT")" -lt 4 ]] || \
  [[ "$(grep -c '"Champion"' <<<"$CHAMPION_DECISION_RESULT")" -ne "$CHAMPION_FORM_COUNT" ]]; then
  printf '%s\n' 'Patchmire decision provenance does not match the canonical shared route.' >&2
  exit 1
fi
if [[ "$(grep -cE '\|[[:space:]]*[3-9][0-9][[:space:]]*\|[[:space:]]*30[[:space:]]*\|' <<<"$CHAMPION_DECISION_RESULT")" -lt 2 ]]; then
  printf '%s\n' 'Fast Champion decisions did not satisfy the test-only resonance threshold.' >&2
  exit 1
fi
if [[ "$(grep -c 'guardian_mastery' <<<"$CHAMPION_DECISION_RESULT")" -lt 2 ]] || \
  [[ "$(grep -Fc '"training.guardian_intercept_count":2' <<<"$CHAMPION_DECISION_RESULT")" -lt 2 ]] || \
  [[ "$(grep -c 'disciplined_expression' <<<"$CHAMPION_DECISION_RESULT")" -lt 2 ]]; then
  printf '%s\n' 'Champion decision metric snapshots are incomplete.' >&2
  exit 1
fi
PATCHMIRE_DECISION_COUNT="$(grep -c '"species.patchmire"' <<<"$CHAMPION_DECISION_RESULT" || true)"
if [[ "$(grep -Fc '"evolution.higher_priority_route_ready":false' <<<"$CHAMPION_DECISION_RESULT")" -ne "$PATCHMIRE_DECISION_COUNT" ]] || \
  [[ "$(grep -Fc '"evolution.patchmire_recovery_signal_ready":true' <<<"$CHAMPION_DECISION_RESULT")" -lt 4 ]] || \
  [[ "$(grep -Fc '"progression.level":3' <<<"$CHAMPION_DECISION_RESULT")" -lt 6 ]] || \
  [[ "$(grep -Fc '"combat.practice_battle_count":1' <<<"$CHAMPION_DECISION_RESULT")" -lt 6 ]] || \
  [[ "$(grep -c 'underdeveloped_level' <<<"$CHAMPION_DECISION_RESULT")" -ne "$PATCHMIRE_DECISION_COUNT" ]] || \
  [[ "$(grep -c 'limited_practice' <<<"$CHAMPION_DECISION_RESULT")" -ne "$PATCHMIRE_DECISION_COUNT" ]]; then
  printf '%s\n' 'Patchmire decision metric snapshots are incomplete or exposed a higher-priority route.' >&2
  exit 1
fi
fi

ACTIVE_RESULT="$(spacetime sql \
  --no-config \
  --server "$DB_SERVER" \
  "$DATABASE" \
  'SELECT player_id, pet_id FROM active_partner')"
printf '%s\n' "$ACTIVE_RESULT"
grep -q "$CLI_PET_ID" <<<"$ACTIVE_RESULT"

GLOBAL_LOADOUT_RESULT="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
  'SELECT revision, slot_one, slot_two, strategy_one, strategy_two FROM partner_combat_loadout')"
GLOBAL_TECHNIQUE_COUNT="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
  'SELECT COUNT(*) AS technique_count FROM partner_technique_knowledge')"
GLOBAL_LOADOUT_COMMANDS="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
  "SELECT command_id, reducer_name FROM processed_command WHERE reducer_name = 'update_combat_loadout'")"
printf '%s\n%s\n%s\n' "$GLOBAL_LOADOUT_RESULT" "$GLOBAL_TECHNIQUE_COUNT" "$GLOBAL_LOADOUT_COMMANDS"
if [[ "${SPACETIME_WEB_SMOKE_SKIP_E2E:-0}" != "1" ]]; then
if [[ "$(grep -cE '^[[:space:]]*3[[:space:]]*\|' <<<"$GLOBAL_LOADOUT_RESULT")" -lt 4 ]] || \
  [[ "$(grep -cE '^[[:space:]]*6[[:space:]]*\|' <<<"$GLOBAL_LOADOUT_RESULT")" -lt 2 ]]; then
  printf '%s\n' 'Desktop/mobile loadouts did not persist four revision-three and two shared-technique revision-six Champion snapshots.' >&2
  exit 1
fi
OBSERVED_GLOBAL_TECHNIQUE_COUNT="$(tail -n 1 <<<"$GLOBAL_TECHNIQUE_COUNT" | tr -d '[:space:]')"
if [[ "$OBSERVED_GLOBAL_TECHNIQUE_COUNT" -lt 65 ]]; then
  printf 'Expected at least 65 partner technique knowledge records across the browser and CLI fixtures, observed %s.\n' \
    "$OBSERVED_GLOBAL_TECHNIQUE_COUNT" >&2
  exit 1
fi
if [[ "$(grep -c '"technique.rampartusk.citadel_charge"' <<<"$GLOBAL_LOADOUT_RESULT")" -lt 2 ]] || \
  [[ "$(grep -c '"technique.rampartusk.warning_bulwark"' <<<"$GLOBAL_LOADOUT_RESULT")" -lt 2 ]]; then
  printf '%s\n' 'Rampartusk loadouts do not contain both Champion techniques.' >&2
  exit 1
fi
if [[ "$(grep -c '"technique.patchmire.scrap_bloom"' <<<"$GLOBAL_LOADOUT_RESULT")" -lt 4 ]]; then
  printf '%s\n' 'Patchmire loadouts do not contain Scrap Bloom in all active and strategy slots.' >&2
  exit 1
fi
if [[ "$(grep -c '"update_combat_loadout"' <<<"$GLOBAL_LOADOUT_COMMANDS")" -ne 18 ]]; then
  printf '%s\n' 'Desktop/mobile strategy, unlock, and shared-technique equips did not create exactly eighteen command records.' >&2
  exit 1
fi

GLOBAL_PROGRESSION_STATE="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
  'SELECT revision, experience, level FROM partner_progression_state')"
GLOBAL_PROGRESSION_EVENTS="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
  'SELECT reward_key, experience_delta, experience_before, experience_after, level_before, level_after FROM partner_progression_event')"
printf '%s\n%s\n' "$GLOBAL_PROGRESSION_STATE" "$GLOBAL_PROGRESSION_EVENTS"
if [[ "$(grep -cE '^[[:space:]]*[012][[:space:]]*\|' <<<"$GLOBAL_PROGRESSION_STATE")" -ne "$GLOBAL_PARTNER_COUNT" ]]; then
  printf 'Expected one progression snapshot for each of %s persisted partners.\n' \
    "$GLOBAL_PARTNER_COUNT" >&2
  exit 1
fi
if [[ "$(grep -cE '^[[:space:]]*1[[:space:]]*\|[[:space:]]300[[:space:]]*\|[[:space:]]3[[:space:]]*$' <<<"$GLOBAL_PROGRESSION_STATE")" -ne 7 ]]; then
  printf '%s\n' 'Expected exactly seven rewarded level-three partner snapshots.' >&2
  exit 1
fi
if [[ "$(grep -c '"progression_reward.practice.signal_calibration"' <<<"$GLOBAL_PROGRESSION_EVENTS")" -ne 7 ]]; then
  printf '%s\n' 'Expected exactly seven immutable practice progression events.' >&2
  exit 1
fi

GLOBAL_LEVEL_UNLOCKS="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
  "SELECT technique_key, source, source_ref, unlock_level FROM partner_technique_knowledge WHERE source = 'level_unlock'")"
printf '%s\n' "$GLOBAL_LEVEL_UNLOCKS"
if [[ "$(grep -c '"level_unlock"' <<<"$GLOBAL_LEVEL_UNLOCKS")" -ne 7 ]]; then
  printf '%s\n' 'Expected exactly seven source-linked level technique unlocks.' >&2
  exit 1
fi
if [[ "$(grep -c '"technique.cinderlyn.relay_pounce"' <<<"$GLOBAL_LEVEL_UNLOCKS")" -ne 5 ]]; then
  printf '%s\n' 'Expected five Cinderlyn Relay Pounce unlocks.' >&2
  exit 1
fi
if [[ "$(grep -c '"technique.mirebit.silt_echo"' <<<"$GLOBAL_LEVEL_UNLOCKS")" -ne 2 ]]; then
  printf '%s\n' 'Expected two Mirebit Silt Echo unlocks.' >&2
  exit 1
fi

HEALTH_STATE_RESULT="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
  'SELECT status, revision, condition_key, treatment_key, recovery_ready_at FROM partner_health_state')"
HEALTH_EVENT_RESULT="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
  'SELECT event_type, condition_key, treatment_key, status_before, status_after, revision_before, revision_after FROM partner_health_event')"
HEALTH_CALL_RESULT="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
  'SELECT status, condition_key, treatment_key, can_generate_care_mistake, resolution_command_id FROM partner_health_call')"
HEALTH_COMMAND_RESULT="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
  "SELECT command_id, reducer_name FROM processed_command WHERE reducer_name = 'start_health_treatment'")"
EXPEDITION_HEALTH_CONSEQUENCE_RESULT="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
  'SELECT consequence_key FROM expedition_timeline_event')"
EXPECTED_EXPEDITION_HEALTH_CONSEQUENCES="$(grep -c '"health_condition.signal_strain"' <<<"$EXPEDITION_HEALTH_CONSEQUENCE_RESULT" || true)"
printf '%s\n%s\n%s\n%s\n' \
  "$HEALTH_STATE_RESULT" \
  "$HEALTH_EVENT_RESULT" \
  "$HEALTH_CALL_RESULT" \
  "$HEALTH_COMMAND_RESULT"
EXPECTED_HEALTHY_PARTNERS=$((GLOBAL_PARTNER_COUNT - EXPECTED_EXPEDITION_HEALTH_CONSEQUENCES))
if [[ "$(grep -cE '^[[:space:]]*"healthy"[[:space:]]*\|' <<<"$HEALTH_STATE_RESULT")" -ne "$EXPECTED_HEALTHY_PARTNERS" ]]; then
  printf '%s\n' 'Unexpected number of healthy partners after completed treatments and expedition consequences.' >&2
  exit 1
fi
if [[ "$(grep -cE '^[[:space:]]*"condition"[[:space:]]*\|' <<<"$HEALTH_STATE_RESULT")" -ne "$EXPECTED_EXPEDITION_HEALTH_CONSEQUENCES" ]]; then
  printf '%s\n' 'Expedition consequences did not remain as the expected recoverable health conditions.' >&2
  exit 1
fi

LIBRARY_GRANT_RESULT="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
  "SELECT milestone_key, source_kind, source_ref FROM player_library_milestone_grant WHERE milestone_key = 'library_milestone.tutorial_complete'")"
LIBRARY_REWARD_RESULT="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
  "SELECT reward_key, result_ref FROM player_library_reward_claim WHERE reward_key = 'library_reward.tutorial_companion_egg'")"
LIBRARY_PROVENANCE_RESULT="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
  "SELECT provenance_source, origin_egg_id FROM partner_provenance WHERE provenance_source = 'tutorial_companion_hatch'")"
LIBRARY_FREEZE_RESULT="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
  'SELECT partner_time_freeze.frozen_at, partner_time_freeze.accumulated_frozen_milliseconds, pet.species_key, pet.status FROM partner_time_freeze JOIN pet ON partner_time_freeze.pet_id = pet.id')"
LIBRARY_COMMAND_RESULT="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
  "SELECT reducer_name FROM processed_command WHERE reducer_name = 'claim_tutorial_companion_egg' OR reducer_name = 'select_partner' OR reducer_name = 'set_partner_library_state'")"
printf '%s\n%s\n%s\n%s\n%s\n' \
  "$LIBRARY_GRANT_RESULT" \
  "$LIBRARY_REWARD_RESULT" \
  "$LIBRARY_PROVENANCE_RESULT" \
  "$LIBRARY_FREEZE_RESULT" \
  "$LIBRARY_COMMAND_RESULT"
if [[ "$(grep -c '"library_milestone.tutorial_complete"' <<<"$LIBRARY_GRANT_RESULT")" -lt 7 ]]; then
  printf '%s\n' 'Expected at least seven tutorial-complete capacity grants across browser and CLI fixtures.' >&2
  exit 1
fi
if [[ "$(grep -c '"library_reward.tutorial_companion_egg"' <<<"$LIBRARY_REWARD_RESULT")" -ne 4 ]]; then
  printf '%s\n' 'Expected exactly four claimed tutorial companion Eggs.' >&2
  exit 1
fi
if [[ "$(grep -c '"tutorial_companion_hatch"' <<<"$LIBRARY_PROVENANCE_RESULT")" -ne 4 ]]; then
  printf '%s\n' 'Expected strict provenance for exactly four tutorial companion hatches.' >&2
  exit 1
fi
EXPECTED_STORED_LIBRARY_PARTNERS=2
EXPECTED_RESUMED_LIBRARY_PARTNERS=$((GLOBAL_PARTNER_COUNT - EXPECTED_STORED_LIBRARY_PARTNERS))
if [[ "$(grep -cE '^[[:space:]]*\(none = \(\)\)[[:space:]]*\|' <<<"$LIBRARY_FREEZE_RESULT")" -ne "$EXPECTED_RESUMED_LIBRARY_PARTNERS" ]]; then
  printf '%s\n' 'Unexpected number of resumed partner clocks at the end of the Library flow.' >&2
  exit 1
fi
if [[ "$(grep -cE '^[[:space:]]*\(some = ' <<<"$LIBRARY_FREEZE_RESULT")" -ne "$EXPECTED_STORED_LIBRARY_PARTNERS" ]] || \
  [[ "$(grep -cE '\|[[:space:]]*"species.blinkseed"[[:space:]]*\|[[:space:]]*"resting"' <<<"$LIBRARY_FREEZE_RESULT")" -ne "$EXPECTED_STORED_LIBRARY_PARTNERS" ]]; then
  printf '%s\n' 'Expected the two tutorial Blinkseeds to remain stored with frozen clocks.' >&2
  exit 1
fi
if [[ "$(grep -cE '\|[[:space:]]*[1-9][0-9]{3,}[[:space:]]*\|[[:space:]]*"species.rampartusk"' <<<"$LIBRARY_FREEZE_RESULT")" -ne 2 ]]; then
  printf '%s\n' 'Expected two Rampartusk partners with at least one second of accumulated frozen time.' >&2
  exit 1
fi
if [[ "$(grep -cE '\|[[:space:]]*[1-9][0-9]{3,}[[:space:]]*\|[[:space:]]*"species.patchmire"' <<<"$LIBRARY_FREEZE_RESULT")" -ne 2 ]]; then
  printf '%s\n' 'Expected two recovery-route Patchmires with at least one second of accumulated frozen time.' >&2
  exit 1
fi
if [[ "$(grep -c '"claim_tutorial_companion_egg"' <<<"$LIBRARY_COMMAND_RESULT")" -ne 4 ]] || \
  [[ "$(grep -c '"select_partner"' <<<"$LIBRARY_COMMAND_RESULT")" -ne 8 ]] || \
  [[ "$(grep -c '"set_partner_library_state"' <<<"$LIBRARY_COMMAND_RESULT")" -ne 18 ]]; then
  printf '%s\n' 'Partner library command ledger counts do not match the four browser library flows.' >&2
  exit 1
fi
if [[ "$(grep -cE '\|[[:space:]]*3[[:space:]]*\|' <<<"$HEALTH_STATE_RESULT")" -ne 7 ]]; then
  printf '%s\n' 'The seven complete health flows did not finish at health revision three.' >&2
  exit 1
fi
if [[ "$(grep -c '"condition_started"' <<<"$HEALTH_EVENT_RESULT")" -ne $((7 + EXPECTED_EXPEDITION_HEALTH_CONSEQUENCES)) ]]; then
  printf '%s\n' 'Condition-started history does not include both treatment fixtures and expedition consequences.' >&2
  exit 1
fi
for event_type in treatment_started recovered; do
  if [[ "$(grep -c "\"$event_type\"" <<<"$HEALTH_EVENT_RESULT")" -ne 7 ]]; then
    printf 'Expected exactly seven %s health events.\n' "$event_type" >&2
    exit 1
  fi
done
if [[ "$(grep -c '"health_condition.signal_strain"' <<<"$HEALTH_EVENT_RESULT")" -ne $((21 + EXPECTED_EXPEDITION_HEALTH_CONSEQUENCES)) ]]; then
  printf '%s\n' 'Health event history did not retain Signal Strain across all complete flows.' >&2
  exit 1
fi
if [[ "$(grep -c '"resolved"' <<<"$HEALTH_CALL_RESULT")" -ne 7 ]]; then
  printf '%s\n' 'All health calls were not resolved by treatment.' >&2
  exit 1
fi
if [[ "$(grep -c '"offered"' <<<"$HEALTH_CALL_RESULT")" -ne "$EXPECTED_EXPEDITION_HEALTH_CONSEQUENCES" ]]; then
  printf '%s\n' 'Expedition health calls did not remain available for post-return treatment.' >&2
  exit 1
fi
if grep -q 'true' <<<"$HEALTH_CALL_RESULT"; then
  printf '%s\n' 'A foundation health call unexpectedly allowed a care mistake.' >&2
  exit 1
fi
if [[ "$(grep -c '"treatment.guided_recovery"' <<<"$HEALTH_CALL_RESULT")" -ne 7 ]]; then
  printf '%s\n' 'All health calls were not resolved with Guided Recovery.' >&2
  exit 1
fi
if [[ "$(grep -c '"start_health_treatment"' <<<"$HEALTH_COMMAND_RESULT")" -ne 7 ]]; then
  printf '%s\n' 'Desktop/mobile/recovery/CLI health treatment did not create exactly seven command records.' >&2
  exit 1
fi
fi

GLOBAL_SELECTION_RESULT="$(spacetime sql \
  --no-config \
  --server "$DB_SERVER" \
  "$DATABASE" \
  'SELECT trigger_reason, selected_event_key FROM random_event_selection')"
GLOBAL_SELECTION_IDENTITY_RESULT="$(spacetime sql \
  --no-config \
  --server "$DB_SERVER" \
  "$DATABASE" \
  'SELECT pet_id, form_sequence FROM random_event_selection')"
printf '%s\n%s\n' "$GLOBAL_SELECTION_RESULT" "$GLOBAL_SELECTION_IDENTITY_RESULT"
GLOBAL_SELECTION_COUNT="$(grep -c '"evolution.entered_form"' <<<"$GLOBAL_SELECTION_RESULT" || true)"
GLOBAL_SELECTION_PAIRS="$(awk -F'|' '
  /^[[:space:]]*"/ {
    pet = $1;
    sequence = $2;
    gsub(/^[[:space:]]+|[[:space:]]+$/, "", pet);
    gsub(/^[[:space:]]+|[[:space:]]+$/, "", sequence);
    gsub(/"/, "", pet);
    print pet "|" sequence;
  }
' <<<"$GLOBAL_SELECTION_IDENTITY_RESULT" | sort)"
UNIQUE_GLOBAL_SELECTION_COUNT="$(sort -u <<<"$GLOBAL_SELECTION_PAIRS" | grep -c . || true)"
POLLEN_FORM_PAIRS="$(awk -F'|' '
  /"species.pollen"/ {
    pet = $1;
    sequence = $4;
    gsub(/^[[:space:]]+|[[:space:]]+$/, "", pet);
    gsub(/^[[:space:]]+|[[:space:]]+$/, "", sequence);
    gsub(/"/, "", pet);
    print pet "|" sequence;
  }
' <<<"$FORM_HISTORY_RESULT" | sort -u)"
UNMATCHED_SELECTION_PAIRS="$(comm -23 \
  <(printf '%s\n' "$GLOBAL_SELECTION_PAIRS" | sort -u) \
  <(printf '%s\n' "$POLLEN_FORM_PAIRS" | sort -u))"
if [[ "$GLOBAL_SELECTION_COUNT" -ne "$UNIQUE_GLOBAL_SELECTION_COUNT" ]]; then
  printf '%s\n' 'A form transition produced more than one random-event selection.' >&2
  exit 1
fi
if [[ "$GLOBAL_SELECTION_COUNT" -gt "$POLLEN_FORM_COUNT" ]] || [[ -n "$UNMATCHED_SELECTION_PAIRS" ]]; then
  printf '%s\n' 'A random-event selection does not belong to a persisted Pollen form transition.' >&2
  exit 1
fi
# A transition may legitimately produce no selection when no definition is eligible or an existing
# event suppresses another offer. The contract is therefore at most one selection per Pollen form.
if [[ "${SPACETIME_WEB_SMOKE_SKIP_E2E:-0}" == "1" ]]; then
  if [[ "$(grep -c '"event.pollen.repeated_reply"' <<<"$GLOBAL_SELECTION_RESULT")" -ne 1 ]]; then
    printf '%s\n' 'The CLI-only flow did not retain its deterministic Pollen event.' >&2
    exit 1
  fi
else
  if [[ "$GLOBAL_SELECTION_COUNT" -lt 2 ]] || \
    [[ "$(grep -c '"event.pollen.repeated_reply"' <<<"$GLOBAL_SELECTION_RESULT")" -ne $((GLOBAL_SELECTION_COUNT - 2)) ]]; then
    printf '%s\n' 'The shared engine did not retain the expected independently selected Pollen events.' >&2
    exit 1
  fi
  if [[ "$(grep -c '"event.universal.quiet_observation"' <<<"$GLOBAL_SELECTION_RESULT")" -ne 1 ]]; then
    printf '%s\n' 'The shared engine did not retain exactly one universal event.' >&2
    exit 1
  fi
  if [[ "$(grep -c '"event.pulseglass.first_pulse_echo"' <<<"$GLOBAL_SELECTION_RESULT")" -ne 1 ]]; then
    printf '%s\n' 'The shared engine did not retain exactly one Pulseglass origin-line event.' >&2
    exit 1
  fi
fi

GLOBAL_INSTANCE_RESULT="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
  'SELECT event_key, shape, status FROM random_event_instance')"
printf '%s\n' "$GLOBAL_INSTANCE_RESULT"
if [[ "$(grep -c '"event\.' <<<"$GLOBAL_INSTANCE_RESULT")" -ne "$GLOBAL_SELECTION_COUNT" ]]; then
  printf '%s\n' 'Each selected definition did not produce exactly one persistent event instance.' >&2
  exit 1
fi
if [[ "$(grep -Ec '"(offered|resolved|expired|dismissed)"' <<<"$GLOBAL_INSTANCE_RESULT")" -ne "$GLOBAL_SELECTION_COUNT" ]]; then
  printf '%s\n' 'A persisted random event ended in an unexpected lifecycle state.' >&2
  exit 1
fi
if [[ "$(grep -c '"dismissed"' <<<"$GLOBAL_INSTANCE_RESULT")" -lt 1 ]]; then
  printf '%s\n' 'The verified random-event flows did not preserve any dismissed outcome.' >&2
  exit 1
fi

kill "$DB_PID"
wait "$DB_PID" 2>/dev/null || true
DB_PID=""

PLAYWRIGHT_BASE_URL="$WEB_SERVER" \
  bash tools/playwright/run-e2e.sh \
  --config=playwright.cross-stack.config.ts \
  --grep='surfaces an unavailable backend' 

printf '%s\n' 'Web-to-SpaceTimeDB identity, automatic Blinkseed growth, shared recovery-Champion evolution, recoverable health, deterministic practice battles, replay persistence, and unavailable-backend smoke tests passed.'
