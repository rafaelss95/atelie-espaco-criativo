import type { Locator } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy, labelDeskNote } from '#source/copy';
import {
  boxesOf,
  boxOf,
  centerOf,
  horizontalOverflow,
  overlaps,
} from '#tests/browser/helpers/boxes';
import { holdPictures } from '#tests/browser/helpers/hold-pictures';
import { fillOrder, KIT_PATH, openDesk } from '#tests/browser/helpers/label-desk';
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
const crowdedOrder = {
  name: 'Maria Eduarda Vasconcelos de Albuquerque',
  schoolClass: 'Educação Infantil Integral Tarde Turma B',
  theme: 'Superheróis e princesas da floresta encantada com coalas',
};
const marks = ['P', 'M', 'G'];
const middleThings = ['marker', 'glue', 'book'];
const shortOrder = { name: 'Ana', schoolClass: '2º B', theme: 'Sereia' };
const widestNoteOrder = { name: 'Ana', schoolClass: '2º B', theme: 'Patrulha Canina' };
const SMALLEST_PIN_IN_PIXELS = 25;
const THING_LINES = 2;

for (const slug of ['cartela-avulsa', 'cartela-avulsa-mista', 'kit-basico']) {
  test(`every label on the desk of ${slug} takes the name and the class of the order @safari`, async ({
    page,
  }) => {
    await page.goto(`/etiquetas/${slug}`);
    await fillOrder(page, { name: 'Ana Clara', schoolClass: '2º B' });
    const desk = await openDesk(page);
    await expectLabels(desk, /^Ana ?Clara2º B$/u);
    await expect(desk.locator('[data-part="label-desk-name-hint"]')).toBeHidden();
  });
}

test('the labels wait for the order with the words of its fields', async ({ page }) => {
  await page.goto(KIT_PATH);
  const desk = await openDesk(page);
  await expectLabels(desk, /^NomeTurma$/u);
  await expect(desk.getByText(copy.text.labelDeskNameHint)).toBeVisible();
  await expect(desk.locator('[data-part="label-desk-note"]')).toBeHidden();
});

test('the title of the desk says how to enlarge', async ({ page }, information) => {
  await page.goto(KIT_PATH);
  await openDesk(page);
  const words = isPhone(information) ? copy.text.labelDeskTouchHint : copy.text.labelDeskZoomHint;
  const dialog = page.getByRole('dialog', { name: copy.text.labelUsesLink });
  await expect(dialog).toHaveAccessibleDescription(words);
  const hint = await boxOf(dialog.getByText(words).filter({ visible: true }));
  const title = await boxOf(dialog.getByRole('heading', { name: copy.text.labelUsesLink }));
  const frame = await boxOf(dialog.locator('[data-part="label-desk-frame"]'));
  expect(hint.y).toBeGreaterThanOrEqual(title.y + title.height);
  expect(hint.y + hint.height).toBeLessThan(frame.y);
});

test('the desk reads in the order of its sizes', async ({ page }) => {
  await page.goto(KIT_PATH);
  const desk = await openDesk(page);
  const sizes = desk.locator('[data-part="label-desk-size"]');
  await expect(sizes).toHaveText(
    [copy.text.labelDeskWhole, ...marks].map((words) => new RegExp(`^\\s*${words}`, 'u')),
  );
  await expect(sizes.first()).toHaveAttribute('aria-pressed', 'true');
  const pins = desk.locator('[data-part="label-desk-pin"]');
  const [small, medium, large] = await Promise.all(
    marks.map((mark) => boxOf(pins.filter({ hasText: mark }))),
  );
  expect(Number(small?.y)).toBeLessThan(Number(medium?.y));
  expect(Number(medium?.y)).toBeLessThan(Number(large?.y));
});

for (const viewport of [
  desktopViewport,
  { height: 771, width: 440 },
  { height: 664, width: 390 },
  { height: 660, width: 440 },
  { height: 640, width: 360 },
  { height: 553, width: 375 },
  { height: 568, width: 320 },
  { height: 342, width: 750 },
  { height: 331, width: 667 },
  { height: 335, width: 640 },
  { height: 341, width: 667 },
  { height: 304, width: 640 },
  { height: 600, width: 712 },
  { height: 667, width: 640 },
]) {
  test(`the desk keeps one height without scrolling on a screen of ${sizeName(viewport)} @safari @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto(KIT_PATH);
    const desk = await openDesk(page);
    const dialog = page.getByRole('dialog');
    await settlePage(page);
    const { height } = await boxOf(dialog);
    expect(await dialog.evaluate(hiddenRoom)).toBeLessThanOrEqual(0);
    for (const order of [shortOrder, widestNoteOrder, crowdedOrder]) {
      await page.keyboard.press('Escape');
      await expect(desk).toBeHidden();
      await fillOrder(page, order);
      await openDesk(page);
      await expect(desk.getByText(labelDeskNote(order.theme))).toBeVisible();
      await settlePage(page);
      const filled = await boxOf(dialog);
      expect(filled.height).toBeCloseTo(height);
      expect(await dialog.evaluate(hiddenRoom)).toBeLessThanOrEqual(0);
    }
    const note = await boxOf(desk.locator('[data-part="picture-note"]'));
    for (const label of await desk.locator('[data-part="label-desk-name"]').all()) {
      expect(overlaps(await boxOf(label), note)).toBe(false);
    }
    for (const size of await desk.locator('[data-part="label-desk-size"]').all()) {
      const button = await boxOf(size);
      const measure = await boxOf(size.locator('strong'));
      expect(measure.x + measure.width).toBeLessThan(button.x + button.width);
    }
  });
}

for (const viewport of [desktopViewport, phoneViewport, narrowPhoneViewport]) {
  test(`each mark is in the middle of the middle thing of its size and covers no name at ${String(viewport.width)} pixels @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto(KIT_PATH);
    await fillOrder(page, crowdedOrder);
    const desk = await openDesk(page);
    await settlePage(page);
    const names = await boxesOf(desk.locator('[data-part="label-desk-name"]'));
    for (const [index, thing] of middleThings.entries()) {
      const pin = await boxOf(
        desk.locator(`[data-part="label-desk-pin"][data-mark="${marks[index]}"]`),
      );
      const middle = await boxOf(desk.locator(`[data-thing="${thing}"]`));
      expect(Math.abs(centerOf(pin).left - centerOf(middle).left)).toBeLessThan(
        CENTER_TOLERANCE_IN_PIXELS,
      );
      expect(pin.width).toBeGreaterThanOrEqual(SMALLEST_PIN_IN_PIXELS);
      expect(names.filter((name) => overlaps(name, pin))).toEqual([]);
    }
  });
}

for (const viewport of [
  desktopViewport,
  phoneViewport,
  sidewaysPhoneViewport,
  { height: 882, width: 344 },
]) {
  test(`every size tells its things in two lines at ${String(viewport.width)} pixels @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto(KIT_PATH);
    const desk = await openDesk(page);
    const things = desk.locator('[data-part="label-desk-things"]');
    expect(new Set(await lineCounts(things))).toEqual(new Set([THING_LINES]));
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
    await expect(desk.getByRole('button', { name: things })).toBeVisible();
  }
});

for (const viewport of [desktopViewport, phoneViewport, sidewaysPhoneViewport]) {
  test(`the desk says that its picture loads and keeps its height at ${String(viewport.width)} pixels @safari @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto(KIT_PATH);
    const allow = await holdPictures(page);
    const desk = await openDesk(page);
    const dialog = page.getByRole('dialog');
    const words = desk.getByText(copy.text.pictureLoading);
    await expect(words).toBeVisible();
    await settlePage(page);
    const waiting = await boxOf(dialog);
    allow();
    await expect(words).toBeHidden();
    await settlePage(page);
    expect(await boxOf(dialog)).toStrictEqual(waiting);
  });
}

test('the desk follows the order each time it opens', async ({ page }) => {
  await page.goto(KIT_PATH);
  await fillOrder(page, { name: 'Ana', schoolClass: '', theme: 'Sereia' });
  const desk = await openDesk(page);
  await expectLabels(desk, /^Ana$/u);
  await expect(desk.getByText(labelDeskNote('Sereia'))).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(desk).toBeHidden();
  await fillOrder(page, { name: '', schoolClass: 'Jardim', theme: '' });
  await openDesk(page);
  await expectLabels(desk, /^NomeJardim$/u);
  await expect(desk.getByText(copy.text.labelDeskNameHint)).toBeVisible();
  await expect(desk.locator('[data-part="label-desk-note"]')).toBeHidden();
});

test('a name with marks of a page stays a text', async ({ page }) => {
  await page.goto(KIT_PATH);
  await fillOrder(page, { name: '<b>Ana</b>', schoolClass: '' });
  const desk = await openDesk(page);
  await expectLabels(desk, /^<b>Ana<\/b>$/u);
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
    const overlay = page.getByRole('dialog');
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);
    expect(await overlay.evaluate(hiddenRoom)).toBeLessThanOrEqual(0);
    const picture = await boxOf(desk.getByRole('img'));
    for (const label of await desk.locator('[data-part="label-desk-name"]').all()) {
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

async function expectLabels(desk: Locator, text: RegExp): Promise<void> {
  const labels = desk.locator('[data-part="label-desk-name"]');
  await expect(labels).toHaveText(Array.from({ length: 9 }, () => text));
}

function hiddenRoom(overlay: Element): number {
  return Math.max(
    overlay.scrollHeight - overlay.clientHeight,
    overlay.scrollWidth - overlay.clientWidth,
  );
}
