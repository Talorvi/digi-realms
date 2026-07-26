#!/usr/bin/env bash
set -euo pipefail

export PATH="$PWD/node_modules/.bin:$HOME/.local/bin:$PATH"

TEMP_SCRIPT="$(mktemp)"
cleanup() { rm -f "$TEMP_SCRIPT"; }
trap cleanup EXIT INT TERM

sed \
  -e 's/G13/G14/g' \
  -e 's/g13/g14/g' \
  -e 's/4178/4179/g' \
  -e 's/VEILWING/KILNIN/g' \
  -e 's/Veilwing/Kilnkin/g' \
  -e 's/veilwing/kilnkin/g' \
  -e 's/KILNIN/KILNKIN/g' \
  -e 's/quiet_eclipse/furnace_step/g' \
  -e 's/crescent_intercept/core_flash/g' \
  -e 's/training.threat_identification_count/training.rhythm_vent_count/g' \
  -e 's/personality.protective_restraint/personality.energetic_expression/g' \
  -e 's/restraint evidence/energy evidence/g' \
  -e 's/0.23.0-shared-restraint-champion/0.24.0-shared-energy-champion/g' \
  tools/spacetime/smoke-shared-fast-g13.sh >"$TEMP_SCRIPT"

python3 - "$TEMP_SCRIPT" <<'PY'
from pathlib import Path
import sys

path = Path(sys.argv[1])
source = path.read_text(encoding="utf-8")
source = source.replace(
    "grep -Eq '[|[:space:]]23[[:space:]]*$'",
    "grep -Eq '[|[:space:]]24[[:space:]]*$'",
)
path.write_text(source, encoding="utf-8")
PY

bash "$TEMP_SCRIPT"
