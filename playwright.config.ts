import { defineConfig, devices } from "@playwright/test";

// E2E runs against the static export served like GitHub Pages.
// Build first with: NEXT_PUBLIC_BASE_PATH=/usthb-library pnpm build
const port = 4173;
const basePath = "/usthb-library";

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: `http://localhost:${port}${basePath}/`,
    trace: "on-first-retry",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "phone", use: { ...devices["Pixel 7"] } },
    // Release QA on Safari's engine: PW_ALL_BROWSERS=1 pnpm e2e (needs `playwright install webkit`).
    ...(process.env.PW_ALL_BROWSERS
      ? [
          { name: "iphone", use: { ...devices["iPhone 15"] } },
          { name: "safari", use: { ...devices["Desktop Safari"] } },
        ]
      : []),
  ],
  webServer: {
    command: "node scripts/preview.ts",
    url: `http://localhost:${port}${basePath}/`,
    env: { PORT: String(port), NEXT_PUBLIC_BASE_PATH: basePath },
    reuseExistingServer: !process.env.CI,
  },
});
