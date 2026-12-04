const path = require("node:path");

process.chdir(path.join(__dirname, ".."));
require("tsx/cjs/api").register();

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
  expect: {
    toHaveScreenshot: {
      animations: "disabled",
      caret: "hide",
      maxDiffPixelRatio: SCREENSHOT_DIFF_RATIO,
    },
  },
  fullyParallel: false,
  outputDir: "./tests/artifacts/videos",
  projects: [
    {
      grepInvert: /@responsive/,
      name: "desktop-light",
      use: {
        ...chromium,
        colorScheme: "light",
        hasTouch: false,
        isMobile: false,
        viewport: { height: DESKTOP_HEIGHT_IN_PIXELS, width: DESKTOP_WIDTH_IN_PIXELS },
      },
    },
    {
      grepInvert: /@responsive/,
      name: "desktop-dark",
      use: {
        ...chromium,
        colorScheme: "dark",
        hasTouch: false,
        isMobile: false,
        viewport: { height: DESKTOP_HEIGHT_IN_PIXELS, width: DESKTOP_WIDTH_IN_PIXELS },
      },
    },
    {
      grepInvert: /@responsive/,
      name: "mobile-light",
      use: {
        ...chromium,
        colorScheme: "light",
        hasTouch: true,
        isMobile: true,
        viewport: { height: PHONE_HEIGHT_IN_PIXELS, width: PHONE_WIDTH_IN_PIXELS },
      },
    },
    {
      grepInvert: /@responsive/,
      name: "mobile-dark",
      use: {
        ...chromium,
        colorScheme: "dark",
        hasTouch: true,
        isMobile: true,
        viewport: { height: PHONE_HEIGHT_IN_PIXELS, width: PHONE_WIDTH_IN_PIXELS },
      },
    },
    ...phoneProjects(),
    ...responsiveProjects(),
    {
      grep: /@catalog-images/,
      name: "mobile-webkit-catalog",
      use: {
        browserName: "webkit",
        colorScheme: "dark",
        deviceScaleFactor: 1,
        hasTouch: true,
        isMobile: true,
        locale: "pt-BR",
        timezoneId: "America/Maceio",
        video: "off",
        viewport: { height: PHONE_HEIGHT_IN_PIXELS, width: PHONE_WIDTH_IN_PIXELS },
      },
    },
    {
      grep: /@built-quiet/,
      name: "built-quiet-desktop-webkit",
      use: {
        browserName: "webkit",
        colorScheme: "light",
        deviceScaleFactor: 1,
        hasTouch: false,
        isMobile: false,
        locale: "pt-BR",
        timezoneId: "America/Maceio",
        video: "off",
        viewport: { height: DESKTOP_HEIGHT_IN_PIXELS, width: DESKTOP_WIDTH_IN_PIXELS },
      },
    },
    {
      grep: /@built-quiet/,
      name: "built-quiet-mobile-webkit",
      use: {
        browserName: "webkit",
        colorScheme: "light",
        deviceScaleFactor: 1,
        hasTouch: true,
        isMobile: true,
        locale: "pt-BR",
        timezoneId: "America/Maceio",
        video: "off",
        viewport: { height: PHONE_HEIGHT_IN_PIXELS, width: PHONE_WIDTH_IN_PIXELS },
      },
    },
    {
      grep: /@cart-motion|@cart-webkit/,
      name: "desktop-webkit",
      use: {
        browserName: "webkit",
        colorScheme: "light",
        deviceScaleFactor: 1,
        hasTouch: false,
        isMobile: false,
        locale: "pt-BR",
        timezoneId: "America/Maceio",
        video: "off",
        viewport: { height: DESKTOP_HEIGHT_IN_PIXELS, width: DESKTOP_WIDTH_IN_PIXELS },
      },
    },
  ],
  reporter: "list",
  retries: 0,
  snapshotPathTemplate: "{testDir}/artifacts/screenshots/{projectName}/{arg}{ext}",
  testDir: "./tests",
  timeout: TEST_TIMEOUT_IN_MILLISECONDS,
  use: {
    baseURL: "http://127.0.0.1:4173",
    video: "on",
    ...chromium,
  },
  webServer: {
    command: "python3 tests/serve.py",
    reuseExistingServer: false,
    timeout: SERVER_TIMEOUT_IN_MILLISECONDS,
    url: "http://127.0.0.1:4173",
  },
  workers: 1,
});

function phoneProjects() {
  const sizes = [
    [NARROW_PHONE_WIDTH_IN_PIXELS, DESKTOP_HEIGHT_IN_PIXELS],
    [PHONE_WIDTH_IN_PIXELS, PHONE_HEIGHT_IN_PIXELS],
    [WIDE_PHONE_WIDTH_IN_PIXELS, TALL_PHONE_HEIGHT_IN_PIXELS],
  ];
  const browsers = ["chromium", "webkit"];
  const colorSchemes = ["dark", "light"];
  const projects = [];
  for (const browserName of browsers) {
    for (const colorScheme of colorSchemes) {
      for (const [width, height] of sizes) {
        projects.push({
          grep: /@mobile-layout|@cart-motion|@scroll-bounds/,
          name: `phone-${browserName}-${width}-${colorScheme}`,
          use: {
            browserName,
            colorScheme,
            deviceScaleFactor: 1,
            hasTouch: true,
            isMobile: true,
            locale: "pt-BR",
            timezoneId: "America/Maceio",
            video: "off",
            viewport: { height, width },
          },
        });
      }
    }
  }
  return projects;
}

function responsiveProjects() {
  const browsers = ["chromium", "webkit"];
  const projects = [];
  const themes = ["dark", "light"];
  for (const browserName of browsers) {
    for (const colorScheme of themes) {
      projects.push(responsiveProject(browserName, colorScheme, false));
      projects.push(responsiveProject(browserName, colorScheme, true));
    }
  }
  return projects;
}

function responsiveProject(browserName, colorScheme, touch) {
  const kind = touch ? "touch" : "wide";
  return {
    grep: /@responsive/,
    name: `responsive-${browserName}-${colorScheme}-${kind}`,
    use: {
      browserName,
      colorScheme,
      deviceScaleFactor: 1,
      hasTouch: touch,
      isMobile: touch,
      locale: "pt-BR",
      timezoneId: "America/Maceio",
      video: "off",
      viewport: touch
        ? { height: PHONE_HEIGHT_IN_PIXELS, width: PHONE_WIDTH_IN_PIXELS }
        : { height: DESKTOP_HEIGHT_IN_PIXELS, width: DESKTOP_WIDTH_IN_PIXELS },
    },
  };
}
