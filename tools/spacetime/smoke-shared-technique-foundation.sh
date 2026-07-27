#!/usr/bin/env bash
set -euo pipefail

export PATH="$HOME/.local/bin:$PATH"
SERVER="${SPACETIME_SHARED_TECHNIQUE_SERVER:-maincloud}"
SERVER_URL="${SPACETIME_SHARED_TECHNIQUE_SERVER_URL:-https://maincloud.spacetimedb.com}"
WEB_PORT="${SPACETIME_SHARED_TECHNIQUE_WEB_PORT:-4187}"
WEB_SERVER="http://127.0.0.1:${WEB_PORT}"
DATABASE="digital-realms-shared-techniques-$(date +%s)-$$"
TEMP_DIR="$(mktemp -d)"
FAST_MODULE="$TEMP_DIR/game-module"
WEB_LOG="$TEMP_DIR/vite.log"
WEB_PID=""
DATABASE_CREATED="false"

cleanup() {
  if [[ -n "$WEB_PID" ]] && kill -0 "$WEB_PID" 2>/dev/null; then
    kill "$WEB_PID" 2>/dev/null || true
    wait "$WEB_PID" 2>/dev/null || true
  fi
  if [[ "$DATABASE_CREATED" == "true" ]]; then
    spacetime delete --no-config --server "$SERVER" --yes "$DATABASE" >/dev/null 2>&1 || true
  fi
  rm -rf "$TEMP_DIR"
}
trap cleanup EXIT INT TERM

if ! spacetime login show >/dev/null 2>&1; then
  printf '%s\n' 'Shared-technique smoke requires an authenticated SpaceTimeDB CLI identity.' >&2
  exit 1
fi
if ss -ltn 2>/dev/null | grep -q ":${WEB_PORT}"; then
  printf 'Required shared-technique web port is already occupied: %s\n' "$WEB_PORT" >&2
  exit 1
fi

bash tools/spacetime/create-fast-test-module.sh "$FAST_MODULE"
spacetime publish \
  --no-config \
  --server "$SERVER" \
  --module-path "$FAST_MODULE" \
  --delete-data=never \
  --yes \
  "$DATABASE"
DATABASE_CREATED="true"

pushd apps/web >/dev/null
VITE_DIGITAL_REALMS_ENV=staging \
VITE_LOG_LEVEL=info \
VITE_SPACETIME_SERVER_URL="$SERVER_URL" \
VITE_SPACETIME_DATABASE="$DATABASE" \
VITE_CONTENT_RELEASE=shared-technique-fast \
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
  if curl --silent --fail --connect-timeout 1 --max-time 2 "$WEB_SERVER/battle" >/dev/null 2>&1; then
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
  --grep='selects and preserves the positive Mirebit route without missed care'

UNLOCK_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT technique_key, source, source_ref FROM player_technique_unlock')"
SHARED_KNOWLEDGE_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT technique_key, source, source_ref FROM partner_technique_knowledge')"
LOADOUT_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT revision, slot_one, slot_two, slot_three, slot_four FROM partner_combat_loadout')"
REPLAY_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT event_json FROM practice_battle_event')"
MODULE_RESULT="$(spacetime sql --no-config --server "$SERVER" "$DATABASE" \
  'SELECT module_version, schema_version FROM module_info')"

printf '%s\n%s\n%s\n%s\n%s\n' \
  "$UNLOCK_RESULT" \
  "$SHARED_KNOWLEDGE_RESULT" \
  "$LOADOUT_RESULT" \
  "$REPLAY_RESULT" \
  "$MODULE_RESULT"

if [[ "$(grep -c '"technique.shared.current.undertow_grip"' <<<"$UNLOCK_RESULT")" -ne 1 ]] || \
  [[ "$(grep -c '"technique.shared.resonance.dissonant_snap"' <<<"$UNLOCK_RESULT")" -ne 1 ]]; then
  printf '%s\n' 'Expected exactly two deduplicated account-level shared-technique unlocks.' >&2
  exit 1
fi
if ! grep -E '"technique.shared.current.undertow_grip".*"species_mastery_backfill"' \
  <<<"$UNLOCK_RESULT" >/dev/null || \
  ! grep -E '"technique.shared.resonance.dissonant_snap".*"species_mastery_backfill"' \
    <<<"$UNLOCK_RESULT" >/dev/null; then
  printf '%s\n' 'Shared-technique unlocks do not preserve the expected grant source.' >&2
  exit 1
fi
if [[ "$(grep -c '"technique.shared.current.undertow_grip"' <<<"$SHARED_KNOWLEDGE_RESULT")" -ne 1 ]] || \
  [[ "$(grep -c '"technique.shared.resonance.dissonant_snap"' <<<"$SHARED_KNOWLEDGE_RESULT")" -ne 1 ]]; then
  printf '%s\n' 'Expected one partner-knowledge row for each shared pilot technique.' >&2
  exit 1
fi
grep -Eq '^[[:space:]]*6[[:space:]]*\|' <<<"$(tail -n 1 <<<"$LOADOUT_RESULT")"
grep -q '"technique.patchmire.scrap_bloom"' <<<"$LOADOUT_RESULT"
if grep -q '"technique.shared.' <<<"$LOADOUT_RESULT"; then
  printf '%s\n' 'Shared techniques were auto-equipped after evolution.' >&2
  exit 1
fi
grep -q '"technique.shared.current.undertow_grip"' <<<"$REPLAY_RESULT"
grep -q '"0.36.1-team-target-preferences"' <<<"$MODULE_RESULT"
grep -Eq '[|[:space:]]36[[:space:]]*$' <<<"$MODULE_RESULT"

printf '%s\n' \
  'Shared-technique smoke passed: account ownership, partner knowledge, manual equipment, replay use, dormancy, and no auto-equip after evolution.'
