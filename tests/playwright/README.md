# Playwright smoke tests

These tests target a **web export** of your game and provide quick confidence:

- boots
- renders a canvas
- accepts basic input without crashing

## Install

```bash
npm install
npm run pw:install
```

## Run

Serve your exported build (example):

```bash
tools/scripts/serve_web_export.sh exports/web/<game>
```

Then run tests:

```bash
BASE_URL=http://localhost:4173 npm run test:web
```

