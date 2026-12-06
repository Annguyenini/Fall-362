import { defineConfig, devices } from "@playwright/test";
import { loadEnv } from "vite";

const env = loadEnv("development", process.cwd(), "");
const backendTarget = process.env.TARGET_BACKEND ?? env.TARGET_BACKEND;

if (!backendTarget) {
  throw new Error("TARGET_BACKEND is required. Set it in front-end/.env before running E2E tests.");
}

const baseURL = "http://127.0.0.1:5173";

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  reporter: "list",
  use: {
    baseURL,
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    command: "npm run dev -- --host 127.0.0.1 --port 5173 --strictPort",
    url: `${baseURL}/home`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    env: { TARGET_BACKEND: backendTarget },
  },
});
