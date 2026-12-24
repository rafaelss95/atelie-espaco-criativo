import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { boxOf, centerOf } from '#tests/browser/helpers/boxes';
import { phoneViewport } from '#tests/browser/helpers/viewports';

const HAND_ROOM_IN_PIXELS = 30;
const MOVED = /transform/v;
const PAGE_PATH = '/etiquetas/adesivo-de-vinil';
const POLL_TIME = 50;

test('the children look around and blink before a tap @safari @no-tablet', async ({ page }) => {
  await openExtra(page);
  for (const child of await childrenOf(page).all()) {
    for (const pose of ['look', 'lids']) {
      await expect(partOf(child, pose)).toHaveAttribute('style', MOVED);
    }
  }
});

test('each child waves a hand to greet a person @no-tablet', async ({ page }) => {
  await openExtra(page);
  await expect(partOf(girlOf(page), 'left-arm')).toHaveAttribute('style', MOVED);
  await expect(partOf(boyOf(page), 'right-arm')).toHaveAttribute('style', MOVED);
});

test('the girl throws both hands up when the extra is picked @no-tablet', async ({ page }) => {
  await pickExtra(page);
  const eyes = girlOf(page).locator('[data-pose="eyes"] [data-eye="left"]');
  await Promise.all(
    ['left-arm', 'right-arm'].map(async (pose) => {
      const arm = partOf(girlOf(page), pose);
      await expect
        .poll(async () => (await middleOf(arm)) - (await middleOf(eyes)), {
          intervals: [POLL_TIME],
        })
        .toBeLessThan(HAND_ROOM_IN_PIXELS);
    }),
  );
});

test('the children jump when the extra is picked and land in their places @safari @no-tablet', async ({
  page,
}) => {
  await pickExtra(page);
  for (const child of await childrenOf(page).all()) {
    const jump = partOf(child, 'jump');
    await expect(jump).toHaveAttribute('style', MOVED);
    await expect(jump).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, 0)');
  }
});

test('the children stand still for a person who asks for less motion @no-tablet', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await pickExtra(page);
  for (const child of await childrenOf(page).all()) {
    expect(await child.evaluate(movingPoses)).toEqual([]);
  }
});

function boyOf(page: Page): Locator {
  return page.locator('[data-part="label-students"] > [data-child="boy"]');
}

function childrenOf(page: Page): Locator {
  return page.locator('[data-part="label-students"] > [data-part="school-child"]');
}

function girlOf(page: Page): Locator {
  return page.locator('[data-part="label-students"] > [data-child="girl"]');
}

function movingPoses(child: Element): string[] {
  return child.getAnimations({ subtree: true }).flatMap(({ effect }) => {
    const target = effect instanceof KeyframeEffect ? effect.target : null;
    return target instanceof HTMLElement ? [target.dataset.pose ?? ''] : [];
  });
}

async function openExtra(page: Page): Promise<void> {
  await page.setViewportSize(phoneViewport);
  await page.goto(PAGE_PATH);
  await page.locator('[data-part="label-extra"]').scrollIntoViewIfNeeded();
}

async function pickExtra(page: Page): Promise<void> {
  await openExtra(page);
  await page.getByRole('checkbox', { name: copy.text.labelExtraAdd }).check();
}

async function middleOf(part: Locator): Promise<number> {
  const { top } = centerOf(await boxOf(part));
  return top;
}

function partOf(child: Locator, pose: string): Locator {
  return child.locator(`[data-pose="${pose}"]:not([data-outline], [data-outline] *)`).last();
}
