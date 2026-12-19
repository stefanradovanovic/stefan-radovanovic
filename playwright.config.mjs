import { defineConfig } from "@playwright/test";

const port = 4189;
const baseURL = "http://127.0.0.1:" + port;
export default defineConfig({
  testDir: "./tests/browser",
  fullyParallel: true,
  workers: 2,
  use: { baseURL, trace: "retain-on-failure", reducedMotion: "reduce" },
  projects: [
    { name: "desktop", use: { viewport: { width: 1280, height: 800 } } },
    { name: "phone", use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } },
  ],
  webServer: {
    command: "npm run preview -- --host 127.0.0.1 --strictPort --port " + port,
    url: baseURL,
    reuseExistingServer: false,
  },
});
