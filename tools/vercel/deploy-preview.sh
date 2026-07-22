#!/usr/bin/env bash
set -euo pipefail

if ! command -v vercel >/dev/null 2>&1; then
  printf '%s\n' 'Vercel CLI is not installed outside the project workspace.' >&2
  printf '%s\n' 'Install or provide a trusted Vercel CLI, link the project, then rerun this command.' >&2
  exit 1
fi

exec vercel --yes "$@"
