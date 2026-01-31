# Workflows

These are lightweight playbooks designed to be executed (mostly) by agent skills.

## Core loop (idea → playable)

- Pick a concept + constraints (platform, input, art style)
- Define a **vertical slice**: 1 character, 1 enemy, 1 level, 1 fail state, 1 win state
- Implement gameplay core in `engine/` and game-specific glue in `games/<your-game>/`
- Export web build + run Playwright smoke tests

## Shipping loop (playable → shippable)

- Add analytics-free logging (for yourself), crash safety, save/load
- Add content pipeline (assets naming + import rules)
- Add automated checks: lint, export, smoke tests, performance budget checks

