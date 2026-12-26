import type { Locator, Page } from '@playwright/test';
import { expect } from '@playwright/test';
import { copy, labelDeskNote } from '#source/copy';
import { boxesOf, boxOf, overlaps } from '#tests/browser/helpers/boxes';
import { holdPictures } from '#tests/browser/helpers/hold-pictures';
import { lineCounts } from '#tests/browser/helpers/lines';
import { settlePage } from '#tests/browser/helpers/motion';
import { desktopViewport } from '#tests/browser/helpers/viewports';

export const KIT_PATH = '/catalogo/kit-basico';
export const crowdedOrder = {
  name: 'Maria Eduarda Vasconcelos de Albuquerque',
  schoolClass: 'Educação Infantil Integral Tarde Turma B',
  theme: 'Superheróis e princesas da floresta encantada com coalas',
};
export const deskViewports = [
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
  { height: 350, width: 640 },
  { height: 580, width: 600 },
];
const SMALLEST_GROWTH = 1.1;
const shortOrder = { name: 'Ana', schoolClass: '2º B', theme: 'Sereia' };
const widestNoteOrder = { name: 'Ana', schoolClass: '2º B', theme: 'Patrulha Canina' };

export async function expectLabels(desk: Locator, count: number, text: RegExp): Promise<void> {
  const labels = desk.locator('[data-part="label-desk-name"]');
  await expect(labels).toHaveText(Array.from({ length: count }, () => text));
}

export async function expectNear(desk: Locator, mark: string): Promise<void> {
  await expect(desk.locator('[aria-pressed="true"]')).toHaveCount(1);
  await expect(desk.locator('[aria-pressed="true"]')).toHaveAttribute('data-mark', mark);
  const frame = await boxOf(desk.locator('[data-part="label-desk-frame"]'));
  const { width } = await boxOf(desk.getByRole('img'));
  expect(width).toBeGreaterThan(frame.width * SMALLEST_GROWTH);
  const labels = desk.locator(`[data-part="label-desk-name"][data-mark="${mark}"]`);
  for (const label of await labels.all()) {
    const box = await boxOf(label);
    expect(box.x).toBeGreaterThanOrEqual(frame.x);
    expect(box.x + box.width).toBeLessThanOrEqual(frame.x + frame.width);
    expect(box.y).toBeGreaterThanOrEqual(frame.y);
    expect(box.y + box.height).toBeLessThanOrEqual(frame.y + frame.height);
  }
}

export async function expectNearMarks(
  page: Page,
  desk: Locator,
  marks: ReadonlyArray<string>,
): Promise<void> {
  for (const mark of marks) {
    await desk.locator(`[data-part="label-desk-size"][data-mark="${mark}"]`).click();
    await settlePage(page);
    await expectNear(desk, mark);
  }
}

export async function expectNamesAlone(desk: Locator, names: ReadonlyArray<string>): Promise<void> {
  const buttons = desk.locator('[data-part="label-desk-size"]');
  await expect(buttons).toHaveText([...names]);
  const lines = await lineCounts(buttons.locator('strong'));
  expect(new Set(lines)).toStrictEqual(new Set([1]));
  const boxes = await boxesOf(buttons);
  const heights = new Set(boxes.map(({ height }) => Math.round(height)));
  expect(heights.size).toBe(1);
}

export async function expectOneHeight(page: Page, path: string): Promise<void> {
  await page.goto(path);
  const desk = await openDesk(page);
  const dialog = page.getByRole('dialog');
  await settlePage(page);
  const { height } = await boxOf(dialog);
  expect(await hiddenRoom(dialog)).toBeLessThanOrEqual(0);
  for (const order of [shortOrder, widestNoteOrder, crowdedOrder]) {
    await page.keyboard.press('Escape');
    await expect(desk).toBeHidden();
    await fillOrder(page, order);
    await openDesk(page);
    await expect(desk.getByText(labelDeskNote(order.theme))).toBeVisible();
    await settlePage(page);
    const filled = await boxOf(dialog);
    expect(filled.height).toBeCloseTo(height);
    expect(await hiddenRoom(dialog)).toBeLessThanOrEqual(0);
  }
  const note = await boxOf(desk.locator('[data-part="picture-note"]'));
  for (const label of await desk.locator('[data-part="label-desk-name"]').all()) {
    expect(overlaps(await boxOf(label), note)).toBe(false);
  }
  for (const size of await desk.locator('[data-part="label-desk-size"]').all()) {
    const button = await boxOf(size);
    const measure = await boxOf(size.locator('strong'));
    expect(measure.x).toBeGreaterThan(button.x);
    expect(measure.x + measure.width).toBeLessThan(button.x + button.width);
  }
}

export async function expectSteadyLoading(
  page: Page,
  path: string,
  open: DeskOpening = openDesk,
): Promise<void> {
  await page.goto(path);
  const allow = await holdPictures(page);
  const desk = await open(page);
  const dialog = page.getByRole('dialog');
  const words = desk.getByText(copy.text.pictureLoading);
  await expect(words).toBeVisible();
  await settlePage(page);
  const waiting = await boxOf(dialog);
  allow();
  await expect(words).toBeHidden();
  await settlePage(page);
  expect(await boxOf(dialog)).toStrictEqual(waiting);
}

export async function fillOrder(
  page: Page,
  { name, schoolClass, theme = '' }: Order,
): Promise<void> {
  await page.locator('[name="person-name"]').fill(name);
  await page.locator('[name="person-class"]').fill(schoolClass);
  await page.locator('[name="label-theme"]').fill(theme);
}

export function hiddenRoom(part: Locator): Promise<number> {
  return part.evaluate((element) =>
    Math.max(
      element.scrollHeight - element.clientHeight,
      element.scrollWidth - element.clientWidth,
    ),
  );
}

export async function openDesk(page: Page): Promise<Locator> {
  await page.getByRole('button', { name: copy.text.labelUsesLink }).click();
  const desk = page.locator('[data-part="label-desk"]');
  await expect(desk).toBeVisible();
  return desk;
}

type DeskOpening = (page: Page) => Promise<Locator>;

type Order = { name: string; schoolClass: string; theme?: string };
