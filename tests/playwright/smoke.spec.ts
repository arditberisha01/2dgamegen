import { expect, test } from "@playwright/test";

test("web build boots and renders a canvas", async ({ page }) => {
  await page.goto("/");

  // Godot web exports render to a <canvas> (often #canvas). Keep it generic.
  const canvas = page.locator("canvas").first();
  await expect(canvas).toBeVisible();

  // Give the runtime a moment to start; if it crashes, page errors usually surface.
  await page.waitForTimeout(1500);

  // Basic input sanity: arrow keys and jump should not crash.
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Space");
  await page.keyboard.press("ArrowLeft");
});

