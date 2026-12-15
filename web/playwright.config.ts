import os from "node:os";
import { defineConfig, devices } from "@playwright/test";

// Playwright ships no browsers for macOS 12 (Darwin 21) or older. There we use
// the installed Google Chrome instead. PLAYWRIGHT_CHANNEL overrides this.
const isOldMac =
  os.platform() === "darwin" && Number.parseInt(os.release(), 10) <= 21;
const channel =
  process.env.PLAYWRIGHT_CHANNEL || (isOldMac ? "chrome" : undefined);

// PLAYWRIGHT_BASE_URL points the suite at servers that are already running
// (for example a build on another port). Then no webServer is started.
const baseURL = process.env.PLAYWRIGHT_BASE_URL;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: "list",
  use: {
    baseURL: baseURL ?? "http://localhost:3000",
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        channel,
      },
    },
  ],
  // Start both servers; web reaches api through the /api rewrite.
  webServer: baseURL
    ? undefined
    : [
        {
          // An empty key beats .env: e2e always runs api in Demo Mode (FR-16).
          command: "OPENROUTER_API_KEY= uv run fastapi run --port 8000",
          cwd: "../api",
          url: "http://localhost:8000/api/health",
          reuseExistingServer: !process.env.CI,
          timeout: 120_000,
        },
        {
          command: "npm run dev",
          url: "http://localhost:3000",
          reuseExistingServer: !process.env.CI,
          timeout: 120_000,
        },
      ],
});
