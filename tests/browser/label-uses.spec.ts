import { expect, test } from '@playwright/test';
import { copy, labelUsesNote } from '#source/copy';
import {
  boxesOf,
  boxOf,
  centerOf,
  horizontalOverflow,
  overlaps,
} from '#tests/browser/helpers/boxes';
import {
  crowdedOrder,
  deskViewports,
  expectLabels,
  expectOneHeight,
  expectSteadyLoading,
  fillOrder,
  hiddenRoom,
  KIT_PATH,
  openCrowdedDesk,
  openDesk,
} from '#tests/browser/helpers/label-uses';
import { lineCounts } from '#tests/browser/helpers/lines';
import { settlePage } from '#tests/browser/helpers/motion';
import { expectNoteInCorner } from '#tests/browser/helpers/picture-note';
import {
  desktopViewport,
  isPhone,
  narrowPhoneViewport,
  phoneViewport,
  sidewaysPhoneViewport,
  sizeName,
} from '#tests/browser/helpers/viewports';

const CENTER_TOLERANCE_IN_PIXELS = 3;
const LABEL_COUNT = 9;
const marks = ['P', 'M', 'G'];
const middleThings = ['marker', 'glue', 'book'];
const SMALLEST_PIN_IN_PIXELS = 25;
const THING_LINES = 2;

for (const slug of ['cartela-avulsa', 'cartela-avulsa-mista', 'kit-basico']) {
  test(`every label on the desk of ${slug} takes the name and the class of the order @safari`, async ({
    page,
  }) => {
    await page.goto(`/catalogo/${slug}`);
    await fillOrder(page, { name: 'Ana Clara', schoolClass: '2º B' });
    const desk = await openDesk(page);
    await expectLabels(desk, LABEL_COUNT, /^Ana ?Clara2º B$/u);
    await expect(desk.locator('[data-part="label-uses-name-hint"]')).toBeHidden();
  });
}

test('the labels wait for the order with the words of its fields', async ({ page }) => {
  await page.goto(KIT_PATH);
  const desk = await openDesk(page);
  await expectLabels(desk, LABEL_COUNT, /^NomeTurma$/u);
  await expect(desk.getByText(copy.text.labelUsesNameHint)).toBeVisible();
  await expect(desk.locator('[data-part="label-uses-note"]')).toBeHidden();
});

test('the title of the desk says how to enlarge', async ({ page }, information) => {
  await page.goto(KIT_PATH);
  await openDesk(page);
  const words = isPhone(information) ? copy.text.labelUsesTouchHint : copy.text.labelUsesZoomHint;
  const dialog = page.getByRole('dialog', { name: copy.text.labelUsesLink });
  await expect(dialog).toHaveAccessibleDescription(words);
  const hint = await boxOf(dialog.getByText(words).filter({ visible: true }));
  const title = await boxOf(dialog.getByRole('heading', { name: copy.text.labelUsesLink }));
  const frame = await boxOf(dialog.locator('[data-part="label-uses-frame"]'));
  expect(hint.y).toBeGreaterThanOrEqual(title.y + title.height);
  expect(hint.y + hint.height).toBeLessThan(frame.y);
});

for (const viewport of [narrowPhoneViewport, { height: 882, width: 344 }, phoneViewport]) {
  test(`the title of the desk says how to enlarge in one line at ${String(viewport.width)} pixels @touch`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto(KIT_PATH);
    await openDesk(page);
    const dialog = page.getByRole('dialog', { name: copy.text.labelUsesLink });
    const hint = dialog.getByText(copy.text.labelUsesTouchHint).filter({ visible: true });
    expect(await lineCounts(hint)).toStrictEqual([1]);
  });
}

test('the desk reads in the order of its sizes', async ({ page }) => {
  await page.goto(KIT_PATH);
  const desk = await openDesk(page);
  const sizes = desk.locator('[data-part="label-uses-option"]');
  const names = [copy.text.labelUsesWhole, ...marks];
  await expect(sizes).toHaveCount(names.length);
  for (const [index, name] of names.entries()) {
    await expect(sizes.nth(index)).toHaveAccessibleName(new RegExp(`^${name}`, 'u'));
  }
  await expect(sizes.first()).toBeChecked();
  const pins = desk.locator('[data-part="label-uses-pin"]');
  const [small, medium, large] = await Promise.all(
    marks.map((mark) => boxOf(pins.filter({ hasText: mark }))),
  );
  expect(Number(small?.y)).toBeLessThan(Number(medium?.y));
  expect(Number(medium?.y)).toBeLessThan(Number(large?.y));
});

for (const viewport of deskViewports) {
  test(`the desk keeps one height without scrolling on a screen of ${sizeName(viewport)} @safari @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await expectOneHeight(page, KIT_PATH);
  });
}

for (const viewport of [desktopViewport, phoneViewport, narrowPhoneViewport]) {
  test(`each mark is in the middle of the middle thing of its size and covers no name at ${String(viewport.width)} pixels @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    const desk = await openCrowdedDesk(page, KIT_PATH);
    const names = await boxesOf(desk.locator('[data-part="label-uses-name"]'));
    for (const [index, thing] of middleThings.entries()) {
      const pin = await boxOf(
        desk.locator(`[data-part="label-uses-pin"][data-mark="${marks[index]}"]`),
      );
      const middle = await boxOf(desk.locator(`[data-thing="${thing}"]`));
      expect(Math.abs(centerOf(pin).left - centerOf(middle).left)).toBeLessThan(
        CENTER_TOLERANCE_IN_PIXELS,
      );
      expect(pin.width).toBeGreaterThanOrEqual(SMALLEST_PIN_IN_PIXELS);
      expect(names.filter((name) => overlaps(name, pin))).toStrictEqual([]);
    }
  });
}

test('every size tells its things in one line on a computer @no-tablet', async ({ page }) => {
  await page.setViewportSize(desktopViewport);
  await page.goto(KIT_PATH);
  const desk = await openDesk(page);
  const things = desk.locator('[data-part="label-uses-things"]');
  expect(new Set(await lineCounts(things))).toStrictEqual(new Set([1]));
});

for (const viewport of [phoneViewport, sidewaysPhoneViewport, { height: 882, width: 344 }]) {
  test(`every size tells its things in two lines at ${String(viewport.width)} pixels @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto(KIT_PATH);
    const desk = await openDesk(page);
    const things = desk.locator('[data-part="label-uses-things"]');
    expect(new Set(await lineCounts(things))).toStrictEqual(new Set([THING_LINES]));
  });
}

test('each size says its things on a low screen too @no-tablet', async ({ page }) => {
  await page.setViewportSize({ height: 553, width: 375 });
  await page.goto(KIT_PATH);
  const desk = await openDesk(page);
  for (const things of [
    copy.text.labelSizeSmallThings,
    copy.text.labelSizeMediumThings,
    copy.text.labelSizeLargeThings,
  ]) {
    await expect(desk.getByRole('radio', { name: things })).toBeVisible();
  }
});

for (const viewport of [desktopViewport, phoneViewport, sidewaysPhoneViewport]) {
  test(`the desk says that its picture loads and keeps its height at ${String(viewport.width)} pixels @safari @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await expectSteadyLoading(page, KIT_PATH);
  });
}

test('the desk follows the order each time it opens', async ({ page }) => {
  await page.goto(KIT_PATH);
  await fillOrder(page, { name: 'Ana', schoolClass: '', theme: 'Sereia' });
  const desk = await openDesk(page);
  await expectLabels(desk, LABEL_COUNT, /^Ana$/u);
  await expect(desk.getByText(labelUsesNote('Sereia'))).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(desk).toBeHidden();
  await fillOrder(page, { name: '', schoolClass: 'Jardim', theme: '' });
  await openDesk(page);
  await expectLabels(desk, LABEL_COUNT, /^NomeJardim$/u);
  await expect(desk.getByText(copy.text.labelUsesNameHint)).toBeVisible();
  await expect(desk.locator('[data-part="label-uses-note"]')).toBeHidden();
});

test('a name with marks of a page stays a text', async ({ page }) => {
  await page.goto(KIT_PATH);
  await fillOrder(page, { name: '<b>Ana</b>', schoolClass: '' });
  const desk = await openDesk(page);
  await expectLabels(desk, LABEL_COUNT, /^<b>Ana<\/b>$/u);
});

for (const viewport of [desktopViewport, phoneViewport, narrowPhoneViewport]) {
  test(`a long order stays on its labels at ${String(viewport.width)} pixels @safari @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto(KIT_PATH);
    await fillOrder(page, { ...crowdedOrder, theme: 'Superheróis'.repeat(marks.length) });
    const desk = await openDesk(page);
    await settlePage(page);
    const dialog = page.getByRole('dialog');
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);
    expect(await hiddenRoom(dialog)).toBeLessThanOrEqual(0);
    const picture = await boxOf(desk.getByRole('img'));
    for (const label of await desk.locator('[data-part="label-uses-name"]').all()) {
      const { width } = await boxOf(label);
      expect(width).toBeLessThan(picture.width / marks.length);
    }
  });
}

for (const viewport of [desktopViewport, phoneViewport, narrowPhoneViewport]) {
  test(`the desk says that it is illustrative at ${String(viewport.width)} pixels @safari @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto(KIT_PATH);
    const desk = await openDesk(page);
    await settlePage(page);
    await expectNoteInCorner(desk.locator('[data-part="picture-note"]'));
  });
}
