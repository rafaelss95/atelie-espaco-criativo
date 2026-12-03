const DESKTOP_HEIGHT_IN_PIXELS = 800;
const DESKTOP_WIDTH_IN_PIXELS = 1280;
const NARROW_PHONE_WIDTH_IN_PIXELS = 360;
const PHONE_HEIGHT_IN_PIXELS = 844;
const PHONE_WIDTH_IN_PIXELS = 390;
const SCREENSHOT_DIFF_RATIO = 0.01;
const SERVER_TIMEOUT_IN_MILLISECONDS = 15_000;
const TALL_PHONE_HEIGHT_IN_PIXELS = 932;
const TEST_TIMEOUT_IN_MILLISECONDS = 90_000;
const WIDE_PHONE_WIDTH_IN_PIXELS = 430;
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
  timeout: TEST_TIMEOUT_IN_MILLISECONDS,
  reporter: "list",
  expect: {
    toHaveScreenshot: {
      animations: "disabled",
      caret: "hide",
      maxDiffPixelRatio: SCREENSHOT_DIFF_RATIO,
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
    timeout: SERVER_TIMEOUT_IN_MILLISECONDS,
  },
  projects: [
    {
      name: "desktop-light",
      use: {
        ...chromium,
        viewport: { width: DESKTOP_WIDTH_IN_PIXELS, height: DESKTOP_HEIGHT_IN_PIXELS },
        colorScheme: "light",
        isMobile: false,
        hasTouch: false,
      },
    },
    {
      name: "desktop-dark",
      use: {
        ...chromium,
        viewport: { width: DESKTOP_WIDTH_IN_PIXELS, height: DESKTOP_HEIGHT_IN_PIXELS },
        colorScheme: "dark",
        isMobile: false,
        hasTouch: false,
      },
    },
    {
      name: "mobile-light",
      use: {
        ...chromium,
        viewport: { width: PHONE_WIDTH_IN_PIXELS, height: PHONE_HEIGHT_IN_PIXELS },
        colorScheme: "light",
        isMobile: true,
        hasTouch: true,
      },
    },
    {
      name: "mobile-dark",
      use: {
        ...chromium,
        viewport: { width: PHONE_WIDTH_IN_PIXELS, height: PHONE_HEIGHT_IN_PIXELS },
        colorScheme: "dark",
        isMobile: true,
        hasTouch: true,
      },
    },
    ...phoneProjects(),
    {
      name: "desktop-webkit",
      grep: /@cart-motion/,
      use: {
        browserName: "webkit",
        colorScheme: "light",
        deviceScaleFactor: 1,
        hasTouch: false,
        isMobile: false,
        locale: "pt-BR",
        timezoneId: "America/Maceio",
        video: "off",
        viewport: { width: DESKTOP_WIDTH_IN_PIXELS, height: DESKTOP_HEIGHT_IN_PIXELS },
      },
    },
  ],
});

function phoneProjects() {
  const sizes = [
    [NARROW_PHONE_WIDTH_IN_PIXELS, DESKTOP_HEIGHT_IN_PIXELS],
    [PHONE_WIDTH_IN_PIXELS, PHONE_HEIGHT_IN_PIXELS],
    [WIDE_PHONE_WIDTH_IN_PIXELS, TALL_PHONE_HEIGHT_IN_PIXELS],
  ];
  const browsers = ["chromium", "webkit"];
  const projects = [];
  for (const browserName of browsers) {
    for (const [width, height] of sizes) {
      projects.push({
        grep: /@mobile-layout|@cart-motion/,
        name: `phone-${browserName}-${width}`,
        use: {
          browserName,
          colorScheme: "light",
          deviceScaleFactor: 1,
          hasTouch: true,
          isMobile: true,
          locale: "pt-BR",
          timezoneId: "America/Maceio",
          video: "off",
          viewport: { width, height },
        },
      });
    }
  }
  return projects;
}
