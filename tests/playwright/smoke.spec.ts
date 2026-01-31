import { expect, test } from "@playwright/test";

test("web build boots and renders a canvas", async ({ page }) => {
  const consoleErrors: string[] = [];
  page.on("pageerror", (err) => consoleErrors.push(`pageerror: ${err.message}`));
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(`console.error: ${msg.text()}`);
  });

  await page.goto("/");

  // Godot web exports render to a <canvas> (often #canvas). Keep it generic.
  const canvas = page.locator("canvas").first();
  await expect(canvas).toBeVisible();
  await canvas.click({ position: { x: 10, y: 10 } });

  // If this is the Phaser dev app, it sets a deterministic "ready" marker.
  const ready = page.locator('[data-testid="ready"]');
  if (await ready.count()) {
    await expect(ready).toHaveText(/ready|scene-ready/);
  }

  // Give the runtime a moment to start; if it crashes, page errors usually surface.
  await page.waitForTimeout(1500);

  // Basic input sanity: arrow keys and jump should not crash.
  // Prefer holding keys a bit for Phaser movement.
  const hasOakWoods = await page.evaluate(() => Boolean((window as any).__OAKWOODS_SCENE_READY__));
  if (hasOakWoods) {
    await page.waitForFunction(() => (window as any).__OAKWOODS_SCENE_READY__ === true);
    // Ensure the game loop is actually ticking (headless environments can pause).
    await page.waitForTimeout(750);
    const diag1 = await page.evaluate(() => ({
      vis: document.visibilityState,
      hasFocus: document.hasFocus(),
      tick: (window as any).__OAKWOODS_TICK__,
      x: (window as any).__OAKWOODS_PLAYER_X__,
      vx: (window as any).__OAKWOODS_PLAYER_VX__
    }));
    await page.waitForTimeout(750);
    const diag2 = await page.evaluate(() => ({
      vis: document.visibilityState,
      hasFocus: document.hasFocus(),
      tick: (window as any).__OAKWOODS_TICK__,
      x: (window as any).__OAKWOODS_PLAYER_X__,
      vx: (window as any).__OAKWOODS_PLAYER_VX__
    }));
    expect(diag1.tick, `tick not initialized: ${JSON.stringify(diag1)}`).toBeDefined();
    expect(diag2.tick, `tick not initialized: ${JSON.stringify(diag2)}`).toBeDefined();
    expect(
      Number(diag2.tick),
      `game loop not ticking: ${JSON.stringify({ diag1, diag2, consoleErrors })}`
    ).toBeGreaterThan(Number(diag1.tick));

    const x1 = await page.evaluate(() => (window as any).__OAKWOODS_PLAYER_X__ as number);
    await page.keyboard.down("ArrowRight");
    await page.waitForTimeout(500);
    await page.keyboard.up("ArrowRight");
    const x2 = await page.evaluate(() => (window as any).__OAKWOODS_PLAYER_X__ as number);
    const vx = await page.evaluate(() => (window as any).__OAKWOODS_PLAYER_VX__ as number);
    // Either the sprite actually moved, or at least velocity responded to input.
    expect(x2 > x1 || vx > 0).toBeTruthy();

    // Jump shouldn't throw; movement test is the main assertion.
    await page.keyboard.press("Space");
  } else {
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("Space");
    await page.keyboard.press("ArrowLeft");
  }
});

