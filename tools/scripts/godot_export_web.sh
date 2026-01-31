#!/usr/bin/env bash
set -euo pipefail

if [[ $# -lt 2 ]]; then
  echo "usage: tools/scripts/godot_export_web.sh <project-dir> <game-slug> [godot-bin]" >&2
  echo "example: tools/scripts/godot_export_web.sh games/my_game my-game /Applications/Godot.app/Contents/MacOS/Godot" >&2
  exit 1
fi

PROJECT_DIR="$1"
GAME_SLUG="$2"
GODOT_BIN="${3:-${GODOT_BIN:-godot}}"

if [[ ! -d "${PROJECT_DIR}" ]]; then
  echo "error: project dir not found: ${PROJECT_DIR}" >&2
  exit 1
fi

# We export into exports/web/<game-slug>/index.html
OUT_DIR="exports/web/${GAME_SLUG}"
mkdir -p "${OUT_DIR}"

echo "Using Godot: ${GODOT_BIN}"
echo "Exporting Web preset from ${PROJECT_DIR} -> ${OUT_DIR}/index.html"

"${GODOT_BIN}" --headless --path "${PROJECT_DIR}" --export-release "Web" "$(pwd)/${OUT_DIR}/index.html"

echo "Done: ${OUT_DIR}/index.html"

