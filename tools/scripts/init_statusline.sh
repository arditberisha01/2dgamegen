#!/usr/bin/env bash
set -euo pipefail

# Initializes Chong-u's cc-statusline generator (as seen in the tutorial video).
# This is intended to create/update statusline config files in the repo.

echo "Running cc-statusline init..."
echo "If this prompts, re-run in an interactive terminal."

# Use a workspace-local npm cache to avoid ~/.npm permission/corruption issues.
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
mkdir -p "${ROOT}/.npm-cache"
NPM_CONFIG_CACHE="${ROOT}/.npm-cache" npx --yes @chongdashu/cc-statusline@latest init

echo "Done."

