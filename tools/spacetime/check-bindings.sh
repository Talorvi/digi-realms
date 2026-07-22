#!/usr/bin/env bash
set -euo pipefail

TEMP_DIR="$(mktemp -d)"
cleanup() {
  rm -rf "$TEMP_DIR"
}
trap cleanup EXIT INT TERM

bash tools/spacetime/generate-bindings.sh "$TEMP_DIR/generated" >/dev/null

if ! diff -ru --exclude=COMPATIBILITY.md apps/web/src/generated "$TEMP_DIR/generated"; then
  printf '%s\n' 'Generated SpaceTimeDB bindings are stale. Run: corepack pnpm bindings:generate' >&2
  exit 1
fi
