#!/usr/bin/env bash
set -euo pipefail

export PATH="$HOME/.local/bin:$PATH"
PORT="${SPACETIME_STAGING_SMOKE_PORT:-3102}"
SERVER="http://127.0.0.1:${PORT}"
DATABASE="digital-realms-staging-smoke-$(date +%s)-$$"
LOG_FILE="${TMPDIR:-/tmp}/${DATABASE}.log"
SERVER_PID=""

cleanup() {
  if [[ -n "$SERVER_PID" ]] && kill -0 "$SERVER_PID" 2>/dev/null; then
    kill "$SERVER_PID" 2>/dev/null || true
    wait "$SERVER_PID" 2>/dev/null || true
  fi
  rm -f "$LOG_FILE"
}
trap cleanup EXIT INT TERM

spacetime start --in-memory --non-interactive --listen-addr "127.0.0.1:${PORT}" >"$LOG_FILE" 2>&1 &
SERVER_PID=$!

for _ in {1..120}; do
  if curl --silent --fail --connect-timeout 1 --max-time 2 "$SERVER/v1/ping" >/dev/null 2>&1; then
    break
  fi
  if ! kill -0 "$SERVER_PID" 2>/dev/null; then
    cat "$LOG_FILE" >&2
    exit 1
  fi
  sleep 0.25
done

SPACETIME_STAGING_SERVER="$SERVER" \
SPACETIME_STAGING_DATABASE="$DATABASE" \
SPACETIME_ALLOW_LOCAL_STAGING_TEST=true \
  bash tools/spacetime/publish-staging.sh
