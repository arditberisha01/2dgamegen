#!/usr/bin/env bash
set -euo pipefail

PORT="${1:-4173}"

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
cd "${ROOT}"

if python3 - <<PY >/dev/null 2>&1
import socket
s=socket.socket()
s.settimeout(0.1)
try:
  s.connect(("127.0.0.1", ${PORT}))
  raise SystemExit(0)
except Exception:
  raise SystemExit(1)
finally:
  s.close()
PY
then
  echo "error: port ${PORT} is already in use." >&2
  echo "If you're currently serving a Godot export, stop it (Ctrl+C) or use a different port." >&2
  exit 1
fi

echo "Starting Phaser Oak Woods demo on http://localhost:${PORT}"
echo "If this fails due to port strictness, stop other servers using ${PORT}."

npm run dev

