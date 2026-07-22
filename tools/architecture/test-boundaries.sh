#!/usr/bin/env bash
set -euo pipefail

set +e
OUTPUT="$(dependency-cruise \
  --config .dependency-cruiser.cjs \
  tools/architecture/fixtures/packages/domain/src/violation.ts 2>&1)"
STATUS=$?
set -e

if [[ "$STATUS" -eq 0 ]]; then
  printf '%s\n' 'Expected the intentional architecture violation to fail, but it passed.' >&2
  exit 1
fi

if ! grep -q 'domain-must-not-depend-on-web' <<<"$OUTPUT"; then
  printf '%s\n' 'The fixture failed, but not because the expected boundary rule fired.' >&2
  printf '%s\n' "$OUTPUT" >&2
  exit 1
fi

printf '%s\n' 'Intentional domain -> web violation was rejected as expected.'
