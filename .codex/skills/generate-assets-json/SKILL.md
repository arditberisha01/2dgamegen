---
name: generate-assets-json
description: Scan public/assets/<pack>/ and generate a Phaser-friendly assets.json index, including spritesheet frame sizes and tileset tile sizes.
---

# Generate Assets JSON

Use this when you add/change art in `public/assets/<pack>/` and want a reliable index to load assets in Phaser.

## What it generates

Creates/updates:

- `public/assets/<pack>/assets.json`

Including:

- `images[]` (backgrounds/decorations/standalone images)
- `spritesheets[]` (frameWidth/frameHeight inferred)
- `tilesets[]` (tileWidth/tileHeight inferred; default 24)

## Script

Run:

- `tools/scripts/generate_assets_json.sh <pack>`

Example:

- `tools/scripts/generate_assets_json.sh oak_woods`

