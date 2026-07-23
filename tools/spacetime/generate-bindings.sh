#!/usr/bin/env bash
set -euo pipefail

export PATH="$HOME/.local/bin:$PATH"
OUT_DIR="${1:-apps/web/src/generated}"

bash tools/spacetime/require-cli-version.sh

rm -rf "$OUT_DIR"
mkdir -p "$OUT_DIR"
spacetime generate \
  --no-config \
  --lang typescript \
  --module-path modules/game \
  --out-dir "$OUT_DIR" \
  --yes
