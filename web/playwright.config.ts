import { defineConfig } from "@playwright/test";

// Default E2E uses ILLUSTRATIVE mode. The opt-in synthetic suite uses a
// disposable PostgreSQL API started separately by tests.synthetic_server.
const port = 5180;
const synthetic = process.env.MOBIUS_SYNTHETIC_BROWSER === "1";
export default defineConfig({
  testDir: "e2e",
  testMatch: synthetic ? "live.synthetic.spec.ts" : "assessment.spec.ts",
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
    env: { VITE_DATA_MODE: synthetic ? "live" : "mock" },
  },
});
