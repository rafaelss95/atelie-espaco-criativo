import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { boxOf, horizontalOverflow, screenOf } from '#tests/browser/helpers/boxes';
import { scrollToEnd } from '#tests/browser/helpers/scroll';
import { desktopViewport, phoneViewport, sizeName } from '#tests/browser/helpers/viewports';

const CHILD_COUNT = 2;
const CORNER_TOLERANCE_IN_PIXELS = 4;
const EDGE_TOLERANCE_IN_PIXELS = 1;
const KITS_IN_SIGHT = 2;
const QUICK_SWIPE_COUNT = 30;
const QUICK_SWIPE_IN_PIXELS = 700;
const SWIPE_COUNT = 12;
const SWIPE_IN_PIXELS = 300;
const passOptions = { timeout: 9000 };
const lowComputerScreen = { height: 585, width: 1280 };
const computerScreens = [
  { height: 768, width: 1024 },
  lowComputerScreen,
  { height: 641, width: 1366 },
  { height: 824, width: 1384 },
  { height: 948, width: 1920 },
];
const cornerViewports = [
  { height: 900, width: 1024 },
  { height: 900, width: 1280 },
  { height: 900, width: 1440 },
  { height: 900, width: 1920 },
];
const shortPhones = [
  { height: 664, width: 320 },
  { height: 664, width: 390 },
];
const swipes = [
  { direction: 1, name: 'forward' },
  { direction: -1, name: 'backward' },
];
const flight = { duration: 4050, startTime: 2400, step: 150 } as const;
const flightViewports = [
  { height: 800, width: 320 },
  { height: 800, width: 390 },
  { height: 800, width: 768 },
  { height: 800, width: 1024 },
  { height: 641, width: 1366 },
  { height: 800, width: 1440 },
];

test('the kits pass on their own and the dots follow them @safari', async ({ page }) => {
  await page.setViewportSize(phoneViewport);
  await page.goto('/');
  const kits = kitCarousel(page);
  const dots = page.locator('[data-part="kit-dot"]');
  const { x: start } = await boxOf(kits.getByRole('link', { name: 'Kit Maternal' }));
  await expect(dots.first()).toHaveAttribute('data-current');
  await expect(dots.nth(1)).toHaveAttribute('data-current', '', passOptions);
  await expect
    .poll(async () => {
      const kit = await boxOf(kits.getByRole('link', { name: 'Kit Básico' }));
      return Math.abs(kit.x - start);
    })
    .toBeLessThanOrEqual(EDGE_TOLERANCE_IN_PIXELS);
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

for (const viewport of shortPhones) {
  test(`the first screen of a short phone shows whole prices at ${String(viewport.width)} pixels @safari`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto('/');
    const kit = kitCarousel(page).getByRole('link', { name: 'Kit Maternal' });
    await expect(kit.locator('[data-part="label-price"]')).toBeInViewport({ ratio: 1 });
  });
}

for (const viewport of computerScreens) {
  test(`the first screen of a computer shows the promises at ${sizeName(viewport)} @mouse`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto('/');
    const promises = page.locator('[data-part="hero-promises"]').getByRole('listitem');
    await expect(promises.last()).toBeInViewport({ ratio: 1 });
  });
}

test('the kits keep their whole texts on a low computer screen @mouse', async ({ page }) => {
  await page.setViewportSize(lowComputerScreen);
  await page.goto('/');
  for (const kit of await kitCarousel(page).getByRole('link').all()) {
    const card = await boxOf(kit);
    const price = await boxOf(kit.locator('[data-part="label-price"]'));
    expect(price.y + price.height).toBeLessThan(card.y + card.height);
  }
});

for (const { direction, name } of swipes) {
  test(`the kits never end when they pass ${name}`, async ({ page }) => {
    await page.setViewportSize(phoneViewport);
    await page.goto('/');
    const kits = kitCarousel(page);
    await kits.hover();
    for (let swipe = 0; swipe < SWIPE_COUNT; swipe += 1) {
      await page.mouse.wheel(direction * SWIPE_IN_PIXELS, 0);
      await expect.poll(() => kits.evaluate(kitsInSight)).toBeGreaterThanOrEqual(KITS_IN_SIGHT);
    }
  });
}

for (const { direction, name } of swipes) {
  test(`quick swipes ${name} never reach an end nor an empty place`, async ({ page }) => {
    await page.setViewportSize(phoneViewport);
    await page.goto('/');
    const kits = kitCarousel(page);
    await expect(kits.locator('[data-part="kit-track"]')).toHaveAttribute('data-ring', '');
    await kits.hover();
    for (let swipe = 0; swipe < QUICK_SWIPE_COUNT; swipe += 1) {
      await page.mouse.wheel(direction * QUICK_SWIPE_IN_PIXELS, 0);
      expect(await kits.evaluate(spareRoom)).toBeGreaterThanOrEqual(0);
    }
  });
}

test('the art, the time, and the delivery stand right below the order', async ({ page }) => {
  await page.goto('/');
  const promises = page.locator('[data-part="hero-promises"]');
  await expect(promises.getByRole('listitem')).toHaveText([
    copy.text.heroPromiseArt,
    copy.text.heroPromiseTime,
    copy.text.heroPromiseDelivery,
  ]);
  const order = await boxOf(page.locator('[data-part="hero-whatsapp"]'));
  const facts = await boxOf(page.locator('[data-part="label-facts"]'));
  const { y: top } = await boxOf(promises);
  expect(top).toBeGreaterThanOrEqual(order.y + order.height);
  expect(top).toBeLessThan(facts.y);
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

function kitsInSight(carousel: Element): number {
  const { left, right } = carousel.getBoundingClientRect();
  return [...carousel.querySelectorAll('a')].filter((kit) => {
    const box = kit.getBoundingClientRect();
    return box.right > left && box.left < right;
  }).length;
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

function spareRoom(carousel: Element): number {
  const { left, right } = carousel.getBoundingClientRect();
  const boxes = [...carousel.querySelectorAll('a')].map((kit) => kit.getBoundingClientRect());
  return Math.min(
    left - Math.min(...boxes.map((box) => box.left)),
    Math.max(...boxes.map((box) => box.right)) - right,
  );
}

type Flight = { duration: number; startTime: number; step: number };

type PlaneHeights = { bottom: number; top: number };
