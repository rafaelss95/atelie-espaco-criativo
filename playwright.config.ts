import type {
  PlaywrightTestOptions,
  PlaywrightTestProject,
  PlaywrightWorkerOptions,
} from '@playwright/test';
import { defineConfig } from '@playwright/test';

const browserNames = ['chromium', 'webkit'] as const;
const colorSchemes = ['dark', 'light'] as const;
const DESKTOP_HEIGHT_IN_PIXELS = 800;
const DESKTOP_WIDTH_IN_PIXELS = 1280;
const LOCALE = 'pt-BR';
const NARROW_PHONE_WIDTH_IN_PIXELS = 360;
const PHONE_HEIGHT_IN_PIXELS = 844;
const PHONE_WIDTH_IN_PIXELS = 390;
const PREVIEW_ADDRESS = 'http://127.0.0.1:4173';
const SCREENSHOT_DIFFERENCE_RATIO = 0.01;
const SERVER_TIMEOUT_IN_MILLISECONDS = 15_000;
const TALL_PHONE_HEIGHT_IN_PIXELS = 932;
const TEST_TIMEOUT_IN_MILLISECONDS = 90_000;
const TIME_ZONE = 'America/Maceio';
const WIDE_PHONE_WIDTH_IN_PIXELS = 430;
const desktopViewport = { height: DESKTOP_HEIGHT_IN_PIXELS, width: DESKTOP_WIDTH_IN_PIXELS };
const phoneViewport = { height: PHONE_HEIGHT_IN_PIXELS, width: PHONE_WIDTH_IN_PIXELS };
const phoneSizes = [
  { height: DESKTOP_HEIGHT_IN_PIXELS, width: NARROW_PHONE_WIDTH_IN_PIXELS },
  { height: PHONE_HEIGHT_IN_PIXELS, width: PHONE_WIDTH_IN_PIXELS },
  { height: TALL_PHONE_HEIGHT_IN_PIXELS, width: WIDE_PHONE_WIDTH_IN_PIXELS },
] as const;

export default defineConfig({
  expect: {
    toHaveScreenshot: {
      animations: 'disabled',
      caret: 'hide',
      maxDiffPixelRatio: SCREENSHOT_DIFFERENCE_RATIO,
    },
  },
  failOnFlakyTests: true,
  forbidOnly: true,
  fullyParallel: false,
  projects: [
    phoneProjects(),
    responsiveProjects(),
    screenProject({
      browserName: 'chromium',
      colorScheme: 'dark',
      isPhone: false,
      name: 'desktop-dark',
    }),
    screenProject({
      browserName: 'chromium',
      colorScheme: 'light',
      isPhone: false,
      name: 'desktop-light',
    }),
    screenProject({
      browserName: 'chromium',
      colorScheme: 'dark',
      isPhone: true,
      name: 'mobile-dark',
    }),
    screenProject({
      browserName: 'chromium',
      colorScheme: 'light',
      isPhone: true,
      name: 'mobile-light',
    }),
    {
      grep: /@catalog-images/u,
      name: 'mobile-webkit-catalog',
      use: deviceOptions({ browserName: 'webkit', colorScheme: 'dark', isPhone: true }),
    },
    {
      grep: /@built-quiet/u,
      name: 'built-quiet-desktop-webkit',
      use: deviceOptions({ browserName: 'webkit', colorScheme: 'light', isPhone: false }),
    },
    {
      grep: /@built-quiet/u,
      name: 'built-quiet-mobile-webkit',
      use: deviceOptions({ browserName: 'webkit', colorScheme: 'light', isPhone: true }),
    },
    {
      grep: /@cart-motion|@cart-webkit/u,
      name: 'desktop-webkit',
      use: deviceOptions({ browserName: 'webkit', colorScheme: 'light', isPhone: false }),
    },
  ].flat(),
  reporter: 'list',
  snapshotPathTemplate: 'tests/browser/screenshots/{projectName}/{arg}{ext}',
  testDir: 'tests/browser',
  timeout: TEST_TIMEOUT_IN_MILLISECONDS,
  use: {
    baseURL: PREVIEW_ADDRESS,
    browserName: 'chromium',
    deviceScaleFactor: 1,
    locale: LOCALE,
    timezoneId: TIME_ZONE,
  },
  webServer: {
    command: 'python3 tests/browser/serve.py',
    reuseExistingServer: false,
    timeout: SERVER_TIMEOUT_IN_MILLISECONDS,
    url: PREVIEW_ADDRESS,
  },
  workers: 1,
});

function deviceOptions(device: Device): DeviceOptions {
  return {
    browserName: device.browserName,
    colorScheme: device.colorScheme,
    deviceScaleFactor: 1,
    hasTouch: device.isPhone,
    isMobile: device.isPhone,
    locale: LOCALE,
    timezoneId: TIME_ZONE,
    viewport: device.isPhone ? phoneViewport : desktopViewport,
  };
}

function phoneProjects(): PlaywrightTestProject[] {
  const projects: PlaywrightTestProject[] = [];
  for (const browserName of browserNames) {
    for (const colorScheme of colorSchemes) {
      for (const viewport of phoneSizes) {
        projects.push({
          grep: /@mobile-layout|@cart-motion|@scroll-bounds/u,
          grepInvert: /@mouse/u,
          name: `phone-${browserName}-${String(viewport.width)}-${colorScheme}`,
          use: { ...deviceOptions({ browserName, colorScheme, isPhone: true }), viewport },
        });
      }
    }
  }
  return projects;
}

function responsiveProjects(): PlaywrightTestProject[] {
  const projects: PlaywrightTestProject[] = [];
  for (const browserName of browserNames) {
    for (const colorScheme of colorSchemes) {
      for (const isPhone of [false, true]) {
        projects.push({
          grep: browserName === 'chromium' ? /@pictures|@responsive/u : /@responsive/u,
          grepInvert: isPhone ? /@mouse/u : /@touch/u,
          name: `responsive-${browserName}-${colorScheme}-${isPhone ? 'touch' : 'wide'}`,
          use: deviceOptions({ browserName, colorScheme, isPhone }),
        });
      }
    }
  }
  return projects;
}

function screenProject(screen: Screen): PlaywrightTestProject {
  return {
    grepInvert: screen.isPhone ? /@mouse|@pictures|@responsive/u : /@pictures|@responsive|@touch/u,
    name: screen.name,
    use: deviceOptions(screen),
  };
}

type Device = {
  browserName: (typeof browserNames)[number];
  colorScheme: (typeof colorSchemes)[number];
  isPhone: boolean;
};

type DeviceOptions = Partial<PlaywrightTestOptions & PlaywrightWorkerOptions>;

type NamedScreen = { name: string };

type Screen = Device & NamedScreen;
