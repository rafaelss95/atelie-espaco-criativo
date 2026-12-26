import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import type { Point } from '#source/desk-view';
import { copy } from '#source/copy';
import { boxOf, centerOf, widthOf } from '#tests/browser/helpers/boxes';
import { expectNear, KIT_PATH, openDesk, wholeButton } from '#tests/browser/helpers/label-uses';
import { settlePage } from '#tests/browser/helpers/motion';

const AWAY_IN_PIXELS = 40;
const HOVER_GROWTH = 2;
const corners = [
  { left: 0.02, top: 0.02 },
  { left: 0.98, top: 0.98 },
];
const middle = { left: 0.5, top: 0.5 };

for (const path of [KIT_PATH, '/catalogo/adesivo-de-vinil', '/catalogo/chaveiro']) {
  test(`the picture of the desk of ${path} grows under the mouse and goes back when it leaves @mouse`, async ({
    page,
  }) => {
    await page.goto(path);
    const desk = await openDesk(page);
    await leavePicture(page, desk);
    const picture = desk.getByRole('img');
    const whole = await boxOf(picture);
    await pointAt(page, desk, middle);
    const near = await boxOf(picture);
    expect(near.width).toBeCloseTo(whole.width * HOVER_GROWTH, 0);
    await expect(wholeButton(desk)).toBeChecked();
    await leavePicture(page, desk);
    expect(await boxOf(picture)).toStrictEqual(whole);
  });
}

test('the enlarged picture shows what is under the mouse @mouse', async ({ page }) => {
  await page.goto(KIT_PATH);
  const desk = await openDesk(page);
  await leavePicture(page, desk);
  const picture = desk.getByRole('img');
  const whole = await boxOf(picture);
  for (const share of corners) {
    const point = await pointAt(page, desk, share);
    const near = await boxOf(picture);
    expect((point.left - near.x) / near.width).toBeCloseTo(share.left);
    expect((point.top - near.y) / near.height).toBeCloseTo((point.top - whole.y) / whole.height);
  }
});

test('the desk that opens under a still mouse waits whole @mouse', async ({ page }) => {
  await page.goto('/catalogo/adesivo-de-vinil');
  const desk = await openDesk(page);
  await settlePage(page);
  const frame = await boxOf(desk.locator('[data-part="label-uses-frame"]'));
  expect(await widthOf(desk.getByRole('img'))).toBeCloseTo(frame.width, 0);
});

test('a click on a thing holds the picture there while the mouse moves @mouse', async ({
  page,
}) => {
  await page.goto('/catalogo/adesivo-de-vinil');
  const desk = await openDesk(page);
  await leavePicture(page, desk);
  const { left, top } = centerOf(await boxOf(desk.locator('[data-thing="cup"]')));
  await page.mouse.click(left, top);
  await settlePage(page);
  await expectNear(desk, 'cup');
  const picture = desk.getByRole('img');
  const near = await boxOf(picture);
  await pointAt(page, desk, middle);
  expect(await boxOf(picture)).toStrictEqual(near);
  await leavePicture(page, desk);
  await expectNear(desk, 'cup');
});

test('the picture follows the mouse again when the thing is let go @mouse', async ({ page }) => {
  await page.goto('/catalogo/adesivo-de-vinil');
  const desk = await openDesk(page);
  const picture = desk.getByRole('img');
  const { width } = await boxOf(desk.locator('[data-part="label-uses-frame"]'));
  await desk.locator('[data-part="label-uses-option"][data-mark="cup"]').click();
  await settlePage(page);
  const { left, top } = centerOf(await boxOf(desk.locator('[data-thing="cup"]')));
  await page.mouse.click(left, top);
  await settlePage(page);
  await expect(wholeButton(desk)).toBeChecked();
  expect(await widthOf(picture)).toBeCloseTo(width * HOVER_GROWTH, 0);
});

test('the title of the desk says that the mouse enlarges @mouse', async ({ page }) => {
  await page.goto(KIT_PATH);
  await openDesk(page);
  const dialog = page.getByRole('dialog', { name: copy.text.labelUsesLink });
  await expect(dialog).toHaveAccessibleDescription(copy.text.labelUsesZoomHint);
});

async function leavePicture(page: Page, desk: Locator): Promise<void> {
  const frame = await boxOf(desk.locator('[data-part="label-uses-frame"]'));
  await page.mouse.move(frame.x + frame.width + AWAY_IN_PIXELS, frame.y);
  await settlePage(page);
}

async function pointAt(page: Page, desk: Locator, share: Point): Promise<Point> {
  const frame = await boxOf(desk.locator('[data-part="label-uses-frame"]'));
  const point = {
    left: frame.x + frame.width * share.left,
    top: frame.y + frame.height * share.top,
  };
  await page.mouse.move(point.left, point.top, { steps: 3 });
  await settlePage(page);
  return point;
}
