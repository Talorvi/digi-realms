#!/usr/bin/env bash
set -euo pipefail

HOST="127.0.0.1"
PORT="${VERCEL_STATIC_SMOKE_PORT:-4174}"
URL="http://${HOST}:${PORT}"
LOG_FILE="${TMPDIR:-/tmp}/digital-realms-vercel-static-$$.log"
SERVER_PID=""

cleanup() {
  if [[ -n "$SERVER_PID" ]] && kill -0 "$SERVER_PID" 2>/dev/null; then
    kill "$SERVER_PID" 2>/dev/null || true
    wait "$SERVER_PID" 2>/dev/null || true
  fi
  rm -f "$LOG_FILE"
}
trap cleanup EXIT INT TERM

export VITE_DIGITAL_REALMS_ENV=preview
export VITE_LOG_LEVEL=info
export VITE_SPACETIME_SERVER_URL=https://spacetime-preview.example.invalid
export VITE_SPACETIME_DATABASE=digital-realms-preview
export VITE_CONTENT_RELEASE=preview-validation
export VITE_RULESET_VERSION=pulseglass-foundation-1
export VITE_OIDC_ISSUER=''
export VITE_OIDC_CLIENT_ID=''

corepack pnpm --filter @digital-realms/web build:production

pushd apps/web >/dev/null
node_modules/.bin/vite preview --host "$HOST" --port "$PORT" >"$LOG_FILE" 2>&1 &
SERVER_PID=$!
popd >/dev/null

for _ in {1..120}; do
  if curl --silent --fail --connect-timeout 1 --max-time 2 "$URL/journal" >/tmp/digital-realms-vercel-response-$$.html 2>/dev/null; then
    break
  fi
  if ! kill -0 "$SERVER_PID" 2>/dev/null; then
    cat "$LOG_FILE" >&2
    exit 1
  fi
  sleep 0.25
done

RESPONSE="$(cat /tmp/digital-realms-vercel-response-$$.html)"
rm -f /tmp/digital-realms-vercel-response-$$.html

grep -q '<div id="app"></div>' <<<"$RESPONSE"
grep -q 'pwa-update.js' apps/web/dist/sw.js
grep -q 'skipWaiting' apps/web/dist/sw.js
grep -q 'clientsClaim' apps/web/dist/sw.js
grep -q "self.addEventListener('activate'" apps/web/dist/pwa-update.js
grep -q 'digital-realms-pwa-metadata-v1' apps/web/dist/pwa-update.js
grep -q 'pwa-refresh.html' apps/web/dist/pwa-update.js
grep -q 'Updating Digital Realms' apps/web/dist/pwa-refresh.html
printf 'Static preview deep-link passed: %s/journal\n' "$URL"
printf '%s\n' 'PWA auto-update and client refresh policy verified.'
