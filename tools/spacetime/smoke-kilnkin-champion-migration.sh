#!/usr/bin/env bash
set -euo pipefail

TEMP_SCRIPT="$(mktemp)"
cleanup() { rm -f "$TEMP_SCRIPT"; }
trap cleanup EXIT INT TERM

sed \
  -e 's/SPACETIME_VEILWING_MIGRATION_PORT/SPACETIME_KILNKIN_MIGRATION_PORT/g' \
  -e 's/3118/3119/g' \
  -e 's/digital-realms-veilwing-migration/digital-realms-kilnkin-migration/g' \
  -e 's/SPACETIME_VEILWING_BASELINE_COMMIT/SPACETIME_KILNKIN_BASELINE_COMMIT/g' \
  -e 's/ee02cd5/8809190/g' \
  -e 's/g13_/g14_/g' \
  -e 's/Veilwing Migration/Kilnkin Migration/g' \
  -e 's/veilwing/kilnkin/g' \
  -e 's/Veilwing/Kilnkin/g' \
  -e 's/0.23.0-shared-restraint-champion/0.24.0-shared-energy-champion/g' \
  -e 's/Schema 22 to 23/Schema 23 to 24/g' \
  -e 's/schema 23 changed/schema 24 changed/g' \
  tools/spacetime/smoke-veilwing-champion-migration.sh >"$TEMP_SCRIPT"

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
