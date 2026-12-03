const { defineConfig } = require("@playwright/test");

const chromium = {
  browserName: "chromium",
  deviceScaleFactor: 1,
  locale: "pt-BR",
  timezoneId: "America/Maceio",
};

module.exports = defineConfig({
  testDir: "./tests",
  outputDir: "./tests/artifacts/videos",
  snapshotPathTemplate: "{testDir}/artifacts/screenshots/{projectName}/{arg}{ext}",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 90000,
  reporter: "list",
  expect: {
    toHaveScreenshot: {
      animations: "disabled",
      caret: "hide",
      maxDiffPixelRatio: 0.01,
    },
  },
  use: {
    baseURL: "http://127.0.0.1:4173",
    video: "on",
    ...chromium,
  },
  webServer: {
    command: "python3 tests/serve.py",
    url: "http://127.0.0.1:4173",
    reuseExistingServer: false,
    timeout: 15000,
  },
  projects: [
    {
      name: "desktop-claro",
      use: {
        ...chromium,
        viewport: { width: 1280, height: 800 },
        colorScheme: "light",
        isMobile: false,
        hasTouch: false,
      },
    },
    {
      name: "desktop-escuro",
      use: {
        ...chromium,
        viewport: { width: 1280, height: 800 },
        colorScheme: "dark",
        isMobile: false,
        hasTouch: false,
      },
    },
    {
      name: "mobile-claro",
      use: {
        ...chromium,
        viewport: { width: 390, height: 844 },
        colorScheme: "light",
        isMobile: true,
        hasTouch: true,
      },
    },
    {
      name: "mobile-escuro",
      use: {
        ...chromium,
        viewport: { width: 390, height: 844 },
        colorScheme: "dark",
        isMobile: true,
        hasTouch: true,
      },
    },
  ],
});
