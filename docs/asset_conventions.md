# Asset conventions

Goal: keep assets predictable across *all* your games, so you can automate imports and avoid “where did this file go?” chaos.

## Foldering

- `assets/raw/`: source files (Aseprite, PSD, WAV, etc.)
- `assets/game/`: runtime-ready files (PNG, OGG, etc.)

If you want per-game separation:

- `games/<game>/assets/raw/`
- `games/<game>/assets/game/`

## Naming

- `snake_case`
- no spaces
- no uppercase
- avoid “final_final”

## Validation

Run:

```bash
tools/scripts/validate_assets.sh .
```

