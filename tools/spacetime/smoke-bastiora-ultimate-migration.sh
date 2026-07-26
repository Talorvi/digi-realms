#!/usr/bin/env bash
set -euo pipefail

TEMP_SCRIPT="$(mktemp)"
cleanup() { rm -f "$TEMP_SCRIPT"; }
trap cleanup EXIT INT TERM

sed \
  -e 's/SPACETIME_VEILWING_MIGRATION_PORT/SPACETIME_BASTIORA_MIGRATION_PORT/g' \
  -e 's/3118/3122/g' \
  -e 's/digital-realms-veilwing-migration/digital-realms-bastiora-migration/g' \
  -e 's/SPACETIME_VEILWING_BASELINE_COMMIT/SPACETIME_BASTIORA_BASELINE_COMMIT/g' \
  -e 's/ee02cd5/11336b0/g' \
  -e 's/g13_/g17_/g' \
  -e 's/Veilwing Migration/Bastiora Migration/g' \
  -e 's/veilwing/bastiora/g' \
  -e 's/Veilwing/Bastiora/g' \
  -e 's/0.23.0-shared-restraint-champion/0.27.0-first-convergent-ultimate/g' \
  -e 's/Schema 22 to 23/Schema 26 to 27/g' \
  tools/spacetime/smoke-veilwing-champion-migration.sh >"$TEMP_SCRIPT"

python3 - "$TEMP_SCRIPT" <<'PY'
from pathlib import Path
import sys

path = Path(sys.argv[1])
source = path.read_text(encoding="utf-8")
source = source.replace(
    "grep -Eq '[|[:space:]]23[[:space:]]*$'",
    "grep -Eq '[|[:space:]]27[[:space:]]*$'",
)
source = source.replace(
    "Schema 23 changed historical Cinderlyn or Mirebit gameplay state.",
    "Schema 27 changed historical Cinderlyn or Mirebit gameplay state.",
)
path.write_text(source, encoding="utf-8")
PY

bash "$TEMP_SCRIPT"
