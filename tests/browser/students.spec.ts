import type { Locator, Page, ViewportSize } from '@playwright/test';
import { expect, test } from '@playwright/test';
import type { Box } from '#tests/browser/helpers/boxes';
import { copy, studentPrice } from '#source/copy';
import { boxesOf, boxOf, centerOf, overlaps } from '#tests/browser/helpers/boxes';
import {
  desktopViewport,
  largePhoneViewport,
  phoneViewport,
  tabletViewport,
} from '#tests/browser/helpers/viewports';

const JUMP_TIME = 1700;
const KEYCHAIN_PATH = '/catalogo/chaveiro';
const KIT_PATH = '/catalogo/kit-basico';
const LOOSE_LABEL = '[data-part="label-with-student"]';
const MOVED = /transform/v;
const PAGE_PATH = '/catalogo/adesivo-de-vinil';
const POLL_TIME = 50;
const looseRibbonEdges = { boy: 0.576, girl: 0.402 } as const;
const ribbonEdges = { boy: 0.788, girl: 0.201 } as const;

test('the children look around and blink before a tap @safari @no-tablet', async ({ page }) => {
  await openStudent(page);
  for (const child of await childrenOf(page).all()) {
    for (const pose of ['look', 'lids']) {
      await expect(partOf(child, pose)).toHaveAttribute('style', MOVED);
    }
  }
});

test('each child waves a hand to greet a person @no-tablet', async ({ page }) => {
  await openStudent(page);
  for (const child of await childrenOf(page).all()) {
    await expect(partOf(child, 'arm')).toHaveAttribute('style', MOVED);
  }
});

test('each child waves a hand in the air when the extra is picked @no-tablet', async ({ page }) => {
  await pickStudent(page);
  await expect
    .poll(() => childrenAndPoses(page).evaluateAll(areWavingInTheAir), { intervals: [POLL_TIME] })
    .toBe(true);
});

test('the children jump when the extra is picked and land in their places @safari @no-tablet', async ({
  page,
}) => {
  await pickStudent(page);
  for (const child of await childrenOf(page).all()) {
    const jump = partOf(child, 'jump');
    await expect(jump).toHaveAttribute('style', MOVED);
    await expect(jump).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, 0)');
  }
});

for (const { path, viewport } of [
  { path: KIT_PATH, viewport: desktopViewport },
  { path: KIT_PATH, viewport: tabletViewport },
  { path: KIT_PATH, viewport: largePhoneViewport },
  { path: KIT_PATH, viewport: phoneViewport },
  { path: PAGE_PATH, viewport: desktopViewport },
  { path: KEYCHAIN_PATH, viewport: desktopViewport },
]) {
  test(`a jump keeps the children off the words on ${path} at ${String(viewport.width)} pixels @no-tablet`, async ({
    page,
  }) => {
    const extra = await startJump(page, viewport, path);
    const rises = await childrenAndPoses(page).evaluateAll(highestRises, JUMP_TIME);
    const places = await boxesOf(childrenOf(page).locator('[data-pose="jump"]'));
    for (const words of [studentPrice('R$ 28,00'), copy.text.studentDetail]) {
      const text = await boxOf(extra.getByText(words));
      for (const [index, place] of places.entries()) {
        const rise = rises[index] ?? 0;
        expect(rise).toBeGreaterThan(0);
        expect(overlaps(place, { ...text, height: text.height + rise }), words).toBe(false);
      }
    }
  });
}

for (const viewport of [desktopViewport, largePhoneViewport, phoneViewport]) {
  test(`a raised hand stays off the ribbons of the labels at ${String(viewport.width)} pixels @no-tablet`, async ({
    page,
  }) => {
    const extra = await startJump(page, viewport);
    const [boy, girl] = await childrenAndPoses(page).evaluateAll(farthestHands, JUMP_TIME);
    const labels = await boxOf(extra.getByRole('img'));
    expect(girl?.left).toBeGreaterThan(labels.x + labels.width * ribbonEdges.girl);
    expect(boy?.right).toBeLessThan(labels.x + labels.width * ribbonEdges.boy);
  });
}

for (const viewport of [desktopViewport, tabletViewport, largePhoneViewport, phoneViewport]) {
  test(`each child stays on its own label at ${String(viewport.width)} pixels @no-tablet`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize(viewport);
    await page.goto(KIT_PATH);
    const middle = centerOf(
      await boxOf(page.locator('[data-part="student-checkbox"]').getByRole('img')),
    );
    const [boy, girl] = await boxesOf(childrenOf(page));
    expect(girl == null ? Infinity : girl.x + girl.width).toBeLessThan(middle.left);
    expect(boy?.x).toBeGreaterThan(middle.left);
  });
}

for (const path of [PAGE_PATH, KEYCHAIN_PATH]) {
  test(`a raised hand stays off the ribbons of the loose labels on ${path} @no-tablet`, async ({
    page,
  }) => {
    const extra = await startJump(page, desktopViewport, path);
    const labels = extra.locator(LOOSE_LABEL);
    await straightenLabels(page);
    const [girl, boy] = await childrenAndPoses(page).evaluateAll(farthestHands, JUMP_TIME);
    const [girlLabel, boyLabel] = await boxesOf(labels);
    expect(girl?.left).toBeGreaterThan(edgeAt(looseRibbonEdges.girl, girlLabel));
    expect(boy?.right).toBeLessThan(edgeAt(looseRibbonEdges.boy, boyLabel));
  });

  test(`each child stays on its own loose label on ${path} @no-tablet`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize(desktopViewport);
    await page.goto(path);
    const labels = page.locator('[data-part="student-checkbox"]').locator(LOOSE_LABEL);
    await straightenLabels(page);
    const children = await boxesOf(childrenOf(page));
    const papers = await boxesOf(labels);
    for (const [index, label] of papers.entries()) {
      expect(children[index]?.x).toBeGreaterThanOrEqual(label.x);
      expect(edgeAt(1, children[index])).toBeLessThanOrEqual(label.x + label.width);
    }
  });
}

test('the children stand still for a person who asks for less motion @no-tablet', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await pickStudent(page);
  for (const child of await childrenOf(page).all()) {
    expect(await child.evaluate(movingPoses)).toStrictEqual([]);
  }
});

function areWavingInTheAir(parts: ReadonlyArray<HTMLElement | SVGElement>): boolean {
  const children = parts.filter((part) => part.dataset.part === 'school-child');
  const moving = parts.filter((part) => part.getAnimations().length > 0);
  return (
    children.length > 0 &&
    children.every((child) =>
      ['arm', 'jump'].every((pose) =>
        moving.some((part) => part.dataset.pose === pose && child.contains(part)),
      ),
    )
  );
}

function childrenAndPoses(page: Page): Locator {
  const children = childrenOf(page);
  return children.or(children.locator('[data-pose="arm"], [data-pose="jump"]'));
}

function childrenOf(page: Page): Locator {
  return page
    .locator('[data-part="students"] [data-part="school-child"]')
    .filter({ visible: true });
}

function edgeAt(share: number, box?: Box): number {
  return box == null ? Number.NaN : box.x + box.width * share;
}

function farthestHands(
  parts: ReadonlyArray<HTMLElement | SVGElement>,
  duration: number,
): Promise<HandReach[]> {
  const start = performance.now();
  const children = parts.filter((part) => part.dataset.part === 'school-child');
  const arms = parts.filter(
    (part) => part.dataset.pose === 'arm' && part.dataset.drawing === 'fill',
  );
  const reaches = children.map((child) => ({
    arms: arms.filter((arm) => child.contains(arm)),
    left: Infinity,
    right: 0,
  }));
  const { promise, resolve } = Promise.withResolvers<HandReach[]>();
  const look = (time: number): void => {
    for (const reach of reaches) {
      for (const arm of reach.arms) {
        const { left, right } = arm.getBoundingClientRect();
        reach.left = Math.min(reach.left, left);
        reach.right = Math.max(reach.right, right);
      }
    }
    if (time - start < duration) {
      requestAnimationFrame(look);
    } else {
      resolve(reaches.map(({ left, right }) => ({ left, right })));
    }
  };
  requestAnimationFrame(look);
  return promise;
}

function highestRises(
  parts: ReadonlyArray<HTMLElement | SVGElement>,
  duration: number,
): Promise<number[]> {
  const start = performance.now();
  const jumps = parts.flatMap((part) =>
    part.dataset.pose === 'jump' ? [{ highest: part.getBoundingClientRect().top, part }] : [],
  );
  const { promise, resolve } = Promise.withResolvers<number[]>();
  const look = (time: number): void => {
    for (const jump of jumps) {
      jump.highest = Math.min(jump.highest, jump.part.getBoundingClientRect().top);
    }
    if (time - start < duration) {
      requestAnimationFrame(look);
    } else {
      resolve(jumps.map(({ highest, part }) => part.getBoundingClientRect().top - highest));
    }
  };
  requestAnimationFrame(look);
  return promise;
}

function movingPoses(child: Element): string[] {
  return child.getAnimations({ subtree: true }).flatMap(({ effect }) => {
    const target = effect instanceof KeyframeEffect ? effect.target : null;
    return target instanceof HTMLElement ? [target.dataset.pose ?? ''] : [];
  });
}

async function openStudent(page: Page): Promise<void> {
  await page.setViewportSize(phoneViewport);
  await page.goto(PAGE_PATH);
  await page.locator('[data-part="student-checkbox"]').scrollIntoViewIfNeeded();
}

function partOf(child: Locator, pose: string): Locator {
  return child
    .locator(`[data-pose="${pose}"]:not([data-drawing="outline"], [data-drawing="outline"] *)`)
    .last();
}

async function pickStudent(page: Page): Promise<void> {
  await openStudent(page);
  await page.getByRole('checkbox', { name: copy.text.studentAdd }).check();
}

async function startJump(page: Page, viewport: ViewportSize, path = KIT_PATH): Promise<Locator> {
  await page.setViewportSize(viewport);
  await page.goto(path);
  const extra = page.locator('[data-part="student-checkbox"]');
  await extra.scrollIntoViewIfNeeded();
  await page.getByRole('checkbox', { name: copy.text.studentAdd }).press('Space');
  return extra;
}

async function straightenLabels(page: Page): Promise<void> {
  await page.addStyleTag({ content: `${LOOSE_LABEL} { rotate: none !important; }` });
}

type HandReach = { left: number; right: number };
