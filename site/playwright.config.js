const { defineConfig } = require("@playwright/test");
const numberEightHundred = 800;
const numberEightHundredFortyFour = 844;
const numberFifteenThousand = 15_000;
const numberFourHundredThirty = 430;
const numberNineHundredThirtyTwo = 932;
const numberNinetyThousand = 90_000;
const numberOneThousandTwoHundredEighty = 1280;
const numberThreeHundredNinety = 390;
const numberThreeHundredSixty = 360;
const numberZeroPointZeroOne = 0.01;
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
  timeout: numberNinetyThousand,
  reporter: "list",
  expect: {
    toHaveScreenshot: {
      animations: "disabled",
      caret: "hide",
      maxDiffPixelRatio: numberZeroPointZeroOne,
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
    timeout: numberFifteenThousand,
  },
  projects: [
    {
      name: "desktop-light",
      use: {
        ...chromium,
        viewport: { width: numberOneThousandTwoHundredEighty, height: numberEightHundred },
        colorScheme: "light",
        isMobile: false,
        hasTouch: false,
      },
    },
    {
      name: "desktop-dark",
      use: {
        ...chromium,
        viewport: { width: numberOneThousandTwoHundredEighty, height: numberEightHundred },
        colorScheme: "dark",
        isMobile: false,
        hasTouch: false,
      },
    },
    {
      name: "mobile-light",
      use: {
        ...chromium,
        viewport: { width: numberThreeHundredNinety, height: numberEightHundredFortyFour },
        colorScheme: "light",
        isMobile: true,
        hasTouch: true,
      },
    },
    {
      name: "mobile-dark",
      use: {
        ...chromium,
        viewport: { width: numberThreeHundredNinety, height: numberEightHundredFortyFour },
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
        viewport: { width: numberOneThousandTwoHundredEighty, height: numberEightHundred },
      },
    },
  ],
});

function phoneProjects() {
  const sizes = [
    [numberThreeHundredSixty, numberEightHundred],
    [numberThreeHundredNinety, numberEightHundredFortyFour],
    [numberFourHundredThirty, numberNineHundredThirtyTwo],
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
