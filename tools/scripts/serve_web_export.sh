#!/usr/bin/env bash
set -euo pipefail

if [[ $# -lt 1 ]]; then
  echo "usage: tools/scripts/serve_web_export.sh <export-dir> [port]" >&2
  exit 1
fi

EXPORT_DIR="$1"
PORT="${2:-4173}"

if [[ ! -d "${EXPORT_DIR}" ]]; then
  echo "error: export dir not found: ${EXPORT_DIR}" >&2
  exit 1
fi

echo "Serving ${EXPORT_DIR} on http://localhost:${PORT}"
echo "Press Ctrl+C to stop."

python3 -m http.server "${PORT}" --directory "${EXPORT_DIR}"
