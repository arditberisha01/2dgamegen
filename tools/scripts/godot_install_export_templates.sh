#!/usr/bin/env bash
set -euo pipefail

if [[ $# -lt 1 ]]; then
  echo "usage: tools/scripts/godot_install_export_templates.sh <godot-version-dir> [release-tag]" >&2
  echo "example: tools/scripts/godot_install_export_templates.sh 4.6.stable 4.6-stable" >&2
  exit 1
fi

VERSION_DIR="$1"       # e.g. 4.6.stable
RELEASE_TAG="${2:-}"   # e.g. 4.6-stable (optional)

if [[ -z "${RELEASE_TAG}" ]]; then
  # Convert 4.6.stable -> 4.6-stable
  RELEASE_TAG="${VERSION_DIR/.stable/-stable}"
fi

TARGET="${HOME}/Library/Application Support/Godot/export_templates/${VERSION_DIR}"
TMP_DIR="$(mktemp -d)"
trap 'rm -rf "${TMP_DIR}"' EXIT

URL_1="https://github.com/godotengine/godot/releases/download/${RELEASE_TAG}/Godot_v${RELEASE_TAG}_export_templates.tpz"
URL_2="https://github.com/godotengine/godot/releases/download/${RELEASE_TAG}/Godot_v${RELEASE_TAG}_export_templates.tpz"
URL_3="https://github.com/godotengine/godot/releases/download/${RELEASE_TAG}/Godot_v${RELEASE_TAG}_export_templates.tpz"

TPZ="${TMP_DIR}/templates.tpz"

download() {
  local url="$1"
  echo "Downloading export templates: ${url}"
  curl -fL "${url}" -o "${TPZ}"
}

if ! download "${URL_1}"; then
  if ! download "${URL_2}"; then
    download "${URL_3}"
  fi
fi

mkdir -p "${TARGET}"

echo "Extracting templates to temp..."
unzip -q "${TPZ}" -d "${TMP_DIR}/unzipped"

# Godot templates TPZ typically contains a 'templates/' folder.
if [[ -d "${TMP_DIR}/unzipped/templates" ]]; then
  echo "Installing into: ${TARGET}"
  cp -R "${TMP_DIR}/unzipped/templates/." "${TARGET}/"
else
  # Fallback: copy whatever is inside
  echo "Installing (fallback) into: ${TARGET}"
  cp -R "${TMP_DIR}/unzipped/." "${TARGET}/"
fi

echo "Installed export templates into: ${TARGET}"
