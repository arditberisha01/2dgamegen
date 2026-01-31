---
name: asset-pipeline
description: Establish an asset import/naming pipeline (sprites, tilesets, audio) and enforce conventions for fast iteration and less chaos.
---

# Asset Pipeline

Use this when you’re adding art/audio and want to keep assets organized across many future games.

## Conventions

- `assets/raw/` is source (aseprite, wav, etc.)
- `assets/game/` is runtime-ready (png, ogg, etc.)
- Filenames: `snake_case`, no spaces, no “final_final2”

## Repo deliverables

- `docs/asset_conventions.md`
- `tools/scripts/validate_assets.sh`

