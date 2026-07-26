#!/usr/bin/env bash
set -euo pipefail

TEMP_SCRIPT="$(mktemp)"
cleanup() { rm -f "$TEMP_SCRIPT"; }
trap cleanup EXIT INT TERM

sed \
  -e 's/SPACETIME_VEILWING_MIGRATION_PORT/SPACETIME_GRAVEMAW_MIGRATION_PORT/g' \
  -e 's/3118/3120/g' \
  -e 's/digital-realms-veilwing-migration/digital-realms-gravemaw-migration/g' \
  -e 's/SPACETIME_VEILWING_BASELINE_COMMIT/SPACETIME_GRAVEMAW_BASELINE_COMMIT/g' \
  -e 's/ee02cd5/941eb05/g' \
  -e 's/g13_/g15_/g' \
  -e 's/Veilwing Migration/Gravemaw Migration/g' \
  -e 's/veilwing/gravemaw/g' \
  -e 's/Veilwing/Gravemaw/g' \
  -e 's/0.23.0-shared-restraint-champion/0.25.0-cinderlyn-momentum-champion/g' \
  -e 's/Schema 22 to 23/Schema 24 to 25/g' \
  tools/spacetime/smoke-veilwing-champion-migration.sh >"$TEMP_SCRIPT"

python3 - "$TEMP_SCRIPT" <<'PY'
from pathlib import Path
import sys

path = Path(sys.argv[1])
source = path.read_text(encoding="utf-8")
source = source.replace(
    "grep -Eq '[|[:space:]]23[[:space:]]*$'",
    "grep -Eq '[|[:space:]]25[[:space:]]*$'",
)
path.write_text(source, encoding="utf-8")
PY

bash "$TEMP_SCRIPT"

