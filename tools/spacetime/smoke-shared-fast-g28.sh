#!/usr/bin/env bash
set -euo pipefail

export PATH="$PWD/node_modules/.bin:$HOME/.local/bin:$PATH"
SERVER="${SPACETIME_SHARED_FAST_SERVER:-maincloud}"
SERVER_URL="${SPACETIME_SHARED_FAST_SERVER_URL:-https://maincloud.spacetimedb.com}"
WEB_PORT="${SPACETIME_SHARED_FAST_G28_WEB_PORT:-4195}"
WEB_SERVER="http://127.0.0.1:${WEB_PORT}"
DATABASE="digital-realms-g28-fast-$(date +%s)-$$"
TEMP_DIR="$(mktemp -d)"
FAST_MODULE="$TEMP_DIR/game-module"
WEB_LOG="$TEMP_DIR/vite.log"
WEB_PID=""
DATABASE_CREATED="false"

cleanup() {
  local status=$?
  if [[ "$status" -ne 0 ]]; then
    printf '%s\n' '--- G28 lifecycle diagnostics ---' >&2
    if [[ "$DATABASE_CREATED" == "true" ]]; then
      spacetime sql --no-config --server "$SERVER" "$DATABASE" \
        "SELECT pet.species_key, pet.stage, pet.status, partner_lifecycle_state.life_stage, partner_lifecycle_state.mortality_status, partner_lifecycle_state.mortality_cause, partner_lifecycle_state.rescue_count, partner_lifecycle_state.rescue_points FROM partner_lifecycle_state JOIN pet ON partner_lifecycle_state.pet_id = pet.id" >&2 || true
      spacetime sql --no-config --server "$SERVER" "$DATABASE" \
        "SELECT event_type, mortality_cause, mortality_status_before, mortality_status_after, rescue_points FROM partner_lifecycle_event" >&2 || true
      spacetime sql --no-config --server "$SERVER" "$DATABASE" \
        "SELECT eligible, trait_key, generation, egg_id FROM partner_legacy_record" >&2 || true
    fi
    printf '%s\n' '--- G28 Vite log ---' >&2
    cat "$WEB_LOG" >&2 2>/dev/null || true
  fi
  if [[ -n "$WEB_PID" ]]; then
    pkill -P "$WEB_PID" 2>/dev/null || true
    kill "$WEB_PID" 2>/dev/null || true
    wait "$WEB_PID" 2>/dev/null || true
  fi
  if [[ "$DATABASE_CREATED" == "true" ]]; then
    spacetime delete --no-config --server "$SERVER" --yes "$DATABASE" >/dev/null 2>&1 || true
  fi
  rm -rf "$TEMP_DIR"
  return "$status"
}
trap cleanup EXIT INT TERM

if ! spacetime login show >/dev/null 2>&1; then
  printf '%s\n' 'Shared fast G28 smoke requires an authenticated SpaceTimeDB CLI identity.' >&2
  exit 1
fi
if ss -ltn 2>/dev/null | grep -q ":${WEB_PORT}"; then
  printf 'Required shared G28 web port is already occupied: %s\n' "$WEB_PORT" >&2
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
VITE_CONTENT_RELEASE=g28-fast-lifecycle \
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

for config in playwright.cross-stack.config.ts playwright.cross-stack.mobile.config.ts; do
  PLAYWRIGHT_BASE_URL="$WEB_SERVER" \
    bash tools/playwright/run-e2e.sh --config="$config" \
    apps/web/e2e-cross-stack/partner-mortality.spec.ts
done

MODULE_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT module_version, schema_version FROM module_info')"
LIFECYCLE_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT pet.status, partner_lifecycle_state.mortality_status, partner_lifecycle_state.rescue_count, partner_lifecycle_state.rescue_points FROM partner_lifecycle_state JOIN pet ON partner_lifecycle_state.pet_id = pet.id")"
EVENT_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT event_type, mortality_status_after, rescue_points FROM partner_lifecycle_event")"
LEGACY_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT eligible, trait_key, generation, egg_id FROM partner_legacy_record")"
RESCUE_INPUT_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT COUNT(*) AS rescue_input_count FROM partner_rescue_input")"

printf '%s\n%s\n%s\n%s\n%s\n' \
  "$MODULE_RESULT" "$LIFECYCLE_RESULT" "$EVENT_RESULT" "$LEGACY_RESULT" "$RESCUE_INPUT_RESULT"

grep -q '"0.44.0-partner-mortality"' <<<"$MODULE_RESULT"
grep -Eq '[|[:space:]]44[[:space:]]*$' <<<"$MODULE_RESULT"
if [[ "$(grep -c '"deceased"' <<<"$LIFECYCLE_RESULT")" -ne 2 ]]; then
  printf '%s\n' 'Expected two deceased partner rows with both pet and lifecycle status.' >&2
  exit 1
fi
if [[ "$(grep -c '"stable"' <<<"$LIFECYCLE_RESULT")" -ne 2 ]]; then
  printf '%s\n' 'Expected two rescued partners to return to stable lifecycle status.' >&2
  exit 1
fi
if [[ "$(grep -c '"partner_rescued"' <<<"$EVENT_RESULT")" -ne 2 ]]; then
  printf '%s\n' 'Expected two immutable partner_rescued lifecycle events.' >&2
  exit 1
fi
if [[ "$(grep -c '"partner_died"' <<<"$EVENT_RESULT")" -ne 2 ]]; then
  printf '%s\n' 'Expected two immutable partner_died lifecycle events.' >&2
  exit 1
fi
if [[ "$(grep -c '"legacy_trait.remembered_pulse"' <<<"$LEGACY_RESULT")" -ne 2 ]]; then
  printf '%s\n' 'Expected two eligible Remembered Pulse Legacy Egg records.' >&2
  exit 1
fi
if [[ "$(grep -c 'true' <<<"$LEGACY_RESULT")" -ne 2 ]]; then
  printf '%s\n' 'Expected every death scenario to produce an eligible legacy record.' >&2
  exit 1
fi
if [[ "$(grep -c 'some' <<<"$LEGACY_RESULT")" -ne 2 ]]; then
  printf '%s\n' 'Expected every eligible legacy record to reference a new Egg.' >&2
  exit 1
fi
if ! tail -n 1 <<<"$RESCUE_INPUT_RESULT" | grep -Eq '[1-9][0-9]*'; then
  printf '%s\n' 'Expected persisted rescue input audit rows.' >&2
  exit 1
fi

spacetime delete --no-config --server "$SERVER" --yes "$DATABASE" >/dev/null
DATABASE_CREATED="false"

printf '%s\n' \
  'G28 biological aging, critical notice, rescue, death, Memorial, Legacy Egg, desktop/mobile persistence, SQL audit, and cleanup smoke passed.'
