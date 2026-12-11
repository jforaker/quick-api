#!/usr/bin/env bash

set -euo pipefail

readonly cyan='\033[36m'
readonly bold='\033[1m'
readonly reset='\033[0m'
readonly rule='──────────────────────────────────────────────────────────────'

cd "$(dirname "${BASH_SOURCE[0]}")/.."

heading() {
  printf '\n%b%b%s%b\n' "$bold" "$cyan" "$1" "$reset"
}

command_line() {
  printf '  %b%-26s%b %s\n' "$cyan" "$1" "$reset" "$2"
}

heading 'Quick API · project helper'
printf '%s\n' "$rule"

heading 'Set up'
command_line 'nvm use' 'Use Node 24.'
command_line 'corepack enable' 'Enable the pinned version of Yarn.'
command_line 'yarn install' 'Install dependencies.'

heading 'Develop locally'
command_line 'yarn dev' 'Start Next.js at http://localhost:3000 with local D1.'
command_line 'yarn typecheck' 'Generate binding and route types, then check TypeScript.'
command_line 'yarn build' 'Build the Next.js app.'
command_line 'yarn preview' 'Build and run the Worker at http://localhost:8787 with local D1.'

heading 'Deploy to Cloudflare'
command_line 'yarn wrangler whoami' 'Check your Cloudflare login.'
command_line 'yarn deploy --dry-run' 'Build and validate the deployment bundle locally.'
command_line 'yarn deploy' 'Build, apply remote D1 migrations, and deploy the Worker.'

printf '\n%s\n' "$rule"
if [[ -d node_modules ]]; then
  printf 'Dependencies installed. See README.md for API examples.\n\n'
else
  printf 'Run yarn install to get started.\n\n'
fi
