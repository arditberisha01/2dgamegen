---
name: new-2d-game
description: Scaffold a new 2D game project from the template, apply naming conventions, and create a first vertical-slice TODO plan.
---

# New 2D Game

Use this when starting a new idea and you want a consistent, repeatable project setup.

## What this skill does

- Creates a new game folder under `games/`
- Copies the Godot 2D template from `games/template_godot_2d/`
- Renames identifiers (game name, window title)
- Produces a short vertical-slice plan and puts it in `docs/workflows/<game>/vertical-slice.md`

## Inputs to ask the user

- Game name (slug): e.g. `forest-runner`
- Target: `desktop` or `web`
- Core loop (1 sentence): e.g. “dash + double jump through traps”

## Conventions

- Folder name is kebab-case: `games/<game-slug>/`
- Godot project name/title uses Title Case.
- Keep reusable systems in `engine/`.

## Script

Run:

- `tools/scripts/new_game.sh <game-slug>`

