#!/usr/bin/env bash
set -euo pipefail

export PATH="$HOME/.local/bin:$PATH"

MODULE_SDK_VERSION="$(node -p "require('./modules/game/package.json').dependencies.spacetimedb")"
WEB_SDK_VERSION="$(node -p "require('./apps/web/package.json').dependencies.spacetimedb")"

if [[ "$MODULE_SDK_VERSION" != "$WEB_SDK_VERSION" ]]; then
  printf '%s\n' \
    "SpaceTimeDB SDK versions are inconsistent: module=$MODULE_SDK_VERSION, web=$WEB_SDK_VERSION." >&2
  exit 1
fi

if ! command -v spacetime >/dev/null 2>&1; then
  printf '%s\n' 'SpaceTimeDB CLI is not installed or is not available on PATH.' >&2
  exit 1
fi

CLI_VERSION="$(
  spacetime --version |
    sed -n 's/^spacetimedb tool version \([^;]*\);.*$/\1/p' |
    head -n 1
)"

if [[ -z "$CLI_VERSION" ]]; then
  printf '%s\n' 'Could not determine the installed SpaceTimeDB CLI version.' >&2
  exit 1
fi

if [[ "$CLI_VERSION" != "$MODULE_SDK_VERSION" ]]; then
  printf '%s\n' \
    "SpaceTimeDB CLI version mismatch: expected $MODULE_SDK_VERSION to match the pinned SDK, received $CLI_VERSION." \
    "Install and activate it with: spacetime version install $MODULE_SDK_VERSION --use --yes" >&2
  exit 1
fi

