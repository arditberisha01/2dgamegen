#!/usr/bin/env bash
set -euo pipefail

SRC=".codex/skills"
DST=".cursor/skills"

if [[ ! -d "${SRC}" ]]; then
  echo "error: missing ${SRC}" >&2
  exit 1
fi

mkdir -p "${DST}"

# Clean destination skill folders without using `find` (keeps sandbox-friendly).
for p in "${DST}"/*; do
  if [[ -d "${p}" ]]; then
    rm -rf "${p}"
  fi
done

# Prefer copying without extended attributes on macOS (-X), which is more sandbox-friendly.
if cp -R -X "${SRC}/." "${DST}/" 2>/dev/null; then
  :
else
  cp -R "${SRC}/." "${DST}/"
fi

echo "Synced ${SRC} -> ${DST}"
