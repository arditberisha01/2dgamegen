---
name: playwright-mcp-author-smoke
description: Use the Playwright MCP to interactively author and stabilize a smoke test flow for your exported web build, then codify it into tests/playwright.
disable-model-invocation: true
---

# Playwright MCP: Author Smoke Test

This skill is meant to be invoked explicitly (slash command) when you want the agent to *drive the browser* and capture a stable smoke path.

It complements the regular Playwright test harness (`tests/playwright/`) by using MCP for interactive exploration.

## When to use

- You have a new menu flow / UX change and want to refresh the smoke test quickly.
- You want to confirm the exported web build boots and basic controls work.

## Workflow

1. Export your game to `exports/web/<game>/`
2. Serve it:
   - `tools/scripts/serve_web_export.sh exports/web/<game>`
3. Use Playwright MCP to:
   - Navigate to `http://localhost:4173`
   - Take an accessibility snapshot
   - Click “Start” (or equivalent)
   - Press movement/jump keys
   - Capture any selectors or stable assertions
4. Write/update:
   - `tests/playwright/smoke.spec.ts`

## Notes

- Keep assertions minimal and robust (canvas present, no fatal errors, can start gameplay).
- Prefer accessible roles/text where possible; avoid brittle CSS selectors.

