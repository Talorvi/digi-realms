#!/usr/bin/env bash
set -euo pipefail

export PATH="$HOME/.local/bin:$PATH"
SERVER="${SPACETIME_STAGING_SERVER:-maincloud}"
DATABASE="${SPACETIME_STAGING_DATABASE:-digital-realms-staging}"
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

player = tables.get("player")
if player is None:
    errors.append("published schema is missing private table player")
elif "Private" not in player.get("table_access", {}):
    errors.append("published table player must remain private")

for reducer_name in ("register_player", "update_player_profile"):
    if reducer_name not in reducers:
        errors.append(f"published schema is missing reducer {reducer_name}")

my_player = views.get("my_player")
if my_player is None:
    errors.append("published schema is missing view my_player")
else:
    if not my_player.get("is_public"):
        errors.append("published view my_player is not public")
    if my_player.get("is_anonymous"):
        errors.append("published view my_player must be scoped to the sender")

if errors:
    for error in errors:
        print(f"ERROR: {error}", file=sys.stderr)
    raise SystemExit(1)

print("Published staging schema contains the required foundation and player identity surface.")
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
grep -q "$REQUEST_ID" <<<"$RESULT"
printf 'Staging publish verified: server=%s database=%s\n' "$SERVER" "$DATABASE"
