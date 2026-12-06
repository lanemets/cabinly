import { defineConfig, devices } from "@playwright/test";
// Randomized per run and passed only to the local production test process.
import { randomBytes } from "node:crypto";
const password =
  process.env.CABINLY_E2E_PASSWORD ?? randomBytes(32).toString("hex");
process.env.CABINLY_E2E_PASSWORD = password;
export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  timeout: 60000,
  use: {
    baseURL: "http://127.0.0.1:3100",
    trace: "retain-on-failure",
    httpCredentials: {
      username: "guest",
      password,
      origin: "http://127.0.0.1:3100",
    },
  },
  webServer: {
    command: "npm run start -- --hostname 127.0.0.1 --port 3100",
    url: "http://127.0.0.1:3100/robots.txt",
    env: {
      CABINLY_PREVIEW_PASSWORD: password,
      CABINLY_LOCAL_BYPASS: "1",
      CABINLY_LOCAL_OWNER: "1",
    },
    reuseExistingServer: false,
    timeout: 60000,
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    {
      name: "mobile",
      use: { ...devices["iPhone 13"], defaultBrowserType: "chromium" },
    },
  ],
});
