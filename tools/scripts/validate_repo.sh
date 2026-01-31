#!/usr/bin/env bash
set -euo pipefail

fail() { echo "error: $*" >&2; exit 1; }

[[ -d "engine" ]] || fail "missing engine/"
[[ -d "games" ]] || fail "missing games/"
[[ -d "tools/scripts" ]] || fail "missing tools/scripts/"
[[ -d ".codex/skills" ]] || fail "missing .codex/skills/"
[[ -f "package.json" ]] || echo "warn: package.json missing (Playwright not set up yet)"

for s in new-2d-game vertical-slice export-web-and-smoke-test asset-pipeline; do
  [[ -f ".codex/skills/${s}/SKILL.md" ]] || fail "missing skill: .codex/skills/${s}/SKILL.md"
done

if [[ -d ".cursor/skills" ]]; then
  echo "note: run tools/scripts/sync_skills.sh to keep .cursor/skills mirrored."
fi

echo "OK"
