import { defineConfig } from "@playwright/test";

const PORT = 4322;

export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  // On GitHub (.github/workflows/checks.yml): a stray test.only fails the run, and a test that
  // fails once on a slower machine gets a second go (and is reported as flaky). A failure keeps a screenshot,
  // but no trace: recording one slows the scroll-timing tests enough to fail them.
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["github"]] : [["list"]],
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    channel: "chrome", // the locally installed Chrome; no Playwright browser download needed
    screenshot: process.env.CI ? "only-on-failure" : "off", // taken after a failure, so it costs no time
  },
  projects: [
    { name: "desktop", use: { viewport: { width: 1440, height: 900 } } },
    { name: "mobile", use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
  ],
  webServer: {
    command: `node scripts/serve-dist.mjs`,
    env: { PORT: String(PORT) },
    url: `http://127.0.0.1:${PORT}/`,
    reuseExistingServer: true,
  },
});
