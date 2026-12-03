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
      grepInvert: /@responsive/,
      name: "desktop-light",
      use: {
        ...chromium,
        viewport: { width: 1280, height: 800 },
        colorScheme: "light",
        isMobile: false,
        hasTouch: false,
      },
    },
    {
      grepInvert: /@responsive/,
      name: "desktop-dark",
      use: {
        ...chromium,
        viewport: { width: 1280, height: 800 },
        colorScheme: "dark",
        isMobile: false,
        hasTouch: false,
      },
    },
    {
      grepInvert: /@responsive/,
      name: "mobile-light",
      use: {
        ...chromium,
        viewport: { width: 390, height: 844 },
        colorScheme: "light",
        isMobile: true,
        hasTouch: true,
      },
    },
    {
      grepInvert: /@responsive/,
      name: "mobile-dark",
      use: {
        ...chromium,
        viewport: { width: 390, height: 844 },
        colorScheme: "dark",
        isMobile: true,
        hasTouch: true,
      },
    },
    ...phoneProjects(),
    ...responsiveProjects(),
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
        viewport: { width: 1280, height: 800 },
      },
    },
  ],
});

function phoneProjects() {
  const sizes = [
    [360, 800],
    [390, 844],
    [430, 932],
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
      viewport: touch ? { height: 844, width: 390 } : { height: 800, width: 1280 },
    },
  };
}
