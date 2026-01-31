#!/usr/bin/env bash
set -euo pipefail

if [[ $# -lt 1 ]]; then
  echo "usage: tools/scripts/run_web_smoke.sh <export-dir> [port] [--keep]" >&2
  exit 1
fi

EXPORT_DIR="$1"
PORT="${2:-4173}"
KEEP="${3:-}"

if [[ ! -d "${EXPORT_DIR}" ]]; then
  echo "error: export dir not found: ${EXPORT_DIR}" >&2
  exit 1
fi

cleanup() {
  if [[ -n "${SERVER_PID:-}" ]]; then
    kill "${SERVER_PID}" >/dev/null 2>&1 || true
  fi
}
trap cleanup EXIT

LOG_FILE="$(mktemp -t godot-web-server.XXXXXX.log)"
python3 -m http.server "${PORT}" --directory "${EXPORT_DIR}" >"${LOG_FILE}" 2>&1 &
SERVER_PID="$!"

# Wait for server
for _ in {1..50}; do
  if ! kill -0 "${SERVER_PID}" >/dev/null 2>&1; then
    echo "error: web server failed to start. Log:" >&2
    cat "${LOG_FILE}" >&2 || true
    exit 1
  fi
  if python3 - <<PY >/dev/null 2>&1
import socket
s=socket.socket()
s.settimeout(0.1)
s.connect(("127.0.0.1", ${PORT}))
s.close()
PY
  then
    break
  fi
  sleep 0.1
done

echo "Server: http://localhost:${PORT}"
BASE_URL="http://localhost:${PORT}" npm run test:web

if [[ "${KEEP}" == "--keep" ]]; then
  echo "Keeping server running for manual viewing. Open: http://localhost:${PORT}"
  echo "Press Ctrl+C to stop."
  while true; do sleep 3600; done
fi

