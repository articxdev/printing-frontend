import { defineConfig } from "@playwright/test";

// Runs against a DEPLOYED preview URL. Set E2E_BASE_URL and E2E_KIOSK_ID.
export default defineConfig({
  testDir: "./e2e",
  timeout: 90_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  reporter: [["list"]],
  use: {
    baseURL: process.env.E2E_BASE_URL,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
});
