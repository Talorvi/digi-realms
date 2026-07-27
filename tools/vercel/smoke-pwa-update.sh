#!/usr/bin/env bash
set -euo pipefail

HOST="127.0.0.1"
PORT="${PWA_UPDATE_SMOKE_PORT:-4176}"
URL="http://${HOST}:${PORT}"
TEMP_ROOT="$(mktemp -d)"
SERVER_PID=""

cleanup() {
  if [[ -n "$SERVER_PID" ]] && kill -0 "$SERVER_PID" 2>/dev/null; then
    kill "$SERVER_PID" 2>/dev/null || true
    wait "$SERVER_PID" 2>/dev/null || true
  fi
  rm -rf "$TEMP_ROOT"
}
trap cleanup EXIT INT TERM

build_release() {
  local release="$1"
  local output_directory="$2"

  VITE_DIGITAL_REALMS_ENV=preview \
  VITE_LOG_LEVEL=info \
  VITE_SPACETIME_SERVER_URL=https://spacetime-preview.example.invalid \
  VITE_SPACETIME_DATABASE=digital-realms-preview \
  VITE_CONTENT_RELEASE="$release" \
  VITE_RULESET_VERSION=pulseglass-foundation-1 \
  VITE_OIDC_ISSUER='' \
  VITE_OIDC_CLIENT_ID='' \
    corepack pnpm --filter @digital-realms/web exec vite build \
    --mode production \
    --outDir "$output_directory" \
    --emptyOutDir >/dev/null
}

build_release pwa-update-smoke-v1 "$TEMP_ROOT/v1"
build_release pwa-update-smoke-v2 "$TEMP_ROOT/v2"

python3 tools/vercel/pwa-release-server.py "$TEMP_ROOT/v1" "$TEMP_ROOT/v2" "$PORT" &
SERVER_PID=$!

for _ in {1..120}; do
  if curl --silent --fail --connect-timeout 1 --max-time 2 "$URL/" >/dev/null 2>&1; then
    break
  fi
  if ! kill -0 "$SERVER_PID" 2>/dev/null; then
    printf '%s\n' 'PWA release server stopped before becoming ready.' >&2
    exit 1
  fi
  sleep 0.1
done

PLAYWRIGHT_BASE_URL="$URL" \
  bash tools/playwright/run-e2e.sh \
  --config=playwright.pwa.config.ts \
  apps/web/e2e-pwa/pwa-update.spec.ts

printf '%s\n' 'PWA release handoff passed without a hard refresh.'
