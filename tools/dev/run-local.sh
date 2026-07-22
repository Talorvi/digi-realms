#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
export PATH="$HOME/.local/bin:$PATH"

HOST="${SPACETIME_DEV_HOST:-127.0.0.1}"
DB_PORT="${SPACETIME_DEV_PORT:-3100}"
WEB_PORT="${WEB_DEV_PORT:-5173}"
SERVER_URL="http://${HOST}:${DB_PORT}"
DATABASE="${SPACETIME_DEV_DATABASE:-digital-realms-development}"
DATA_DIR="${SPACETIME_DEV_DATA_DIR:-$ROOT_DIR/.spacetime/development}"
LOG_DIR="${DIGITAL_REALMS_LOG_DIR:-$ROOT_DIR/.spacetime/logs}"
SERVER_ONLY=false
DB_PID=""
WEB_PID=""

if [[ "${1:-}" == "--server-only" ]]; then
  SERVER_ONLY=true
elif [[ $# -gt 0 ]]; then
  printf 'Unknown argument: %s\n' "$1" >&2
  exit 2
fi

mkdir -p "$DATA_DIR" "$LOG_DIR"
DB_LOG="$LOG_DIR/spacetimedb.log"
WEB_LOG="$LOG_DIR/web.log"

cleanup() {
  local status=$?
  trap - EXIT INT TERM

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

  exit "$status"
}
trap cleanup EXIT INT TERM

if curl --silent --fail --connect-timeout 1 --max-time 2 "$SERVER_URL/v1/ping" >/dev/null 2>&1; then
  printf 'SpaceTimeDB is already listening at %s; refusing to manage an unrelated process.\n' "$SERVER_URL" >&2
  exit 1
fi

spacetime start \
  --listen-addr "${HOST}:${DB_PORT}" \
  --data-dir "$DATA_DIR" \
  --non-interactive >"$DB_LOG" 2>&1 &
DB_PID=$!

for _ in {1..120}; do
  if curl --silent --fail --connect-timeout 1 --max-time 2 "$SERVER_URL/v1/ping" >/dev/null 2>&1; then
    break
  fi
  if ! kill -0 "$DB_PID" 2>/dev/null; then
    cat "$DB_LOG" >&2
    exit 1
  fi
  sleep 0.25
done

if ! curl --silent --fail --connect-timeout 1 --max-time 2 "$SERVER_URL/v1/ping" >/dev/null 2>&1; then
  cat "$DB_LOG" >&2
  printf 'SpaceTimeDB did not become ready at %s.\n' "$SERVER_URL" >&2
  exit 1
fi

cd "$ROOT_DIR"
spacetime publish \
  --no-config \
  --server "$SERVER_URL" \
  --module-path modules/game \
  --delete-data=on-conflict \
  --yes \
  "$DATABASE"

corepack pnpm bindings:generate

printf 'SpaceTimeDB: %s\nDatabase:    %s\n' "$SERVER_URL" "$DATABASE"

if [[ "$SERVER_ONLY" == true ]]; then
  printf 'Server-only development mode is ready. Press Ctrl+C to stop.\n'
  wait "$DB_PID"
  exit $?
fi

pushd apps/web >/dev/null
node_modules/.bin/vite \
  --host "$HOST" \
  --port "$WEB_PORT" >"$WEB_LOG" 2>&1 &
WEB_PID=$!
popd >/dev/null

WEB_URL="http://${HOST}:${WEB_PORT}"
for _ in {1..120}; do
  if curl --silent --fail --connect-timeout 1 --max-time 2 "$WEB_URL/habitat" >/dev/null 2>&1; then
    break
  fi
  if ! kill -0 "$WEB_PID" 2>/dev/null; then
    cat "$WEB_LOG" >&2
    exit 1
  fi
  sleep 0.25
done

if ! curl --silent --fail --connect-timeout 1 --max-time 2 "$WEB_URL/habitat" >/dev/null 2>&1; then
  cat "$WEB_LOG" >&2
  printf 'Vite did not become ready at %s.\n' "$WEB_URL" >&2
  exit 1
fi

printf 'Web:         %s/habitat\nDevelopment environment is ready. Press Ctrl+C to stop.\n' "$WEB_URL"

set +e
wait -n "$DB_PID" "$WEB_PID"
STATUS=$?
set -e

if kill -0 "$DB_PID" 2>/dev/null && kill -0 "$WEB_PID" 2>/dev/null; then
  exit "$STATUS"
fi

printf '%s\n' 'A development process exited unexpectedly.' >&2
if ! kill -0 "$DB_PID" 2>/dev/null; then
  tail -80 "$DB_LOG" >&2 || true
fi
if ! kill -0 "$WEB_PID" 2>/dev/null; then
  tail -80 "$WEB_LOG" >&2 || true
fi
exit 1
