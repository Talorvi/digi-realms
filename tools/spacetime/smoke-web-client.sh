#!/usr/bin/env bash
set -euo pipefail

export PATH="$HOME/.local/bin:$PATH"
DB_PORT="${SPACETIME_WEB_SMOKE_DB_PORT:-3104}"
WEB_PORT="${SPACETIME_WEB_SMOKE_WEB_PORT:-4175}"
DB_SERVER="http://127.0.0.1:${DB_PORT}"
WEB_SERVER="http://127.0.0.1:${WEB_PORT}"
DATABASE="digital-realms-web-smoke-$(date +%s)-$$"
TEMP_DIR="$(mktemp -d)"
DB_LOG="$TEMP_DIR/spacetimedb.log"
WEB_LOG="$TEMP_DIR/vite.log"
DB_PID=""
WEB_PID=""

cleanup() {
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
}
trap cleanup EXIT INT TERM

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
  --module-path modules/game \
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

PLAYWRIGHT_BASE_URL="$WEB_SERVER" \
  bash tools/playwright/run-e2e.sh \
  --config=playwright.cross-stack.config.ts \
  --grep='connects through generated bindings|registers a private player' 

RESULT="$(spacetime sql \
  --no-config \
  --server "$DB_SERVER" \
  "$DATABASE" \
  'SELECT ping_count, last_ping_request_id FROM module_info')"
printf '%s\n' "$RESULT"
grep -Eq '^[[:space:]]*1[[:space:]]*\|' <<<"$RESULT"
grep -q 'web-diagnostic-' <<<"$RESULT"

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

PLAYER_RESULT="$(spacetime sql \
  --no-config \
  --server "$DB_SERVER" \
  "$DATABASE" \
  'SELECT username, display_name, timezone, locale, status, tutorial_step FROM player')"
printf '%s\n' "$PLAYER_RESULT"
grep -q 'player_' <<<"$PLAYER_RESULT"
grep -q '"CLI Updated"' <<<"$PLAYER_RESULT"
grep -q '"Europe/Warsaw"' <<<"$PLAYER_RESULT"
grep -q '"pl-PL"' <<<"$PLAYER_RESULT"
grep -q '"active"' <<<"$PLAYER_RESULT"

kill "$DB_PID"
wait "$DB_PID" 2>/dev/null || true
DB_PID=""

PLAYWRIGHT_BASE_URL="$WEB_SERVER" \
  bash tools/playwright/run-e2e.sh \
  --config=playwright.cross-stack.config.ts \
  --grep='surfaces an unavailable backend' 

printf '%s\n' 'Web-to-SpaceTimeDB foundation, player identity, and unavailable-backend smoke tests passed.'
