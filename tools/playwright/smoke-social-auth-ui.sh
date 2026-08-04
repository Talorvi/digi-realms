#!/usr/bin/env bash
set -euo pipefail

export PLAYWRIGHT_EXPECT_OIDC=true
export PLAYWRIGHT_VITE_PORT="${PLAYWRIGHT_AUTH_VITE_PORT:-$((4180 + ($$ % 300)))}"
export VITE_DIGITAL_REALMS_ENV=staging
export VITE_LOG_LEVEL=debug
export VITE_SPACETIME_SERVER_URL="${VITE_SPACETIME_SERVER_URL:-https://maincloud.spacetimedb.com}"
export VITE_SPACETIME_DATABASE="${VITE_SPACETIME_DATABASE:-digital-realms-staging-talorvi}"
export VITE_CONTENT_RELEASE="${VITE_CONTENT_RELEASE:-development}"
export VITE_RULESET_VERSION="${VITE_RULESET_VERSION:-pulseglass-foundation-1}"
export VITE_OIDC_ISSUER="${VITE_OIDC_ISSUER:-https://auth.spacetimedb.com/oidc}"
export VITE_OIDC_CLIENT_ID="${VITE_OIDC_CLIENT_ID:-digital-realms-auth-ui-smoke}"

bash tools/playwright/run-e2e.sh apps/web/e2e/authentication-entry.spec.ts
