---
name: init-statusline
description: Initialize Chong-u’s cc-statusline config via npx for smoother “dev + test” iteration (as shown in the tutorial).
disable-model-invocation: true
compatibility:
  network: true
---

# Init Statusline

This is an explicit skill (slash command) that runs the statusline generator:

- `npx @chongdashu/cc-statusline@latest init`

## When to use

- Right after cloning the boilerplate
- Any time you want to refresh/regenerate statusline config

## Script

Run:

- `tools/scripts/init_statusline.sh`

