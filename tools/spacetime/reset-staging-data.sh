#!/usr/bin/env bash
set -euo pipefail

export PATH="$HOME/.local/bin:$PATH"

SERVER="${SPACETIME_RESET_SERVER:-maincloud}"
DATABASE="${SPACETIME_RESET_DATABASE:-digital-realms-staging-talorvi}"
MODULE_PATH="${SPACETIME_RESET_MODULE_PATH:-modules/game}"
CONFIRMATION="${SPACETIME_RESET_CONFIRM_DATABASE:-}"
ALLOW_RESET="${SPACETIME_ALLOW_DESTRUCTIVE_RESET:-false}"
TEMP_DIR="$(mktemp -d)"

cleanup() {
  rm -rf "$TEMP_DIR"
}
trap cleanup EXIT INT TERM

if [[ "$ALLOW_RESET" != "true" ]]; then
  printf '%s\n' 'Refusing destructive database reset.' >&2
  printf '%s\n' 'Set SPACETIME_ALLOW_DESTRUCTIVE_RESET=true to continue.' >&2
  exit 1
fi

if [[ "$CONFIRMATION" != "$DATABASE" ]]; then
  printf 'Reset confirmation does not match database name: %s\n' "$DATABASE" >&2
  printf 'Set SPACETIME_RESET_CONFIRM_DATABASE=%s to continue.\n' "$DATABASE" >&2
  exit 1
fi

if [[ ! "$DATABASE" =~ ^[a-z0-9]+(-[a-z0-9]+)*$ ]]; then
  printf 'Invalid database name: %s\n' "$DATABASE" >&2
  exit 1
fi

if [[ ! -d "$MODULE_PATH" ]]; then
  printf 'SpaceTimeDB module path does not exist: %s\n' "$MODULE_PATH" >&2
  exit 1
fi

if [[ ! "$SERVER" =~ ^https?://(127\.0\.0\.1|localhost)(:|/) ]]; then
  if ! spacetime login show >/dev/null 2>&1; then
    printf '%s\n' 'Destructive reset requires an authenticated SpaceTimeDB CLI identity.' >&2
    exit 1
  fi
fi

count_rows() {
  local table_name="$1"
  local result count
  result="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
    "SELECT COUNT(*) AS row_count FROM $table_name")"
  count="$(grep -E '^[[:space:]]*[0-9]+[[:space:]]*$' <<<"$result" | tail -n 1 | tr -d '[:space:]')"
  if [[ -z "$count" ]]; then
    printf 'Unable to read row count for table: %s\n' "$table_name" >&2
    printf '%s\n' "$result" >&2
    exit 1
  fi
  printf '%s' "$count"
}

printf 'Preparing destructive reset: server=%s database=%s module=%s\n' \
  "$SERVER" "$DATABASE" "$MODULE_PATH"

for table_name in player owned_egg pet player_technique_unlock partner_technique_knowledge \
  partner_combat_loadout practice_battle rich_practice_battle team_battle expedition_run; do
  printf 'Before reset: %-32s %s\n' "$table_name" "$(count_rows "$table_name")"
done

spacetime publish \
  --no-config \
  --server "$SERVER" \
  --module-path "$MODULE_PATH" \
  --delete-data=always \
  --yes=remote,delete-data,migrate,break-clients \
  "$DATABASE"

spacetime describe \
  --no-config \
  --server "$SERVER" \
  --json \
  "$DATABASE" >"$TEMP_DIR/schema.json"

python3 - "$TEMP_DIR/schema.json" >"$TEMP_DIR/table-names.txt" <<'PY'
import json
import sys

with open(sys.argv[1], encoding="utf-8") as handle:
    schema = json.load(handle)

for table in sorted(schema.get("tables", []), key=lambda item: item.get("name", "")):
    name = table.get("name")
    if name:
        print(name)
PY

declare -A EXPECTED_ROWS=(
  [module_info]=1
  [world_calendar_state]=1
  [world_calendar_schedule]=1
  [expedition_region_weather_state]=3
  [expedition_weather_schedule]=3
)

nonzero_tables=0
verified_tables=0
while IFS= read -r table_name; do
  [[ -n "$table_name" ]] || continue
  actual_count="$(count_rows "$table_name")"
  expected_count="${EXPECTED_ROWS[$table_name]:-0}"
  if [[ "$actual_count" != "$expected_count" ]]; then
    printf 'Unexpected row count after reset: %s expected=%s actual=%s\n' \
      "$table_name" "$expected_count" "$actual_count" >&2
    exit 1
  fi
  if [[ "$actual_count" != "0" ]]; then
    printf 'Retained global state: %-32s %s\n' "$table_name" "$actual_count"
    nonzero_tables=$((nonzero_tables + 1))
  fi
  verified_tables=$((verified_tables + 1))
done <"$TEMP_DIR/table-names.txt"

MODULE_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT module_version, schema_version FROM module_info')"
printf '%s\n' "$MODULE_RESULT"

printf 'Destructive reset verified: %s tables checked, %s global tables retained, all player data empty.\n' \
  "$verified_tables" "$nonzero_tables"
