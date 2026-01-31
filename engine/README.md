# Engine (shared)

Put reusable systems here (input, state machine helpers, camera helpers, entity stats, save data schema, etc.).

Rule of thumb:
- **No game-specific content** in `engine/`.
- If a system needs customization, expose configuration points and keep game glue in `games/<game>/`.

