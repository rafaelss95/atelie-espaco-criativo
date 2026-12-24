import type { ViewportSize } from '@playwright/test';

const DESKTOP_HEIGHT_IN_PIXELS = 800;
const PHONE_HEIGHT_IN_PIXELS = 844;
export const desktopViewport = { height: DESKTOP_HEIGHT_IN_PIXELS, width: 1280 };
export const laptopViewport = { height: DESKTOP_HEIGHT_IN_PIXELS, width: 1024 };
export const largeDesktopViewports = [
  { height: 900, width: 1440 },
  { height: 900, width: 1680 },
  { height: 1080, width: 1920 },
];
export const largePhoneViewport = { height: PHONE_HEIGHT_IN_PIXELS, width: 430 };
export const narrowPhoneViewport = { height: PHONE_HEIGHT_IN_PIXELS, width: 320 };
export const phoneViewport = { height: PHONE_HEIGHT_IN_PIXELS, width: 390 };
export const sidewaysPhoneViewport = { height: 375, width: 667 };
export const smallPhoneViewport = { height: PHONE_HEIGHT_IN_PIXELS, width: 360 };
export const tabletViewport = { height: 1024, width: 768 };

export function isPhone(run: TestRun): boolean {
  return run.project.use.hasTouch === true;
}

export function sizeName(size: ViewportSize): string {
  return `${String(size.width)}x${String(size.height)}`;
}

type TestProject = { use: TouchSettings };
type TestRun = { project: TestProject };
type TouchSettings = { hasTouch?: boolean | undefined };
