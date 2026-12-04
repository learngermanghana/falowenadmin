import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: ".",
  timeout: 60_000,
  testMatch: /.*\.spec\.js/,
  use: {
    baseURL: "http://127.0.0.1:4186",
    launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE },
    video: "retain-on-failure",
    trace: "retain-on-failure",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  webServer: {
    reuseExistingServer: !process.env.CI,
    command: "npx vite --host 127.0.0.1 --port 4186 --strictPort",
    cwd: new URL("../", import.meta.url).pathname,
    url: "http://127.0.0.1:4186/browser-tests/audit.html",
  },
});
