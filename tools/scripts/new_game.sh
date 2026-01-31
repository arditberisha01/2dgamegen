#!/usr/bin/env bash
set -euo pipefail

if [[ $# -lt 1 ]]; then
  echo "usage: tools/scripts/new_game.sh <game-slug>" >&2
  exit 1
fi

GAME_SLUG="$1"
TEMPLATE_DIR="games/template_godot_2d"
TARGET_DIR="games/${GAME_SLUG}"

if [[ ! -d "${TEMPLATE_DIR}" ]]; then
  echo "error: missing template dir: ${TEMPLATE_DIR}" >&2
  exit 1
fi

if [[ -e "${TARGET_DIR}" ]]; then
  echo "error: target already exists: ${TARGET_DIR}" >&2
  exit 1
fi

cp -R "${TEMPLATE_DIR}" "${TARGET_DIR}"

# Replace placeholders in text files (Godot files are plain text).
python3 - "${GAME_SLUG}" <<'PY'
import os
import re
import sys

game_slug = sys.argv[1]
game_title = " ".join([w.capitalize() for w in re.split(r"[-_]+", game_slug) if w])
root = os.path.join("games", game_slug)

def is_text(path: str) -> bool:
    # Godot project files are UTF-8 text; keep it simple.
    return any(path.endswith(ext) for ext in [".godot", ".tscn", ".tres", ".gd", ".md", ".txt", ".cfg", ".json", ".ts", ".js", ".html"])

for dirpath, _, filenames in os.walk(root):
    for fn in filenames:
        p = os.path.join(dirpath, fn)
        if not is_text(p):
            continue
        try:
            with open(p, "r", encoding="utf-8") as f:
                s = f.read()
        except UnicodeDecodeError:
            continue

        s2 = (
            s.replace("__GAME_SLUG__", game_slug)
             .replace("__GAME_TITLE__", game_title)
        )
        if s2 != s:
            with open(p, "w", encoding="utf-8") as f:
                f.write(s2)

print(f"Created {root} (title: {game_title})")
PY

echo "Done."
