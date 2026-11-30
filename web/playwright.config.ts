import { defineConfig } from "@playwright/test";

// E2E runs the app in ILLUSTRATIVE mode (no API needed). CHROMIUM_PATH lets developers use a
// system Chromium instead of `npx playwright install chromium`.
const port = 5180;
export default defineConfig({
  testDir: "e2e",
  timeout: 30_000,
  fullyParallel: false,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: `http://localhost:${port}`,
    viewport: { width: 1440, height: 900 },
    launchOptions: process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {},
  },
  webServer: {
    command: `npx vite --port ${port} --strictPort`,
    port,
    reuseExistingServer: !process.env.CI,
    env: { VITE_DATA_MODE: "mock" },
  },
});
