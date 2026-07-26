#!/usr/bin/env bash
set -euo pipefail

TEMP_SCRIPT="$(mktemp)"
cleanup() { rm -f "$TEMP_SCRIPT"; }
trap cleanup EXIT INT TERM

sed \
  -e 's/SPACETIME_VEILWING_MIGRATION_PORT/SPACETIME_SKYRIBBON_MIGRATION_PORT/g' \
  -e 's/3118/3121/g' \
  -e 's/digital-realms-veilwing-migration/digital-realms-skyribbon-migration/g' \
  -e 's/SPACETIME_VEILWING_BASELINE_COMMIT/SPACETIME_SKYRIBBON_BASELINE_COMMIT/g' \
  -e 's/ee02cd5/261f86f/g' \
  -e 's/g13_/g16_/g' \
  -e 's/Veilwing Migration/Skyribbon Migration/g' \
  -e 's/veilwing/skyribbon/g' \
  -e 's/Veilwing/Skyribbon/g' \
  -e 's/0.23.0-shared-restraint-champion/0.26.0-mirebit-current-champion/g' \
  -e 's/Schema 22 to 23/Schema 25 to 26/g' \
  tools/spacetime/smoke-veilwing-champion-migration.sh >"$TEMP_SCRIPT"

python3 - "$TEMP_SCRIPT" <<'PY'
from pathlib import Path
import sys

path = Path(sys.argv[1])
source = path.read_text(encoding="utf-8")
source = source.replace(
    "grep -Eq '[|[:space:]]23[[:space:]]*$'",
    "grep -Eq '[|[:space:]]26[[:space:]]*$'",
)
path.write_text(source, encoding="utf-8")
PY

bash "$TEMP_SCRIPT"
