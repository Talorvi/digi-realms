#!/usr/bin/env bash
set -euo pipefail

DEPS_ROOT="${PLAYWRIGHT_LOCAL_DEPS_ROOT:-$HOME/.cache/playwright-local-deps}"
LIB_DIR="$DEPS_ROOT/root/usr/lib/x86_64-linux-gnu"
EXTERNAL_BASE_URL="${PLAYWRIGHT_BASE_URL:-}"
VITE_HOST="${PLAYWRIGHT_VITE_HOST:-127.0.0.1}"
VITE_PORT="${PLAYWRIGHT_VITE_PORT:-4173}"
BASE_URL="${EXTERNAL_BASE_URL:-http://${VITE_HOST}:${VITE_PORT}}"
VITE_MODE="${PLAYWRIGHT_VITE_MODE:-local-development}"
VITE_LOG="${TMPDIR:-/tmp}/digital-realms-playwright-vite-$$.log"
VITE_PID=""

cleanup() {
  if [[ -n "$VITE_PID" ]] && kill -0 "$VITE_PID" 2>/dev/null; then
    kill "$VITE_PID" 2>/dev/null || true
    wait "$VITE_PID" 2>/dev/null || true
  fi
  rm -f "$VITE_LOG"
}
trap cleanup EXIT INT TERM

if [[ "${CI:-false}" != "true" ]]; then
  if [[ ! -d "$LIB_DIR" ]]; then
    printf '%s\n' 'Playwright local browser dependencies are missing.' >&2
    printf '%s\n' 'Run: corepack pnpm playwright:install:local-deps' >&2
    exit 1
  fi

  export LD_LIBRARY_PATH="$LIB_DIR${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
fi

if [[ -z "$EXTERNAL_BASE_URL" ]]; then
  if curl --silent --fail --connect-timeout 1 --max-time 2 "$BASE_URL/habitat" >/dev/null 2>&1; then
    printf 'Playwright-owned Vite port is already in use: %s\n' "$BASE_URL" >&2
    printf '%s\n' 'Stop that server or set PLAYWRIGHT_BASE_URL explicitly to reuse it.' >&2
    exit 1
  fi

  pushd apps/web >/dev/null
  node_modules/.bin/vite \
    --mode "$VITE_MODE" \
    --host "$VITE_HOST" \
    --port "$VITE_PORT" \
    --strictPort \
    >"$VITE_LOG" 2>&1 &
  VITE_PID=$!
  popd >/dev/null

  export PLAYWRIGHT_BASE_URL="$BASE_URL"

  for _ in {1..120}; do
    if curl --silent --fail --connect-timeout 1 --max-time 2 "$BASE_URL/habitat" >/dev/null 2>&1; then
      break
    fi
    if ! kill -0 "$VITE_PID" 2>/dev/null; then
      cat "$VITE_LOG" >&2
      exit 1
    fi
    sleep 0.25
  done

  if ! curl --silent --fail --connect-timeout 1 --max-time 2 "$BASE_URL/habitat" >/dev/null 2>&1; then
    cat "$VITE_LOG" >&2
    printf '%s\n' 'Vite did not become ready for Playwright.' >&2
    exit 1
  fi
elif ! curl --silent --fail --connect-timeout 1 --max-time 2 "$BASE_URL/habitat" >/dev/null 2>&1; then
  printf 'Explicit Playwright base URL is unavailable: %s\n' "$BASE_URL" >&2
  exit 1
fi

corepack pnpm exec playwright test "$@"
