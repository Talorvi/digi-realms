#!/usr/bin/env bash
set -euo pipefail

export PATH="$HOME/.local/bin:$PATH"
PORT="${SPACETIME_SMOKE_PORT:-3100}"
SERVER="http://127.0.0.1:${PORT}"
DB="digital-realms-smoke-$(date +%s)-$$"
REQUEST_ID="foundation-smoke-${DB}"
LOG_FILE="${TMPDIR:-/tmp}/${DB}.log"

cleanup() {
  if [[ -n "${SERVER_PID:-}" ]] && kill -0 "$SERVER_PID" 2>/dev/null; then
    kill "$SERVER_PID" 2>/dev/null || true
    wait "$SERVER_PID" 2>/dev/null || true
  fi
  rm -f "$LOG_FILE"
}
trap cleanup EXIT INT TERM

spacetime start --in-memory --non-interactive --listen-addr "127.0.0.1:${PORT}" >"$LOG_FILE" 2>&1 &
SERVER_PID=$!

for _ in {1..60}; do
  if curl --silent --fail "${SERVER}/v1/ping" >/dev/null 2>&1; then
    break
  fi
  if ! kill -0 "$SERVER_PID" 2>/dev/null; then
    cat "$LOG_FILE" >&2
    exit 1
  fi
  sleep 0.25
done

spacetime publish --no-config --server "$SERVER" --module-path modules/game --anonymous --yes "$DB"
spacetime call --no-config --server "$SERVER" --anonymous --yes "$DB" development_ping "$REQUEST_ID"
RESULT="$(spacetime sql --no-config --server "$SERVER" --anonymous "$DB" 'SELECT ping_count, last_ping_request_id FROM module_info')"
printf '%s\n' "$RESULT"

grep -Eq '^[[:space:]]*1[[:space:]]*\|' <<<"$RESULT"
grep -q "$REQUEST_ID" <<<"$RESULT"
