import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { boxOf, horizontalOverflow, screenOf } from '#tests/browser/helpers/boxes';
import { scrollToEnd } from '#tests/browser/helpers/scroll';
import { desktopViewport, phoneViewport } from '#tests/browser/helpers/viewports';

const CHILD_COUNT = 2;
const CORNER_TOLERANCE_IN_PIXELS = 4;
const EDGE_TOLERANCE_IN_PIXELS = 1;
const passOptions = { timeout: 9000 };
const cornerViewports = [
  { height: 900, width: 1024 },
  { height: 900, width: 1280 },
  { height: 900, width: 1440 },
  { height: 900, width: 1920 },
];
const flight = { duration: 4050, startTime: 2400, step: 150 } as const;
const flightViewports = [
  { height: 800, width: 320 },
  { height: 800, width: 390 },
  { height: 800, width: 768 },
  { height: 800, width: 1024 },
  { height: 800, width: 1440 },
];

test('the kits pass on their own and the dots follow them @safari', async ({ page }) => {
  await page.setViewportSize(phoneViewport);
  await page.goto('/');
  const kits = kitCarousel(page);
  const dots = page.locator('[data-part="kit-dot"]');
  await expect(kits.getByRole('link').first()).toContainText('Kit Maternal');
  await expect(dots.first()).toHaveAttribute('data-current');
  await expect(kits.getByRole('link').first()).toContainText('Kit Básico', passOptions);
  await expect(dots.nth(1)).toHaveAttribute('data-current');
  await expect(dots.first()).not.toHaveAttribute('data-current');
});

test('the kits stay in one row on a phone, with a piece of the next one in sight @safari', async ({
  page,
}) => {
  await page.setViewportSize(phoneViewport);
  await page.goto('/');
  const cards = kitCarousel(page).getByRole('link');
  const first = await boxOf(cards.first());
  const second = await boxOf(cards.nth(1));
  const screen = await screenOf(page);
  expect(second.y).toBe(first.y);
  expect(second.x).toBeGreaterThan(first.x);
  expect(second.x).toBeLessThan(screen.width);
});

test('the kits rest side by side on a wide screen', async ({ page }) => {
  await page.setViewportSize(desktopViewport);
  await page.goto('/');
  const kits = kitCarousel(page);
  expect(
    await kits.evaluate((element) => element.scrollWidth - element.clientWidth),
  ).toBeLessThanOrEqual(0);
});

test('the top of the home page goes from edge to edge', async ({ page }) => {
  for (const size of [phoneViewport, desktopViewport]) {
    await page.setViewportSize(size);
    await page.goto('/');
    const main = page.getByRole('main');
    const width = await main.evaluate((element) => element.clientWidth);
    const hero = await boxOf(page.locator('[data-part="hero-stage"]'));
    expect(Math.abs(hero.x)).toBeLessThanOrEqual(EDGE_TOLERANCE_IN_PIXELS);
    expect(Math.abs(hero.width - width)).toBeLessThanOrEqual(EDGE_TOLERANCE_IN_PIXELS);
  }
});

test('the children move only for whom accepts motion', async ({ page }) => {
  const child = page.locator('[data-part="hero-children"] [data-side="left"]');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  await expect(child).toHaveCSS('animation-name', 'school-child-enter');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(child).toHaveCSS('animation-name', 'none');
});

for (const viewport of cornerViewports) {
  test(`the children lean from opposite corners at ${String(viewport.width)} pixels`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const stage = await boxOf(page.locator('[data-part="hero-stage"]'));
    const children = page.locator('[data-part="hero-children"]');
    const girl = await boxOf(children.locator('[data-side="left"]'));
    const boy = await boxOf(children.locator('[data-side="right"]'));
    const lastKit = await boxOf(kitCarousel(page).getByRole('link').last());
    expect(girl.x).toBeLessThan(stage.x);
    expect(girl.y).toBeLessThan(stage.y + CORNER_TOLERANCE_IN_PIXELS);
    expect(boy.x).toBeGreaterThan(lastKit.x + lastKit.width - CORNER_TOLERANCE_IN_PIXELS);
    expect(boy.x + boy.width).toBeGreaterThan(stage.x + stage.width);
    expect(boy.y).toBeGreaterThan(girl.y + girl.height / CHILD_COUNT);
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);
  });
}

for (const viewport of flightViewports) {
  test(`the paper plane never crosses the title at ${String(viewport.width)} pixels`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/');
    const title = await boxOf(page.getByRole('heading', { level: 1 }));
    const word = await boxOf(page.locator('[data-part="hero-stage"] > :nth-child(2)'));
    const heights = await page.locator('[data-drawing="plane"]').evaluate(planeHeights, flight);
    expect(heights.top).toBeGreaterThanOrEqual(word.y + word.height - 1);
    expect(heights.bottom).toBeLessThanOrEqual(title.y + 1);
  });
}

test('the children blink and rest with the stage out of the screen', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const child = page.locator('[data-part="hero-children"] [data-side="left"]');
  const lids = child.locator('[data-pose="lids"]');
  await expect(lids.first()).toHaveAttribute('style', /transform/v, { timeout: 15_000 });
  await scrollToEnd(page);
  await expect(child).toHaveCSS('animation-play-state', 'paused');
});

test('the children stay still for whom refuses motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const children = page.locator('[data-part="hero-children"]');
  expect(await children.evaluate(countAnimations)).toBe(0);
  await expect(children.locator('[data-pose="figure"]').first()).toHaveCSS('transform', 'none');
});

function countAnimations(element: Element): number {
  return element.getAnimations({ subtree: true }).length;
}

function kitCarousel(page: Page): Locator {
  return page.getByRole('region', { exact: true, name: copy.text.labelKitsPill });
}

function planeHeights(plane: Element, path: Flight): PlaneHeights {
  const { duration, startTime, step } = path;
  const [animation] = plane.getAnimations();
  const boxes = Array.from({ length: Math.floor(duration / step) }, (_value, index) => {
    if (animation != null) {
      animation.currentTime = startTime + index * step;
    }
    return [...plane.children].map((line) => line.getBoundingClientRect());
  }).flat();
  return {
    bottom: Math.max(...boxes.map(({ bottom }) => bottom)),
    top: Math.min(...boxes.map(({ top }) => top)),
  };
}

type Flight = { duration: number; startTime: number; step: number };

type PlaneHeights = { bottom: number; top: number };
