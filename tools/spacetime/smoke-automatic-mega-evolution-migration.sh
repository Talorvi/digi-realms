#!/usr/bin/env bash
set -euo pipefail

export PATH="$PWD/node_modules/.bin:$HOME/.local/bin:$PATH"
PORT="${SPACETIME_AUTOMATIC_MEGA_MIGRATION_PORT:-3146}"
WEB_PORT="${SPACETIME_AUTOMATIC_MEGA_MIGRATION_WEB_PORT:-4194}"
SERVER="http://127.0.0.1:${PORT}"
WEB_SERVER="http://127.0.0.1:${WEB_PORT}"
DATABASE="digital-realms-automatic-mega-migration-$(date +%s)-$$"
BASELINE_COMMIT="${SPACETIME_AUTOMATIC_MEGA_BASELINE_COMMIT:-a324c53}"
TEMP_DIR="$(mktemp -d)"
BASELINE_ROOT="$TEMP_DIR/baseline"
BASELINE_FAST_MODULE="$TEMP_DIR/baseline-fast-module"
SERVER_LOG="$TEMP_DIR/spacetimedb.log"
WEB_LOG="$TEMP_DIR/vite.log"
STORAGE_STATE="$TEMP_DIR/migration-owner-storage.json"
SERVER_PID=""
WEB_PID=""

cleanup() {
  local status=$?
  if [[ "$status" -ne 0 ]]; then
    printf '%s\n' '--- Automatic Mega migration SpaceTimeDB log ---' >&2
    tail -n 300 "$SERVER_LOG" >&2 2>/dev/null || true
    printf '%s\n' '--- Automatic Mega migration Vite log ---' >&2
    cat "$WEB_LOG" >&2 2>/dev/null || true
  fi
  if [[ -n "$WEB_PID" ]]; then
    pkill -P "$WEB_PID" 2>/dev/null || true
    kill "$WEB_PID" 2>/dev/null || true
    wait "$WEB_PID" 2>/dev/null || true
  fi
  if [[ -n "$SERVER_PID" ]] && kill -0 "$SERVER_PID" 2>/dev/null; then
    kill "$SERVER_PID" 2>/dev/null || true
    wait "$SERVER_PID" 2>/dev/null || true
  fi
  rm -rf "$TEMP_DIR"
  return "$status"
}
trap cleanup EXIT INT TERM

git cat-file -e "${BASELINE_COMMIT}^{commit}" 2>/dev/null || {
  printf 'Automatic Mega migration baseline commit is unavailable: %s\n' "$BASELINE_COMMIT" >&2
  exit 1
}
for required_port in "$PORT" "$WEB_PORT"; do
  if ss -ltn 2>/dev/null | grep -q ":${required_port}"; then
    printf 'Required automatic Mega migration port is occupied: %s\n' "$required_port" >&2
    exit 1
  fi
done

mkdir -p "$BASELINE_ROOT"
git archive "$BASELINE_COMMIT" \
  apps/web modules/game packages/content packages/domain packages/contracts packages/test-support \
  tools/spacetime/create-fast-test-module.sh tsconfig.base.json tsconfig.browser.json | \
  tar -x -C "$BASELINE_ROOT"
ln -s "$(realpath modules/game/node_modules)" "$BASELINE_ROOT/modules/game/node_modules"
ln -s "$(realpath apps/web/node_modules)" "$BASELINE_ROOT/apps/web/node_modules"
(
  cd "$BASELINE_ROOT"
  bash tools/spacetime/create-fast-test-module.sh "$BASELINE_FAST_MODULE"
)
rm "$BASELINE_FAST_MODULE/node_modules"
mkdir -p "$BASELINE_FAST_MODULE/node_modules/@digital-realms"
ln -s "$BASELINE_ROOT/packages/content" \
  "$BASELINE_FAST_MODULE/node_modules/@digital-realms/content"
ln -s "$BASELINE_ROOT/packages/domain" \
  "$BASELINE_FAST_MODULE/node_modules/@digital-realms/domain"
ln -s "$(realpath modules/game/node_modules/spacetimedb)" \
  "$BASELINE_FAST_MODULE/node_modules/spacetimedb"
ln -s "$(realpath modules/game/node_modules/typescript)" \
  "$BASELINE_FAST_MODULE/node_modules/typescript"

spacetime start --data-dir "$TEMP_DIR/database" --non-interactive \
  --listen-addr "127.0.0.1:${PORT}" >"$SERVER_LOG" 2>&1 &
SERVER_PID=$!
for _ in {1..120}; do
  curl --silent --fail --connect-timeout 1 --max-time 2 "$SERVER/v1/ping" >/dev/null 2>&1 && break
  kill -0 "$SERVER_PID" 2>/dev/null || { cat "$SERVER_LOG" >&2; exit 1; }
  sleep 0.25
done

spacetime publish --no-config --server "$SERVER" --module-path "$BASELINE_FAST_MODULE" \
  --delete-data=never --yes "$DATABASE"

pushd "$BASELINE_ROOT/apps/web" >/dev/null
VITE_DIGITAL_REALMS_ENV=local \
VITE_LOG_LEVEL=info \
VITE_SPACETIME_SERVER_URL="$SERVER" \
VITE_SPACETIME_DATABASE="$DATABASE" \
VITE_CONTENT_RELEASE=automatic-mega-migration-baseline \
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

DIGITAL_REALMS_E2E_STORAGE_STATE="$STORAGE_STATE" PLAYWRIGHT_BASE_URL="$WEB_SERVER" \
  bash tools/playwright/run-e2e.sh \
  --config=playwright.cross-stack.config.ts \
  apps/web/e2e-cross-stack/bastiora-convergent-route.spec.ts \
  --grep 'evolves rampartusk into Bastiora'

pkill -P "$WEB_PID" 2>/dev/null || true
kill "$WEB_PID" 2>/dev/null || true
wait "$WEB_PID" 2>/dev/null || true
WEB_PID=""

PET_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT id, species_key, stage FROM pet WHERE species_key = 'species.bastiora' AND stage = 'Ultimate'")"
PET_ID="$(grep -oE '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}' <<<"$PET_RESULT" | head -n 1)"
[[ -n "$PET_ID" ]]
printf '%s\n' "$PET_RESULT"

BASELINE_MODULE_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT module_version, schema_version FROM module_info')"
BASELINE_CLOCK_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT state, natural_evolution_available, evaluation_due_at FROM partner_evolution_clock WHERE pet_id = '$PET_ID'")"
printf '%s\n%s\n' "$BASELINE_MODULE_RESULT" "$BASELINE_CLOCK_RESULT"
grep -q '"0.42.0-automatic-ultimate-evolution"' <<<"$BASELINE_MODULE_RESULT"
grep -Eq '[|[:space:]]42[[:space:]]*$' <<<"$BASELINE_MODULE_RESULT"
grep -q '"not_applicable"' <<<"$BASELINE_CLOCK_RESULT"

spacetime publish --no-config --server "$SERVER" --module-path modules/game \
  --delete-data=never --yes "$DATABASE"

pushd apps/web >/dev/null
VITE_DIGITAL_REALMS_ENV=local \
VITE_LOG_LEVEL=info \
VITE_SPACETIME_SERVER_URL="$SERVER" \
VITE_SPACETIME_DATABASE="$DATABASE" \
VITE_CONTENT_RELEASE=automatic-mega-migration-current \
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

DIGITAL_REALMS_E2E_STORAGE_STATE="$STORAGE_STATE" PLAYWRIGHT_BASE_URL="$WEB_SERVER" \
  bash tools/playwright/run-e2e.sh --config=playwright.cross-stack.config.ts \
  apps/web/e2e-cross-stack/migration-owner-reconnect.spec.ts

MODULE_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT module_version, schema_version FROM module_info')"
PRESERVED_PET_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT id, species_key, stage FROM pet WHERE id = '$PET_ID'")"
CLOCK_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT state, natural_evolution_available, evaluation_due_at, remaining_milliseconds FROM partner_evolution_clock WHERE pet_id = '$PET_ID'")"
RESULT_COUNT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  "SELECT COUNT(*) AS result_count FROM partner_evolution_window_result WHERE pet_id = '$PET_ID' AND source_stage = 'Ultimate'")"
printf '%s\n%s\n%s\n%s\n' \
  "$MODULE_RESULT" "$PRESERVED_PET_RESULT" "$CLOCK_RESULT" "$RESULT_COUNT"

grep -q '"0.43.0-automatic-mega-evolution"' <<<"$MODULE_RESULT"
grep -Eq '[|[:space:]]43[[:space:]]*$' <<<"$MODULE_RESULT"
grep -q '"species.bastiora"' <<<"$PRESERVED_PET_RESULT"
grep -q '"Ultimate"' <<<"$PRESERVED_PET_RESULT"
grep -q '"growing"' <<<"$CLOCK_RESULT"
grep -q 'true' <<<"$CLOCK_RESULT"
grep -q 'some' <<<"$CLOCK_RESULT"
grep -Eq '^[[:space:]]*0[[:space:]]*$' <<<"$(tail -n 1 <<<"$RESULT_COUNT")"

printf '%s\n' \
  'Schema 42 to 43 preserved the existing Bastiora and activated one grace-protected automatic Mega window without resolving it during migration.'
