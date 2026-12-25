import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { deskLabels } from '#source/desk-labels';
import { boxOf, centerOf, overlaps } from '#tests/browser/helpers/boxes';
import { slideFingers } from '#tests/browser/helpers/fingers';
import { fillOrder, KIT_PATH, openDesk } from '#tests/browser/helpers/label-desk';
import { settlePage } from '#tests/browser/helpers/motion';
import {
  desktopViewport,
  phoneViewport,
  sidewaysPhoneViewport,
} from '#tests/browser/helpers/viewports';

const EDGE_IN_PIXELS = 1;
const PINCHED_GROWTH = 2;
const SMALLEST_GROWTH = 1.1;
const marks = ['P', 'M', 'G'];

for (const viewport of [desktopViewport, phoneViewport]) {
  test(`each size enlarges its things and goes back at ${String(viewport.width)} pixels @safari @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto(KIT_PATH);
    const desk = await openDesk(page);
    await settlePage(page);
    const frame = await boxOf(desk.locator('[data-part="label-desk-frame"]'));
    const picture = desk.getByRole('img');
    const whole = await boxOf(picture);
    for (const mark of marks) {
      const size = desk.locator(`[data-part="label-desk-size"][data-mark="${mark}"]`);
      await size.click();
      await settlePage(page);
      await expect(size).toHaveAttribute('aria-pressed', 'true');
      await expect(desk.locator('[aria-pressed="true"]')).toHaveCount(1);
      const { width } = await boxOf(picture);
      expect(width).toBeGreaterThan(whole.width * SMALLEST_GROWTH);
      for (const label of await desk
        .locator(`[data-part="label-desk-name"][data-mark="${mark}"]`)
        .all()) {
        const box = await boxOf(label);
        expect(box.x).toBeGreaterThanOrEqual(frame.x);
        expect(box.x + box.width).toBeLessThanOrEqual(frame.x + frame.width);
        expect(box.y).toBeGreaterThanOrEqual(frame.y);
        expect(box.y + box.height).toBeLessThanOrEqual(frame.y + frame.height);
      }
    }
    await desk.getByRole('button', { name: copy.text.labelDeskWhole }).click();
    await settlePage(page);
    await expect(desk.locator('[aria-pressed="true"]')).toHaveCount(0);
    const { width } = await boxOf(picture);
    expect(Math.abs(width - whole.width)).toBeLessThanOrEqual(EDGE_IN_PIXELS);
  });
}

test('a phone on its side keeps the picture beside its sizes @no-tablet', async ({ page }) => {
  await page.setViewportSize(sidewaysPhoneViewport);
  await page.goto(KIT_PATH);
  const desk = await openDesk(page);
  await desk.locator('[data-part="label-desk-size"]').last().click();
  await settlePage(page);
  await expect(desk.locator('[data-part="label-desk-frame"]')).toBeInViewport({ ratio: 0.6 });
});

test('the way back covers no label on a phone on its side @no-tablet', async ({ page }) => {
  await page.setViewportSize(sidewaysPhoneViewport);
  await page.goto(KIT_PATH);
  await fillOrder(page, { name: 'Ana', schoolClass: '2º B' });
  const desk = await openDesk(page);
  for (const mark of marks) {
    await desk.locator(`[data-part="label-desk-size"][data-mark="${mark}"]`).click();
    await settlePage(page);
    const back = await boxOf(desk.getByRole('button', { name: copy.text.labelDeskWhole }));
    for (const label of await desk
      .locator(`[data-part="label-desk-name"][data-mark="${mark}"]`)
      .all()) {
      expect(overlaps(await boxOf(label), back)).toBe(false);
    }
  }
});

test('the chosen thing stays near when the phone turns @no-tablet', async ({ page }) => {
  await page.setViewportSize(phoneViewport);
  await page.goto(KIT_PATH);
  const desk = await openDesk(page);
  await settlePage(page);
  const frame = desk.locator('[data-part="label-desk-frame"]');
  for (const [index, { thing: name }] of deskLabels.entries()) {
    await clickCenter(page, desk.locator('[data-part="label-desk-name"]').nth(index));
    await expect(desk.locator('[data-near]')).toHaveAttribute('data-thing', name);
    for (const viewport of [sidewaysPhoneViewport, phoneViewport]) {
      await page.setViewportSize(viewport);
      await expect
        .poll(async () => {
          const { left, top } = centerOf(await boxOf(desk.locator('[data-near]')));
          const shown = await boxOf(frame);
          return (
            left > shown.x &&
            left < shown.x + shown.width &&
            top > shown.y &&
            top < shown.y + shown.height
          );
        })
        .toBe(true);
    }
    await settlePage(page);
    await desk.getByRole('button', { name: copy.text.labelDeskWhole }).click();
    await settlePage(page);
  }
});

test('a mark on the picture enlarges its size, and a second touch goes back', async ({ page }) => {
  await page.goto(KIT_PATH);
  const desk = await openDesk(page);
  const size = desk.locator('[data-part="label-desk-size"][data-mark="M"]');
  const pin = desk.locator('[data-part="label-desk-pin"][data-mark="M"]');
  await pin.click();
  await expect(size).toHaveAttribute('aria-pressed', 'true');
  await settlePage(page);
  await pin.click();
  await expect(size).toHaveAttribute('aria-pressed', 'false');
});

test('a touch on a thing brings it near, and a second touch goes back', async ({ page }) => {
  await page.goto(KIT_PATH);
  const desk = await openDesk(page);
  await settlePage(page);
  const frame = await boxOf(desk.locator('[data-part="label-desk-frame"]'));
  const pressed = desk.locator('[aria-pressed="true"]');
  for (const [index, { mark, thing: name }] of deskLabels.entries()) {
    const thing = desk.locator(`[data-thing="${name}"]`);
    const label = desk.locator('[data-part="label-desk-name"]').nth(index);
    const { width } = await boxOf(thing);
    await clickCenter(page, label);
    await settlePage(page);
    await expect(pressed).toHaveAttribute('data-mark', mark);
    const near = await boxOf(thing);
    expect(near.width).toBeGreaterThan(width * SMALLEST_GROWTH);
    const { left, top } = centerOf(near);
    expect(left).toBeGreaterThan(frame.x);
    expect(left).toBeLessThan(frame.x + frame.width);
    expect(top).toBeGreaterThan(frame.y);
    expect(top).toBeLessThan(frame.y + frame.height);
    await clickCenter(page, label);
    await settlePage(page);
    await expect(pressed).toHaveCount(0);
  }
});

test('two fingers enlarge the picture, one moves it, and closing them goes back @safari @touch', async ({
  page,
}) => {
  await page.goto(KIT_PATH);
  const desk = await openDesk(page);
  await settlePage(page);
  const frame = desk.locator('[data-part="label-desk-frame"]');
  const picture = desk.getByRole('img');
  const showWhole = desk.getByRole('button', { name: copy.text.labelDeskWhole });
  const whole = await boxOf(picture);
  await slideFingers(frame, [
    { from: { left: 0.4, top: 0.4 }, to: { left: 0.2, top: 0.2 } },
    { from: { left: 0.6, top: 0.6 }, to: { left: 0.8, top: 0.8 } },
  ]);
  await settlePage(page);
  await expect(showWhole).toBeVisible();
  const near = await boxOf(picture);
  expect(near.width).toBeGreaterThan(whole.width * PINCHED_GROWTH);
  await slideFingers(frame, [{ from: { left: 0.3, top: 0.5 }, to: { left: 0.6, top: 0.5 } }]);
  await settlePage(page);
  const moved = await boxOf(picture);
  expect(moved.x).toBeGreaterThan(near.x);
  expect(moved.width).toBeCloseTo(near.width);
  await slideFingers(frame, [
    { from: { left: 0.1, top: 0.1 }, to: { left: 0.45, top: 0.45 } },
    { from: { left: 0.9, top: 0.9 }, to: { left: 0.55, top: 0.55 } },
  ]);
  await expect(showWhole).toBeHidden();
  await settlePage(page);
  const { width } = await boxOf(picture);
  expect(Math.abs(width - whole.width)).toBeLessThanOrEqual(EDGE_IN_PIXELS);
});

test('a finger that moves the picture frees it from its size @safari @touch', async ({ page }) => {
  await page.goto(KIT_PATH);
  const desk = await openDesk(page);
  const size = desk.locator('[data-part="label-desk-size"][data-mark="P"]');
  await size.click();
  await settlePage(page);
  await expect(size).toHaveAttribute('aria-pressed', 'true');
  await slideFingers(desk.locator('[data-part="label-desk-frame"]'), [
    { from: { left: 0.5, top: 0.8 }, to: { left: 0.5, top: 0.3 } },
  ]);
  await expect(desk.locator('[aria-pressed="true"]')).toHaveCount(0);
  const back = desk.getByRole('button', { name: copy.text.labelDeskWhole });
  await back.press('Enter');
  await expect(back).toBeHidden();
  await expect(size).toBeFocused();
});

test('no filter blurs the desk that a zoom enlarges, in the dark', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto(KIT_PATH);
  const desk = await openDesk(page);
  await expect(desk.getByRole('img')).toHaveCSS('filter', 'none');
  await expect(desk.locator('[data-part="label-desk-names"]')).toHaveCSS('filter', 'none');
});

test('the desk opens whole again', async ({ page }) => {
  await page.goto(KIT_PATH);
  const desk = await openDesk(page);
  await desk.locator('[data-part="label-desk-size"]').first().click();
  await page.keyboard.press('Escape');
  await expect(desk).toBeHidden();
  await openDesk(page);
  await expect(desk.locator('[aria-pressed="true"]')).toHaveCount(0);
  await expect(desk.getByRole('button', { name: copy.text.labelDeskWhole })).toBeHidden();
});

test('the keyboard keeps its place after the whole desk comes back', async ({ page }) => {
  await page.goto(KIT_PATH);
  const desk = await openDesk(page);
  const size = desk.locator('[data-part="label-desk-size"][data-mark="G"]');
  await size.press('Enter');
  await desk.getByRole('button', { name: copy.text.labelDeskWhole }).press('Enter');
  await expect(size).toBeFocused();
});

async function clickCenter(page: Page, part: Locator): Promise<void> {
  const { left, top } = centerOf(await boxOf(part));
  await page.mouse.click(left, top);
}
