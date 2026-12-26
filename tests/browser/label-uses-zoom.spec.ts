import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { schoolLabelPlaces } from '#source/desk-labels';
import { boxOf, centerOf, cursorAt } from '#tests/browser/helpers/boxes';
import { holdFingers, liftFingers, slideFingers } from '#tests/browser/helpers/fingers';
import { expectNear, expectNearMarks, KIT_PATH, openDesk } from '#tests/browser/helpers/label-uses';
import { settlePage } from '#tests/browser/helpers/motion';
import {
  desktopViewport,
  phoneViewport,
  sidewaysPhoneViewport,
} from '#tests/browser/helpers/viewports';

const CLOSING_COUNT = 2;
const closingFingers = [
  { from: { left: 0.3, top: 1.4 }, to: { left: 0.45, top: 0.7 } },
  { from: { left: 0.8, top: 0.1 }, to: { left: 0.55, top: 0.5 } },
];
const EDGE_IN_PIXELS = 1;
const PINCHED_GROWTH = 2;
const PRESS_IN_PIXELS = 24;
const SMALLEST_GROWTH = 1.1;
const WHEEL_IN_PIXELS = 100;
const marks = ['P', 'M', 'G'];

for (const viewport of [desktopViewport, phoneViewport]) {
  test(`each size enlarges its things and goes back at ${String(viewport.width)} pixels @safari @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto(KIT_PATH);
    const desk = await openDesk(page);
    await settlePage(page);
    const picture = desk.getByRole('img');
    const whole = await boxOf(picture);
    await expectNearMarks(page, desk, marks);
    await wholeButton(desk).click();
    await settlePage(page);
    await expectWholeDesk(desk);
    const { width } = await boxOf(picture);
    expect(Math.abs(width - whole.width)).toBeLessThanOrEqual(EDGE_IN_PIXELS);
  });
}

test('a phone on its side keeps the picture beside its sizes @no-tablet', async ({ page }) => {
  await page.setViewportSize(sidewaysPhoneViewport);
  await page.goto(KIT_PATH);
  const desk = await openDesk(page);
  await desk.locator('[data-part="label-uses-option"]').last().click();
  await settlePage(page);
  await expect(desk.locator('[data-part="label-uses-frame"]')).toBeInViewport({ ratio: 0.6 });
});

test('the chosen thing stays near when the phone turns @no-tablet', async ({ page }) => {
  await page.setViewportSize(phoneViewport);
  await page.goto(KIT_PATH);
  const desk = await openDesk(page);
  await settlePage(page);
  const frame = desk.locator('[data-part="label-uses-frame"]');
  for (const [index, { thing: name }] of schoolLabelPlaces.entries()) {
    await clickCenter(page, desk.locator('[data-part="label-uses-name"]').nth(index));
    await expect(desk.locator('[data-part="label-uses-thing"][data-near]')).toHaveAttribute(
      'data-thing',
      name,
    );
    for (const viewport of [sidewaysPhoneViewport, phoneViewport]) {
      await page.setViewportSize(viewport);
      await expect
        .poll(async () => {
          const { left, top } = centerOf(
            await boxOf(desk.locator('[data-part="label-uses-thing"][data-near]')),
          );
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
    await desk.getByRole('radio', { name: copy.text.labelUsesWhole }).click();
    await settlePage(page);
  }
});

for (const { path, place } of [
  { path: KIT_PATH, place: 'M' },
  { path: '/catalogo/adesivo-de-vinil', place: 'cup' },
  { path: '/catalogo/chaveiro', place: 'pencil-case' },
]) {
  test(`the mouse shows over a ball what it shows over its thing on ${path} @no-tablet`, async ({
    page,
  }) => {
    await page.goto(path);
    const desk = await openDesk(page);
    await settlePage(page);
    const pin = desk.locator(`[data-part="label-uses-pin"][data-mark="${place}"]`);
    const label = desk.locator(`[data-part="label-uses-name"][data-mark="${place}"]`).first();
    const cursors = async (): Promise<ReadonlyArray<string>> => [
      await cursorAt(page, centerOf(await boxOf(pin))),
      await cursorAt(page, centerOf(await boxOf(label))),
    ];
    expect(await cursors()).toStrictEqual(['zoom-in', 'zoom-in']);
    await clickCenter(page, label);
    await settlePage(page);
    expect(await cursors()).toStrictEqual(['zoom-out', 'zoom-out']);
  });
}

test('a mark on the picture enlarges its size, and a second touch goes back', async ({ page }) => {
  await page.goto(KIT_PATH);
  const desk = await openDesk(page);
  const size = desk.locator('[data-part="label-uses-option"][data-mark="M"]');
  const pin = desk.locator('[data-part="label-uses-pin"][data-mark="M"]');
  await pin.click();
  await expect(size).toBeChecked();
  await settlePage(page);
  await pin.click();
  await expect(size).not.toBeChecked();
});

test('the arrow keys go from one size to the next @safari', async ({ page }) => {
  await page.goto(KIT_PATH);
  const desk = await openDesk(page);
  await wholeButton(desk).focus();
  for (const mark of marks) {
    await page.keyboard.press('ArrowDown');
    await settlePage(page);
    await expectNear(desk, mark);
  }
  await page.keyboard.press('ArrowDown');
  await expectWholeDesk(desk);
});

test('a touch on a thing brings it near, and a second touch goes back', async ({ page }) => {
  await page.goto(KIT_PATH);
  const desk = await openDesk(page);
  await settlePage(page);
  const frame = await boxOf(desk.locator('[data-part="label-uses-frame"]'));
  const pressed = desk.locator(':checked');
  for (const [index, { mark, thing: name }] of schoolLabelPlaces.entries()) {
    const thing = desk.locator(`[data-thing="${name}"]`);
    const label = desk.locator('[data-part="label-uses-name"]').nth(index);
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
    await expectWholeDesk(desk);
  }
});

test('two fingers enlarge the picture, one moves it, and closing them goes back @safari @touch', async ({
  page,
}) => {
  const { desk, frame, picture, whole } = await openWholeDesk(page);
  await slideFingers(frame, [
    { from: { left: 0.4, top: 0.4 }, to: { left: 0.2, top: 0.2 } },
    { from: { left: 0.6, top: 0.6 }, to: { left: 0.8, top: 0.8 } },
  ]);
  await settlePage(page);
  await expect(desk.locator(':checked')).toHaveCount(0);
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
  await expectWholeDesk(desk);
  await settlePage(page);
  const { width } = await boxOf(picture);
  expect(Math.abs(width - whole.width)).toBeLessThanOrEqual(EDGE_IN_PIXELS);
});

for (const mark of marks) {
  test(`fingers that close with a thumb on a button go back from ${mark} with no jump @safari @touch`, async ({
    page,
  }) => {
    const { desk, frame, picture, whole } = await openWholeDesk(page);
    await desk.locator(`[data-part="label-uses-option"][data-mark="${mark}"]`).click();
    await settlePage(page);
    for (let attempt = 1; attempt <= CLOSING_COUNT; attempt += 1) {
      await holdFingers(frame, closingFingers, wholeButton(desk));
      await expectWholeDesk(desk);
      const held = await boxOf(picture);
      expect(held.y).toBeCloseTo(whole.y);
      expect(held.width).toBeCloseTo(whole.width);
      await liftFingers(wholeButton(desk));
      await settlePage(page);
      await expectWholeDesk(desk);
    }
  });
}

test('two fingers on the words below the picture leave it in its size @safari @touch', async ({
  page,
}) => {
  await page.goto(KIT_PATH);
  const desk = await openDesk(page);
  const size = desk.locator('[data-part="label-uses-option"][data-mark="P"]');
  await size.click();
  await settlePage(page);
  await slideFingers(desk.locator('[data-part="label-uses-options"]'), [
    { from: { left: 0.1, top: 0.1 }, to: { left: 0.45, top: 0.45 } },
    { from: { left: 0.9, top: 0.9 }, to: { left: 0.55, top: 0.55 } },
  ]);
  await expect(size).toBeChecked();
});

test('a finger that moves the picture frees it from its size @safari @touch', async ({ page }) => {
  await page.goto(KIT_PATH);
  const desk = await openDesk(page);
  const size = desk.locator('[data-part="label-uses-option"][data-mark="P"]');
  await size.click();
  await settlePage(page);
  await expect(size).toBeChecked();
  await slideFingers(desk.locator('[data-part="label-uses-frame"]'), [
    { from: { left: 0.5, top: 0.8 }, to: { left: 0.5, top: 0.3 } },
  ]);
  await expect(desk.locator(':checked')).toHaveCount(0);
  await wholeButton(desk).press('Space');
  await expectWholeDesk(desk);
});

test('no filter blurs the desk that a zoom enlarges, in the dark', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto(KIT_PATH);
  const desk = await openDesk(page);
  await expect(desk.getByRole('img')).toHaveCSS('filter', 'none');
  await expect(desk.locator('[data-part="label-uses-names"]')).toHaveCSS('filter', 'none');
});

test('the desk opens whole again', async ({ page }) => {
  await page.goto(KIT_PATH);
  const desk = await openDesk(page);
  await desk.locator('[data-part="label-uses-option"]').last().click();
  await page.keyboard.press('Escape');
  await expect(desk).toBeHidden();
  await openDesk(page);
  await expectWholeDesk(desk);
});

test('the mouse drags the enlarged picture to the next size and opens nothing @no-tablet', async ({
  page,
}) => {
  await page.setViewportSize(desktopViewport);
  await page.goto(KIT_PATH);
  const desk = await openDesk(page);
  await desk.locator('[data-part="label-uses-option"][data-mark="G"]').click();
  await settlePage(page);
  const pin = desk.locator('[data-part="label-uses-pin"][data-mark="P"]');
  const picture = desk.getByRole('img');
  const near = await boxOf(picture);
  const frame = await boxOf(desk.locator('[data-part="label-uses-frame"]'));
  const across = frame.x + PRESS_IN_PIXELS;
  await page.mouse.move(across, frame.y + PRESS_IN_PIXELS);
  await page.mouse.down();
  await page.mouse.move(across, frame.y + frame.height, { steps: 5 });
  await page.mouse.move(across, frame.y + near.height, { steps: 5 });
  await page.mouse.up();
  const moved = await boxOf(picture);
  expect(moved.y).toBeGreaterThan(near.y);
  expect(moved.width).toBeCloseTo(near.width);
  await expect(desk).toBeVisible();
  await expect(desk.locator(':checked')).toHaveCount(0);
  await pin.click();
  await expect(desk.locator('[data-part="label-uses-option"][data-mark="P"]')).toBeChecked();
});

test('a wheel that turns during a drag keeps its zoom @no-tablet', async ({ page }) => {
  await page.setViewportSize(desktopViewport);
  await page.goto(KIT_PATH);
  const desk = await openDesk(page);
  await desk.locator('[data-part="label-uses-option"][data-mark="G"]').click();
  await settlePage(page);
  const picture = desk.getByRole('img');
  const near = await boxOf(picture);
  const { left, top } = centerOf(await boxOf(desk.locator('[data-part="label-uses-frame"]')));
  await page.mouse.move(left, top);
  await page.mouse.down();
  await page.mouse.move(left, top + PRESS_IN_PIXELS, { steps: 3 });
  await page.keyboard.down('Control');
  await page.mouse.wheel(0, -WHEEL_IN_PIXELS);
  await page.keyboard.up('Control');
  await expect.poll(() => widthOf(picture)).toBeGreaterThan(near.width * PINCHED_GROWTH);
  const { width } = await boxOf(picture);
  await page.mouse.move(left, top);
  await page.mouse.up();
  await settlePage(page);
  expect(await widthOf(picture)).toBeCloseTo(width);
});

test('a mouse that barely moves still picks a thing @no-tablet', async ({ page }) => {
  await page.setViewportSize(desktopViewport);
  await page.goto(KIT_PATH);
  const desk = await openDesk(page);
  const size = desk.locator('[data-part="label-uses-option"][data-mark="M"]');
  await size.click();
  await settlePage(page);
  const { left, top } = centerOf(await boxOf(desk.locator('[data-thing="ruler"]')));
  await page.mouse.move(left, top);
  await page.mouse.down();
  await page.mouse.move(left + EDGE_IN_PIXELS, top + EDGE_IN_PIXELS);
  await page.mouse.up();
  await expect(desk).toHaveAttribute('data-zoom', 'ruler');
});

test('a wheel moves the enlarged picture, and with control it enlarges the desk @no-tablet', async ({
  page,
}) => {
  await page.setViewportSize(desktopViewport);
  await page.goto(KIT_PATH);
  const desk = await openDesk(page);
  await settlePage(page);
  const picture = desk.getByRole('img');
  const whole = await boxOf(picture);
  const { left, top } = centerOf(await boxOf(desk.locator('[data-part="label-uses-frame"]')));
  await page.mouse.move(left, top);
  await page.mouse.wheel(0, WHEEL_IN_PIXELS);
  await expectWholeDesk(desk);
  await page.keyboard.down('Control');
  await page.mouse.wheel(0, -WHEEL_IN_PIXELS);
  await page.keyboard.up('Control');
  await expect.poll(() => widthOf(picture)).toBeGreaterThan(whole.width * PINCHED_GROWTH);
  const near = await boxOf(picture);
  await page.mouse.wheel(WHEEL_IN_PIXELS, WHEEL_IN_PIXELS);
  await expect.poll(() => leftOf(picture)).toBeLessThan(near.x);
  await expect.poll(() => widthOf(picture)).toBeCloseTo(near.width);
  await page.keyboard.down('Control');
  await page.mouse.wheel(0, near.width);
  await page.keyboard.up('Control');
  await expectWholeDesk(desk);
});

async function clickCenter(page: Page, part: Locator): Promise<void> {
  const { left, top } = centerOf(await boxOf(part));
  await page.mouse.click(left, top);
}

async function expectWholeDesk(desk: Locator): Promise<void> {
  await expect(wholeButton(desk)).toBeChecked();
  await expect(desk.locator(':checked')).toHaveCount(1);
}

async function leftOf(part: Locator): Promise<number> {
  const box = await boxOf(part);
  return box.x;
}

async function openWholeDesk(page: Page): Promise<WholeDesk> {
  await page.goto(KIT_PATH);
  const desk = await openDesk(page);
  await settlePage(page);
  const frame = desk.locator('[data-part="label-uses-frame"]');
  const picture = desk.getByRole('img');
  return { desk, frame, picture, whole: await boxOf(picture) };
}

function wholeButton(desk: Locator): Locator {
  return desk.getByRole('radio', { name: copy.text.labelUsesWhole });
}

async function widthOf(part: Locator): Promise<number> {
  const { width } = await boxOf(part);
  return width;
}

type WholeDesk = {
  desk: Locator;
  frame: Locator;
  picture: Locator;
  whole: Awaited<ReturnType<typeof boxOf>>;
};
