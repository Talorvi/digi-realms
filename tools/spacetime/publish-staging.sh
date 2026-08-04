#!/usr/bin/env bash
set -euo pipefail

export PATH="$HOME/.local/bin:$PATH"
SERVER="${SPACETIME_STAGING_SERVER:-maincloud}"
DATABASE="${SPACETIME_STAGING_DATABASE:-digital-realms-staging-talorvi}"
ALLOW_LOCAL_TEST="${SPACETIME_ALLOW_LOCAL_STAGING_TEST:-false}"
TEMP_DIR="$(mktemp -d)"
REQUEST_ID="staging-smoke-$(date +%s)-$$"

cleanup() {
  rm -rf "$TEMP_DIR"
}
trap cleanup EXIT INT TERM

if [[ ! "$DATABASE" =~ ^[a-z0-9]+(-[a-z0-9]+)*$ ]]; then
  printf 'Invalid staging database name: %s\n' "$DATABASE" >&2
  exit 1
fi

if [[ "$SERVER" =~ ^https?://(127\.0\.0\.1|localhost)(:|/) ]] && [[ "$ALLOW_LOCAL_TEST" != "true" ]]; then
  printf '%s\n' 'Refusing to treat a local server as staging without SPACETIME_ALLOW_LOCAL_STAGING_TEST=true.' >&2
  exit 1
fi

if [[ "$ALLOW_LOCAL_TEST" != "true" ]]; then
  if ! spacetime login show >/dev/null 2>&1; then
    printf '%s\n' 'SpaceTimeDB staging publish requires an authenticated CLI identity.' >&2
    printf '%s\n' 'Run spacetime login or provide the authenticated CLI configuration used by CI.' >&2
    exit 1
  fi
fi

spacetime publish \
  --no-config \
  --server "$SERVER" \
  --module-path modules/game \
  --delete-data=never \
  --yes \
  "$DATABASE"

bash tools/spacetime/generate-bindings.sh "$TEMP_DIR/generated" >/dev/null

spacetime describe \
  --no-config \
  --server "$SERVER" \
  --json \
  "$DATABASE" >"$TEMP_DIR/remote-schema.json"

python3 - "$TEMP_DIR/remote-schema.json" <<'PYSCHEMA'
import json
import sys

path = sys.argv[1]
with open(path, encoding="utf-8") as handle:
    schema = json.load(handle)

tables = {table.get("name"): table for table in schema.get("tables", [])}
reducers = {reducer.get("name"): reducer for reducer in schema.get("reducers", [])}
views = {
    item["View"].get("name"): item["View"]
    for item in schema.get("misc_exports", [])
    if isinstance(item, dict) and isinstance(item.get("View"), dict)
}
errors = []

module_info = tables.get("module_info")
if module_info is None:
    errors.append("published schema is missing public table module_info")
elif "Public" not in module_info.get("table_access", {}):
    errors.append("published table module_info is not public")

if "development_ping" not in reducers:
    errors.append("published schema is missing reducer development_ping")
if "init" not in reducers:
    errors.append("published schema is missing lifecycle reducer init")

for table_name in (
    "player",
    "player_account_progression",
    "player_account_progression_event",
    "player_species_research",
    "player_species_research_event",
    "player_mission_unlock",
    "player_achievement",
    "starter_selection",
    "owned_egg",
    "pet",
    "pet_form_history",
    "care_evidence_event",
    "training_session",
    "partner_care_call",
    "partner_bond_state",
    "partner_bond_event",
    "partner_personality_state",
    "partner_personality_event",
    "partner_environment_state",
    "partner_environment_event",
    "partner_terrarium_state",
    "partner_terrarium_event",
    "partner_terrarium_appearance_event",
    "partner_provenance",
    "random_event_selection",
    "random_event_selection_candidate",
    "random_event_instance",
    "random_event_instance_choice",
    "random_event_instance_outcome",
    "random_event_outcome_evidence",
    "partner_journal_observation",
    "partner_research_clue",
    "partner_growth_state",
    "partner_growth_event",
    "partner_evolution_evidence_state",
    "partner_evolution_evidence_event",
    "practice_battle",
    "practice_battle_event",
    "rich_practice_battle",
    "rich_practice_battle_event",
    "team_battle",
    "team_battle_participant",
    "team_battle_combatant",
    "team_battle_event",
    "team_battle_challenge",
    "player_dungeon_progress",
    "dungeon_floor_result",
    "dungeon_reward_claim",
    "partner_technique_knowledge",
    "player_technique_unlock",
    "partner_combat_loadout",
    "partner_health_state",
    "partner_health_event",
    "partner_health_call",
    "partner_injury_state",
    "partner_injury_event",
    "partner_injury_call",
    "partner_permanent_wound",
    "partner_pvp_injury_roll",
    "partner_lifecycle_state",
    "partner_lifecycle_event",
    "partner_mortality_schedule",
    "partner_rescue_input",
    "partner_legacy_record",
    "partner_progression_state",
    "partner_progression_event",
    "player_library_milestone_grant",
    "player_library_reward_claim",
    "player_daily_routine",
    "partner_rest_state",
    "partner_rest_event",
    "partner_rest_schedule",
    "partner_time_freeze",
    "partner_evolution_clock",
    "partner_evolution_schedule",
    "partner_evolution_window_result",
    "partner_evolution_decision",
    "partner_care_call_schedule",
    "partner_v_pet_state",
    "partner_care_mistake_event",
    "partner_v_pet_event",
    "partner_digestive_state",
    "partner_waste_item",
    "partner_waste_event",
    "partner_waste_schedule",
    "partner_waste_age_schedule",
    "partner_sanitation_call",
    "expedition_run",
    "expedition_timeline_event",
    "expedition_schedule",
    "player_expedition_wallet",
    "player_expedition_supply",
    "player_expedition_equipment",
    "expedition_region_weather_state",
    "expedition_weather_schedule",
    "expedition_run_weather",
    "expedition_event_weather",
    "active_partner",
    "processed_command",
):
    table = tables.get(table_name)
    if table is None:
        errors.append(f"published schema is missing private table {table_name}")
    elif "Private" not in table.get("table_access", {}):
        errors.append(f"published table {table_name} must remain private")

for reducer_name in (
    "register_player",
    "update_player_profile",
    "update_daily_routine",
    "choose_starter_egg",
    "acknowledge_egg",
    "hatch_egg",
    "evolve_partner",
    "interact_with_environment",
    "place_terrarium_decoration",
    "remove_terrarium_decoration",
    "set_terrarium_control",
    "set_terrarium_background",
    "feed_partner",
    "train_partner",
    "start_training",
    "complete_training",
    "clean_partner",
    "put_partner_to_sleep",
    "wake_partner",
    "resolve_random_event",
    "dismiss_random_event",
    "start_practice_battle",
    "start_rich_practice_battle",
    "start_team_practice_battle",
    "start_dungeon_floor",
    "create_team_battle_challenge",
    "respond_team_battle_challenge",
    "cancel_team_battle_challenge",
    "update_combat_loadout",
    "start_health_treatment",
    "start_injury_treatment",
    "acknowledge_mortality_notice",
    "submit_mortality_rescue_input",
    "claim_tutorial_companion_egg",
    "select_partner",
    "set_partner_library_state",
    "craft_expedition_item",
    "start_expedition",
):
    if reducer_name not in reducers:
        errors.append(f"published schema is missing reducer {reducer_name}")

for view_name in (
    "my_player",
    "my_eggs",
    "my_active_partner",
    "my_partner_form_history",
    "my_care_evidence_summary",
    "my_training_sessions",
    "my_care_calls",
    "my_daily_routine",
    "my_partner_rest_states",
    "my_care_mistake_events",
    "my_pollen_cinderlyn_readiness",
    "my_pollen_rookie_routes",
    "my_partner_bond",
    "my_partner_personality",
    "my_partner_environment",
    "my_partner_terrariums",
    "my_partner_vpet_status",
    "my_partner_waste_items",
    "my_sanitation_calls",
    "my_random_event",
    "my_random_event_choices",
    "my_random_event_outcomes",
    "my_practice_battles",
    "my_practice_battle_events",
    "my_rich_practice_battles",
    "my_rich_practice_battle_events",
    "my_rich_technique_catalog",
    "my_team_battles",
    "my_team_battle_challenges",
    "my_team_battle_combatants",
    "my_team_battle_events",
    "my_dungeon_options",
    "my_dungeon_floors",
    "my_dungeon_floor_results",
    "my_practice_encounters",
    "my_known_techniques",
    "my_technique_library",
    "my_partner_technique_availability",
    "my_combat_loadout",
    "my_combat_loadout_status",
    "my_partner_health",
    "my_health_events",
    "my_health_calls",
    "my_partner_injuries",
    "my_injury_events",
    "my_injury_calls",
    "my_permanent_wounds",
    "my_pvp_injury_rolls",
    "my_partner_lifecycles",
    "my_lifecycle_events",
    "my_legacy_records",
    "my_partner_progression",
    "my_progression_events",
    "my_species_journal",
    "my_technique_journal",
    "my_partner_archive",
    "my_partner_library_capacity",
    "my_partner_library",
    "my_champion_readiness",
    "my_ultimate_readiness",
    "my_kernox_readiness",
    "my_hearthloom_readiness",
    "my_partner_evolution_clocks",
    "my_evolution_decisions",
    "my_account_progression",
    "my_account_progression_events",
    "my_species_research",
    "my_research_clues",
    "my_mission_unlocks",
    "my_achievements",
    "my_evolution_tree_nodes",
    "my_evolution_tree_edges",
    "my_expedition_region_options",
    "my_expedition_preparation_options",
    "my_expedition_runs",
    "my_expedition_timeline_events",
    "my_expedition_wallet",
    "my_expedition_weather_forecast",
):
    view = views.get(view_name)
    if view is None:
        errors.append(f"published schema is missing view {view_name}")
    else:
        if not view.get("is_public"):
            errors.append(f"published view {view_name} is not public")
        if view.get("is_anonymous"):
            errors.append(f"published view {view_name} must be scoped to the sender")

if errors:
    for error in errors:
        print(f"ERROR: {error}", file=sys.stderr)
    raise SystemExit(1)

print(
    "Published staging schema contains automatic Fresh-to-Mega evolution clocks, "
    "Hearthloom, shared techniques, rich combat, bounded team combat, PvP challenges, "
    "terrariums, moving training, daily rest, recurring Care Mistakes, sanitation, injuries, "
    "universal healthy partner storage, biological aging, mortality rescue, Memorial records, "
    "Legacy Eggs, persistent journal research, prepared live expeditions, regional weather fronts, "
    "the shared First Reach calendar, and server-authoritative regional dungeons."
)
PYSCHEMA

if ! diff -ru --exclude=COMPATIBILITY.md apps/web/src/generated "$TEMP_DIR/generated"; then
  printf '%s\n' 'Published staging schema does not match committed client bindings.' >&2
  exit 1
fi

spacetime call \
  --no-config \
  --server "$SERVER" \
  --yes \
  "$DATABASE" \
  development_ping \
  "$REQUEST_ID"

RESULT="$(spacetime sql \
  --no-config \
  --server "$SERVER" \
  "$DATABASE" \
  'SELECT module_name, module_version, schema_version, last_ping_request_id FROM module_info')"

printf '%s\n' "$RESULT"
grep -q 'digital-realms-game' <<<"$RESULT"
grep -q '0.77.0-first-reach-dungeons' <<<"$RESULT"
grep -Eq '[|[:space:]]55[[:space:]]*\|' <<<"$RESULT"
grep -q "$REQUEST_ID" <<<"$RESULT"

WEATHER_SCHEDULE_COUNT="$(spacetime sql \
  --no-config \
  --server "$SERVER" \
  "$DATABASE" \
  'SELECT COUNT(*) AS weather_schedule_count FROM expedition_weather_schedule')"
CALENDAR_SCHEDULE_COUNT="$(spacetime sql \
  --no-config \
  --server "$SERVER" \
  "$DATABASE" \
  'SELECT COUNT(*) AS calendar_schedule_count FROM world_calendar_schedule')"
printf '%s\n%s\n' "$WEATHER_SCHEDULE_COUNT" "$CALENDAR_SCHEDULE_COUNT"
grep -Eq '^[[:space:]]*3[[:space:]]*$' <<<"$(tail -n 1 <<<"$WEATHER_SCHEDULE_COUNT")"
grep -Eq '^[[:space:]]*1[[:space:]]*$' <<<"$(tail -n 1 <<<"$CALENDAR_SCHEDULE_COUNT")"
printf 'Staging publish verified: server=%s database=%s\n' "$SERVER" "$DATABASE"
