#!/usr/bin/env bash
set -euo pipefail

if [[ $# -lt 1 ]]; then
  echo "usage: tools/scripts/generate_assets_json.sh <pack-name> [public-dir]" >&2
  echo "example: tools/scripts/generate_assets_json.sh oak_woods public" >&2
  exit 1
fi

PACK="$1"
PUBLIC_DIR="${2:-public}"

python3 tools/scripts/generate_assets_json.py --public-dir "${PUBLIC_DIR}" --pack "${PACK}"
