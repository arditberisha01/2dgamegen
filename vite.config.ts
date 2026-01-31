import { defineConfig } from "vite";

export default defineConfig({
  server: {
    port: 4173,
    strictPort: true,
    watch: {
      // Playwright writes reports during test runs; don’t trigger HMR reloads from them.
      ignored: ["**/playwright-report/**", "**/test-results/**"]
    }
  },
  preview: {
    port: 4173,
    strictPort: true
  }
});

