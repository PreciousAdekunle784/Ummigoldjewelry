import { defineConfig } from "@playwright/test";
/** Runs against a local Supabase (npm run db:start) and a running shop on port 3000. The tests write to that database. */
export default defineConfig({
  testDir: "tests", timeout: 45_000, fullyParallel: true, workers: 3, reporter: "list", globalSetup: "./tests/setup.ts",
  use: { actionTimeout: 15_000, baseURL: process.env.BASE_URL ?? "http://localhost:3000", viewport: { width: 1366, height: 850 }, trace: "retain-on-failure", launchOptions: process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {} },
});
