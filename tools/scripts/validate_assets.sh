#!/usr/bin/env bash
set -euo pipefail

# Simple convention checks. Keep it intentionally small and fast.

ROOT="${1:-.}"

bad=0

while IFS= read -r -d '' f; do
  base="$(basename "$f")"
  if [[ "$base" =~ [[:space:]] ]]; then
    echo "bad filename (spaces): $f" >&2
    bad=1
  fi
  if [[ "$base" =~ [A-Z] ]]; then
    echo "bad filename (uppercase): $f" >&2
    bad=1
  fi
done < <(python3 - <<'PY'
import os, sys
root = sys.argv[1]
for dirpath, _, filenames in os.walk(root):
    for fn in filenames:
        p = os.path.join(dirpath, fn)
        if any(seg.startswith(".") for seg in p.split(os.sep)):
            continue
        if "/assets/" in p.replace("\\", "/"):
            sys.stdout.buffer.write((p + "\0").encode("utf-8"))
PY
"${ROOT}")

if [[ "${bad}" -ne 0 ]]; then
  exit 1
fi

echo "OK"

