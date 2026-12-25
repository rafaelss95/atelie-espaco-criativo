import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy, labelDeskNote } from '#source/copy';
import { deskLabels } from '#source/desk-labels';
import { boxOf, centerOf, horizontalOverflow, overlaps } from '#tests/browser/helpers/boxes';
import { slideFingers } from '#tests/browser/helpers/fingers';
import { settlePage } from '#tests/browser/helpers/motion';
import { expectNoteInCorner } from '#tests/browser/helpers/picture-note';
import {
  desktopViewport,
  narrowPhoneViewport,
  phoneViewport,
  sidewaysPhoneViewport,
  sizeName,
} from '#tests/browser/helpers/viewports';

const EDGE_IN_PIXELS = 1;
const PINCHED_GROWTH = 2;
const SMALLEST_GROWTH = 1.1;
const KIT_PATH = '/etiquetas/kit-basico';
const crowdedOrder = {
  name: 'Maria Eduarda Vasconcelos de Albuquerque',
  schoolClass: 'Educação Infantil Integral Tarde Turma B',
  theme: 'Superheróis e princesas da floresta encantada com coalas',
};
const marks = ['P', 'M', 'G'];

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

test('the title of the desk says how to enlarge', async ({ page }) => {
  await page.goto(KIT_PATH);
  await openDesk(page);
  const dialog = page.getByRole('dialog', { name: copy.text.labelUsesLink });
  await expect(dialog).toHaveAccessibleDescription(copy.text.labelDeskZoomHint);
  const hint = await boxOf(dialog.getByText(copy.text.labelDeskZoomHint));
  const title = await boxOf(dialog.getByRole('heading', { name: copy.text.labelUsesLink }));
  const frame = await boxOf(dialog.locator('[data-part="label-desk-frame"]'));
  expect(hint.y).toBeGreaterThanOrEqual(title.y + title.height);
  expect(hint.y + hint.height).toBeLessThan(frame.y);
});

test('the desk reads in the order of its sizes', async ({ page }) => {
  await page.goto(KIT_PATH);
  const desk = await openDesk(page);
  const sizes = desk.locator('[data-part="label-desk-size"]');
  await expect(sizes).toHaveText(marks.map((mark) => new RegExp(`^\\s*${mark}`, 'u')));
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
  { height: 640, width: 360 },
  { height: 553, width: 375 },
]) {
  test(`the desk fits a screen of ${sizeName(viewport)} with and without a name @safari @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto(KIT_PATH);
    const desk = await openDesk(page);
    const dialog = page.getByRole('dialog');
    await expect.poll(() => dialog.evaluate(hiddenRoom)).toBeLessThanOrEqual(0);
    await page.keyboard.press('Escape');
    await expect(desk).toBeHidden();
    await fillOrder(page, crowdedOrder);
    await openDesk(page);
    await expect(desk.getByText(labelDeskNote(crowdedOrder.theme))).toBeVisible();
    await expect.poll(() => dialog.evaluate(hiddenRoom)).toBeLessThanOrEqual(0);
    await settlePage(page);
    const note = await boxOf(desk.locator('[data-part="picture-note"]'));
    for (const label of await desk.locator('[data-part="label-desk-name"]').all()) {
      expect(overlaps(await boxOf(label), note)).toBe(false);
    }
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

async function clickCenter(page: Page, part: Locator): Promise<void> {
  const { left, top } = centerOf(await boxOf(part));
  await page.mouse.click(left, top);
}

async function expectLabels(desk: Locator, text: RegExp): Promise<void> {
  const labels = desk.locator('[data-part="label-desk-name"]');
  await expect(labels).toHaveText(Array.from({ length: 9 }, () => text));
}

async function fillOrder(page: Page, { name, schoolClass, theme = '' }: Order): Promise<void> {
  await page.locator('[name="person-name"]').fill(name);
  await page.locator('[name="person-class"]').fill(schoolClass);
  await page.locator('[name="label-theme"]').fill(theme);
}

function hiddenRoom(overlay: Element): number {
  return Math.max(
    overlay.scrollHeight - overlay.clientHeight,
    overlay.scrollWidth - overlay.clientWidth,
  );
}

async function openDesk(page: Page): Promise<Locator> {
  await page.getByRole('button', { name: copy.text.labelUsesLink }).click();
  const desk = page.locator('[data-part="label-desk"]');
  await expect(desk).toBeVisible();
  return desk;
}

type Order = { name: string; schoolClass: string; theme?: string };
