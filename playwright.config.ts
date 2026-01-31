import { defineConfig } from "@playwright/test";

const baseURL = process.env.BASE_URL || "http://localhost:4173";

export default defineConfig({
  testDir: "tests/playwright",
  timeout: 60_000,
  expect: { timeout: 15_000 },
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.PW_HTML ? [["list"], ["html", { open: "never" }]] : [["list"]],
  use: {
    baseURL,
    trace: "retain-on-failure",
    screenshot: "only-on-failure"
  }
});

