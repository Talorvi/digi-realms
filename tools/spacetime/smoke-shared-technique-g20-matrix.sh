#!/usr/bin/env bash
set -euo pipefail

export PATH="$PWD/node_modules/.bin:$HOME/.local/bin:$PATH"
SERVER="${SPACETIME_TECHNIQUE_G20_SERVER:-${SPACETIME_TECHNIQUE_G19_SERVER:-maincloud}}"
SERVER_URL="${SPACETIME_TECHNIQUE_G20_SERVER_URL:-${SPACETIME_TECHNIQUE_G19_SERVER_URL:-https://maincloud.spacetimedb.com}}"
WEB_PORT="${SPACETIME_TECHNIQUE_G20_WEB_PORT:-${SPACETIME_TECHNIQUE_G19_WEB_PORT:-4195}}"
WEB_SERVER="http://127.0.0.1:${WEB_PORT}"
PROFILE="${SPACETIME_TECHNIQUE_G20_PROFILE:-${SPACETIME_TECHNIQUE_G19_PROFILE:-both}}"
ONLY_PATTERN="${SPACETIME_TECHNIQUE_G20_ONLY:-${SPACETIME_TECHNIQUE_G19_ONLY:-}}"
SKIP_GATE_ASSERTIONS="${SPACETIME_TECHNIQUE_G20_SKIP_GATE_ASSERTIONS:-${SPACETIME_TECHNIQUE_G19_SKIP_GATE_ASSERTIONS:-false}}"
DATABASE="digital-realms-technique-g20-$(date +%s)-$$"
TEMP_DIR="$(mktemp -d)"
FAST_MODULE="$TEMP_DIR/game-module"
WEB_LOG="$TEMP_DIR/vite.log"
WEB_PID=""
DATABASE_CREATED="false"
EXPECTED_MODULE_VERSION="$(sed -n "s/^const MODULE_VERSION = '\([^']*\)';$/\1/p" modules/game/src/index.ts)"
EXPECTED_SCHEMA_VERSION="$(sed -n 's/^const SCHEMA_VERSION = \([0-9][0-9]*\);$/\1/p' modules/game/src/index.ts)"

cleanup() {
  if [[ -n "$WEB_PID" ]]; then
    pkill -P "$WEB_PID" 2>/dev/null || true
    kill "$WEB_PID" 2>/dev/null || true
    wait "$WEB_PID" 2>/dev/null || true
  fi
  if [[ "$DATABASE_CREATED" == "true" ]]; then
    spacetime delete --no-config --server "$SERVER" --yes "$DATABASE" >/dev/null 2>&1 || true
  fi
  rm -rf "$TEMP_DIR"
}
trap cleanup EXIT INT TERM

sql() {
  local query="$1"
  local attempt
  for attempt in 1 2 3; do
    if timeout 90s spacetime sql --no-config --server "$SERVER" "$DATABASE" "$query"; then
      return 0
    fi
    if [[ "$attempt" -lt 3 ]]; then
      sleep 2
    fi
  done
  printf 'SpaceTimeDB SQL query failed after three attempts: %s\n' "$query" >&2
  return 1
}

if [[ "$PROFILE" != "desktop" && "$PROFILE" != "mobile" && "$PROFILE" != "both" ]]; then
  printf 'Unsupported technique G20 profile: %s\n' "$PROFILE" >&2
  exit 1
fi
if [[ -z "$EXPECTED_MODULE_VERSION" || -z "$EXPECTED_SCHEMA_VERSION" ]]; then
  printf '%s\n' 'Unable to resolve the current module contract for technique G20 verification.' >&2
  exit 1
fi
if ! spacetime login show >/dev/null 2>&1; then
  printf '%s\n' 'Technique G20 smoke requires an authenticated SpaceTimeDB CLI identity.' >&2
  exit 1
fi
if ss -ltn 2>/dev/null | grep -q ":${WEB_PORT}"; then
  printf 'Required technique G20 web port is already occupied: %s\n' "$WEB_PORT" >&2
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
VITE_CONTENT_RELEASE=g20-shared-technique-matrix \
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

if ! curl --silent --fail --connect-timeout 1 --max-time 2 "$WEB_SERVER/habitat" >/dev/null 2>&1; then
  cat "$WEB_LOG" >&2
  printf '%s\n' 'Technique G20 web client did not become ready.' >&2
  exit 1
fi

CASES=(
  'cinderlyn-rampartusk|apps/web/e2e-cross-stack/gravemaw-specialist-route.spec.ts|keeps Rampartusk above an otherwise ready Gravemaw'
  'mirebit-patchmire|apps/web/e2e-cross-stack/rookie-route-selection.spec.ts|selects and preserves the positive Mirebit route without missed care'
  'gravemaw|apps/web/e2e-cross-stack/gravemaw-specialist-route.spec.ts|selects Gravemaw over a ready Patchmire recovery fallback'
  'veilwing|apps/web/e2e-cross-stack/veilwing-shared-route.spec.ts|selects shared Veilwing from cinderlyn over the ready recovery fallback'
  'kilnkin|apps/web/e2e-cross-stack/kilnkin-shared-route.spec.ts|selects shared Kilnkin from cinderlyn over the ready recovery fallback'
  'skyribbon|apps/web/e2e-cross-stack/skyribbon-specialist-route.spec.ts|selects Skyribbon over a ready Patchmire recovery fallback'
  'tidecoil|apps/web/e2e-cross-stack/tidecoil-route-selection.spec.ts|selects Tidecoil over the ready Mirebit recovery fallback'
  'bastiora|apps/web/e2e-cross-stack/bastiora-convergent-route.spec.ts|evolves rampartusk into Bastiora with a distinct inherited route package'
  'kernox|apps/web/e2e-cross-stack/kernox-convergent-route.spec.ts|evolves gravemaw into Kernox with a distinct compression release'
)

run_case() {
  local config="$1"
  local case_key="$2"
  local file="$3"
  local test_pattern="$4"
  printf 'Running technique G20 case %s with %s.\n' "$case_key" "$config"
  PLAYWRIGHT_BASE_URL="$WEB_SERVER" bash tools/playwright/run-e2e.sh \
    "$file" \
    --config="$config" \
    --retries=1 \
    --grep="$test_pattern"
}

run_profile() {
  local config="$1"
  local definition
  local case_key
  local file
  local test_pattern
  for definition in "${CASES[@]}"; do
    IFS='|' read -r case_key file test_pattern <<<"$definition"
    if [[ -n "$ONLY_PATTERN" && ! "$case_key" =~ $ONLY_PATTERN ]]; then
      continue
    fi
    run_case "$config" "$case_key" "$file" "$test_pattern"
  done
}

if [[ "$PROFILE" == "desktop" || "$PROFILE" == "both" ]]; then
  run_profile playwright.cross-stack.config.ts
fi
if [[ "$PROFILE" == "mobile" || "$PROFILE" == "both" ]]; then
  run_profile playwright.cross-stack.mobile.config.ts
fi

if [[ "$SKIP_GATE_ASSERTIONS" == "true" ]]; then
  printf 'Focused technique G20 verification passed for profile %s and filter %s.\n' \
    "$PROFILE" "${ONLY_PATTERN:-all}"
  exit 0
fi

SPECIES_RESULT="$(sql 'SELECT species_key FROM pet_form_history')"
UNLOCK_RESULT="$(sql 'SELECT technique_key FROM player_technique_unlock')"
KNOWLEDGE_RESULT="$(sql \
  "SELECT technique_key FROM partner_technique_knowledge WHERE source = 'species_mastery_backfill'")"
FINAL_LOADOUT_RESULT="$(
  sql "SELECT pet.species_key, partner_combat_loadout.slot_one, partner_combat_loadout.slot_two, partner_combat_loadout.slot_three, partner_combat_loadout.slot_four FROM partner_combat_loadout JOIN pet ON partner_combat_loadout.pet_id = pet.id WHERE pet.stage = 'Champion'"
  sql "SELECT pet.species_key, partner_combat_loadout.slot_one, partner_combat_loadout.slot_two, partner_combat_loadout.slot_three, partner_combat_loadout.slot_four FROM partner_combat_loadout JOIN pet ON partner_combat_loadout.pet_id = pet.id WHERE pet.stage = 'Ultimate'"
)"
MODULE_RESULT="$(sql 'SELECT module_version, schema_version FROM module_info')"

printf '%s\n%s\n%s\n%s\n%s\n' \
  "$SPECIES_RESULT" "$UNLOCK_RESULT" "$KNOWLEDGE_RESULT" "$FINAL_LOADOUT_RESULT" "$MODULE_RESULT"

expected_visit_count=1
if [[ "$PROFILE" == "both" ]]; then
  expected_visit_count=2
fi
for species_key in \
  species.cinderlyn \
  species.mirebit \
  species.rampartusk \
  species.gravemaw \
  species.veilwing \
  species.kilnkin \
  species.patchmire \
  species.skyribbon \
  species.tidecoil \
  species.bastiora \
  species.kernox; do
  visit_count="$(grep -c "\"$species_key\"" <<<"$SPECIES_RESULT")"
  if [[ "$visit_count" -lt "$expected_visit_count" ]]; then
    printf 'Technique G20 species coverage is incomplete: %s (%s).\n' \
      "$species_key" "$visit_count" >&2
    exit 1
  fi
done

for technique_key in \
  technique.shared.ember.furnace_pounce \
  technique.shared.current.undertow_grip \
  technique.shared.gale.wind_slice \
  technique.shared.stone.shard_cast \
  technique.shared.stone.stonehide \
  technique.shared.resonance.dissonant_snap; do
  grep -Fq "\"$technique_key\"" <<<"$UNLOCK_RESULT" || {
    printf 'Technique G20 account unlock is missing: %s\n' "$technique_key" >&2
    exit 1
  }
  grep -Fq "\"$technique_key\"" <<<"$KNOWLEDGE_RESULT" || {
    printf 'Technique G20 partner materialization is missing: %s\n' "$technique_key" >&2
    exit 1
  }
done

if grep -Fq 'technique.shared.' <<<"$FINAL_LOADOUT_RESULT"; then
  printf '%s\n' 'Technique G20 detected a shared move in an automatically rebuilt final-form loadout.' >&2
  exit 1
fi
grep -Fq "\"$EXPECTED_MODULE_VERSION\"" <<<"$MODULE_RESULT"
grep -Eq "[|[:space:]]$EXPECTED_SCHEMA_VERSION[[:space:]]*$" <<<"$MODULE_RESULT"

printf 'Technique G20 matrix passed all eleven scoped combat species for profile %s, all six pilot grants, partner materialization, and final-form no-auto-equip.\n' \
  "$PROFILE"
