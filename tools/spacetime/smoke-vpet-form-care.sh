#!/usr/bin/env bash
set -euo pipefail

export PATH="$HOME/.local/bin:$PATH"
DB_PORT="${SPACETIME_VPET_FORM_CARE_PORT:-3141}"
DB_SERVER="http://127.0.0.1:${DB_PORT}"
DATABASE="digital-realms-vpet-form-care-$(date +%s)-$$"
TEMP_DIR="$(mktemp -d)"
SMOKE_MODULE="$TEMP_DIR/game-module"
DB_LOG="$TEMP_DIR/spacetimedb.log"
DB_PID=""

uuid_call_arg() {
  local uuid="$1"
  local decimal
  decimal="$(python3 -c "print(int('$uuid'.replace('-', ''), 16))")"
  printf '[%s]' "$decimal"
}

cleanup() {
  local status=$?
  if [[ "$status" -ne 0 ]]; then
    printf '%s\n' '--- V-Pet form-care SpaceTimeDB log ---' >&2
    cat "$DB_LOG" >&2 2>/dev/null || true
  fi
  if [[ -n "$DB_PID" ]] && kill -0 "$DB_PID" 2>/dev/null; then
    kill "$DB_PID" 2>/dev/null || true
    wait "$DB_PID" 2>/dev/null || true
  fi
  rm -rf "$TEMP_DIR"
  return "$status"
}
trap cleanup EXIT INT TERM

bash tools/spacetime/create-fast-test-module.sh "$SMOKE_MODULE"

python3 - "$SMOKE_MODULE/src/index.ts" <<'PYMODULE'
from pathlib import Path
import sys

path = Path(sys.argv[1])
source = path.read_text(encoding="utf-8")
replacements = {
    "satietyMilli: pulseglassCareRuleset.initialState.satiety,":
        "satietyMilli: 0, // V-Pet smoke starts with an urgent hunger call",
    "form.sourceSpeciesKey === blinkseedPollenPolicy.fromSpeciesKey ? 8 :":
        "form.sourceSpeciesKey === blinkseedPollenPolicy.fromSpeciesKey ? 15 :",
    "{ ...definition, key: callKey },\n      formSequence,\n      depletedAt,":
        "{ ...definition, key: callKey, graceSeconds: 1 }, // V-Pet smoke deadline\n      formSequence,\n      depletedAt,",
}
for needle, replacement in replacements.items():
    if source.count(needle) != 1:
        raise SystemExit(f"Unable to apply V-Pet smoke override for: {needle}")
    source = source.replace(needle, replacement)
path.write_text(source, encoding="utf-8")
PYMODULE

if ss -ltn 2>/dev/null | grep -q ":${DB_PORT}"; then
  printf 'Required V-Pet form-care smoke port is occupied: %s\n' "$DB_PORT" >&2
  exit 1
fi

spacetime start --data-dir "$TEMP_DIR/database" --non-interactive \
  --listen-addr "127.0.0.1:${DB_PORT}" >"$DB_LOG" 2>&1 &
DB_PID=$!
for _ in {1..120}; do
  curl --silent --fail --connect-timeout 1 --max-time 2 "$DB_SERVER/v1/ping" >/dev/null 2>&1 && break
  kill -0 "$DB_PID" 2>/dev/null || { cat "$DB_LOG" >&2; exit 1; }
  sleep 0.25
done

spacetime publish --no-config --server "$DB_SERVER" --module-path "$SMOKE_MODULE" \
  --delete-data=on-conflict --yes "$DATABASE"

USERNAME="vpet_$(date +%s)_$(( $$ % 1000 ))"
spacetime call --no-config --server "$DB_SERVER" --yes "$DATABASE" \
  register_player "$USERNAME" 'V-Pet Keeper' UTC en
spacetime call --no-config --server "$DB_SERVER" --yes "$DATABASE" \
  choose_starter_egg starter.pulseglass.first_signal

EGG_RESULT="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
  "SELECT owned_egg.id FROM owned_egg JOIN player ON owned_egg.player_id = player.id WHERE player.username = '$USERNAME'")"
EGG_ID="$(grep -oE '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}' <<<"$EGG_RESULT" | head -n 1)"
[[ -n "$EGG_ID" ]]
EGG_ARG="$(uuid_call_arg "$EGG_ID")"
sleep 2
spacetime call --no-config --server "$DB_SERVER" --yes "$DATABASE" acknowledge_egg "$EGG_ARG"
spacetime call --no-config --server "$DB_SERVER" --yes "$DATABASE" hatch_egg "$EGG_ARG"

PET_RESULT="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
  "SELECT pet.id FROM pet JOIN player ON pet.player_id = player.id WHERE player.username = '$USERNAME'")"
PET_ID="$(grep -oE '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}' <<<"$PET_RESULT" | head -n 1)"
[[ -n "$PET_ID" ]]
PET_ARG="$(uuid_call_arg "$PET_ID")"

INITIAL_CALL_RESULT="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
  "SELECT call_key, status, can_generate_care_mistake FROM partner_care_call WHERE pet_id = '$PET_ID'")"
INITIAL_SCHEDULE_RESULT="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
  "SELECT call_id, grace_deadline FROM partner_care_call_schedule WHERE pet_id = '$PET_ID'")"
printf '%s\n%s\n' "$INITIAL_CALL_RESULT" "$INITIAL_SCHEDULE_RESULT"
grep -q 'care_call.universal.hunger.episode_1' <<<"$INITIAL_CALL_RESULT"
grep -q '"offered"' <<<"$INITIAL_CALL_RESULT"
grep -q 'true' <<<"$INITIAL_CALL_RESULT"
grep -q 'care_call.universal.hunger.episode_1' <<<"$INITIAL_SCHEDULE_RESULT"

sleep 2
MISTAKE_RESULT="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
  "SELECT form_sequence, condition_hearts, care_mistakes, completed_trainings, effort_hearts FROM partner_v_pet_state WHERE pet_id = '$PET_ID'")"
printf '%s\n' "$MISTAKE_RESULT"
grep -Eq '[|[:space:]]0[[:space:]]*\|[[:space:]]*3[[:space:]]*\|[[:space:]]*1[[:space:]]*\|[[:space:]]*0[[:space:]]*\|[[:space:]]*0[[:space:]]*$' <<<"$MISTAKE_RESULT"

for index in 1 2 3 4; do
  spacetime call --no-config --server "$DB_SERVER" --yes "$DATABASE" \
    train_partner "$(cat /proc/sys/kernel/random/uuid)" "$PET_ARG" training.pulse_focus
done

EFFORT_RESULT="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
  "SELECT form_sequence, condition_hearts, care_mistakes, completed_trainings, effort_hearts FROM partner_v_pet_state WHERE pet_id = '$PET_ID'")"
EVENT_RESULT="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
  "SELECT event_kind, form_sequence, condition_hearts_after, completed_trainings_after, effort_hearts_after FROM partner_v_pet_event WHERE pet_id = '$PET_ID'")"
printf '%s\n%s\n' "$EFFORT_RESULT" "$EVENT_RESULT"
grep -Eq '[|[:space:]]0[[:space:]]*\|[[:space:]]*3[[:space:]]*\|[[:space:]]*1[[:space:]]*\|[[:space:]]*4[[:space:]]*\|[[:space:]]*1[[:space:]]*$' <<<"$EFFORT_RESULT"
[[ "$(grep -c '"training_completed"' <<<"$EVENT_RESULT")" -eq 4 ]]
[[ "$(grep -c '"care_mistake"' <<<"$EVENT_RESULT")" -eq 1 ]]

for _ in {1..100}; do
  SPECIES_RESULT="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
    "SELECT species_key FROM pet WHERE id = '$PET_ID'")"
  grep -q '"species.pollen"' <<<"$SPECIES_RESULT" && break
  sleep 0.25
done
printf '%s\n' "$SPECIES_RESULT"
grep -q '"species.pollen"' <<<"$SPECIES_RESULT"

RESET_RESULT="$(spacetime sql --no-config --server "$DB_SERVER" "$DATABASE" \
  "SELECT form_sequence, condition_hearts, care_mistakes, completed_trainings, effort_hearts FROM partner_v_pet_state WHERE pet_id = '$PET_ID'")"
printf '%s\n' "$RESET_RESULT"
grep -Eq '[|[:space:]]1[[:space:]]*\|[[:space:]]*4[[:space:]]*\|[[:space:]]*0[[:space:]]*\|[[:space:]]*0[[:space:]]*\|[[:space:]]*0[[:space:]]*$' <<<"$RESET_RESULT"

printf '%s\n' \
  'V-Pet smoke passed: an ignored hunger call removed one Condition Heart, four trainings earned one Effort Heart, and evolution reset the form counters.'
