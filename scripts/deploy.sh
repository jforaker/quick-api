#!/usr/bin/env bash

set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/.."

if [[ $# -gt 1 || ($# -eq 1 && $1 != --dry-run) ]]; then
  printf 'Run yarn deploy or yarn deploy --dry-run.\n' >&2
  exit 2
fi

opennextjs-cloudflare build
if [[ $# -eq 0 ]]; then
  wrangler d1 migrations apply DB --remote
fi
exec opennextjs-cloudflare deploy "$@"
