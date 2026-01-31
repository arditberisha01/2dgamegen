# 2D Game Dev Super‑Agents Boilerplate

This repo is a reusable starter kit for making 2D games with a **repeatable “automation-first” process**:

- A shared **engine/core** you reuse across games
- Per‑game projects in `games/`
- **Cursor Agent Skills** packaged in `.codex/skills/` (and `.cursor/skills/`) so you can trigger consistent workflows
- A **Playwright smoke-test harness** for exported web builds

## Why Skills?

Cursor “Agent Skills” are a portable, version-controlled way to package domain workflows and executable scripts so your agent can reliably perform recurring tasks ([Cursor Skills docs](https://cursor.com/docs/context/skills)).

## Repo Layout

```
engine/                 # shared reusable gameplay code (no game-specific content)
games/
  template_godot_2d/    # copy this to start a new game
tools/                  # scripts that skills invoke (build, export, validation)
tests/
  playwright/           # web build smoke tests
docs/
  workflows/            # “idea → prototype → ship” playbooks
.codex/skills/          # primary skills location (Codex compatibility)
.cursor/skills/         # optional mirror for Cursor discovery compatibility
```

## Quick Start (Godot template)

1. Install **Godot 4.x** locally.
2. Open `games/template_godot_2d/project.godot` in Godot.
3. Run the main scene.

## Quick Start (Playwright smoke tests for web export)

After exporting to web (HTML5/Web):

```bash
npm install
npm run test:web
```

### Headless export (recommended)

If you have Godot installed, you can export from the command line (requires `export_presets.cfg` in the project):

```bash
tools/scripts/godot_export_web.sh games/<game> <game-slug> /path/to/Godot
tools/scripts/run_web_smoke.sh exports/web/<game-slug>
```

## Skills

Skills live in `.codex/skills/` (and mirrored into `.cursor/skills/`) following the structure described in the Cursor docs ([Agent Skills](https://cursor.com/docs/context/skills)).

In Cursor chat, type `/` and run skills like:

- `/new-2d-game`
- `/vertical-slice`
- `/export-web-and-smoke-test`

## Inspiration

This repo’s “automation-first” mindset is inspired by the workflow vibe from this video:
`https://www.youtube.com/watch?v=QPZCMd5REP8&list=WL&index=3`

