---
name: export-web-and-smoke-test
description: Export the current game to a web build, serve it locally, and run Playwright smoke tests against it.
compatibility:
  network: false
---

# Export Web and Smoke Test

Use this when you want a repeatable confidence check before sharing a build.

## Assumptions

- You exported the game to `exports/web/<game>/` (or you have an export preset set up).
- Playwright tests exist under `tests/playwright/`.

## Scripted workflow

1. Export web build (Godot):
   - Recommended (headless): `tools/scripts/godot_export_web.sh games/<game> <game-slug>`
   - Or export manually in Godot to `exports/web/<game>/`
2. Serve exported build:
   - `tools/scripts/serve_web_export.sh exports/web/<game>`
3. Run smoke tests:
   - `BASE_URL=http://localhost:4173 npm run test:web`

## Notes

- This is aimed at **fast smoke coverage**: boot, menu nav, start game, basic input, no crashes.

