import type { Page, ViewportSize } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy, studentPrice } from '#source/copy';
import { boxesOf, boxOf, centerOf } from '#tests/browser/helpers/boxes';
import { openStudentCheckbox } from '#tests/browser/helpers/student-checkbox';
import {
  desktopViewport,
  laptopViewport,
  phoneViewport,
  tabletViewport,
} from '#tests/browser/helpers/viewports';

const KEYCHAIN_PATH = '/catalogo/chaveiro';
const KIT_PATH = '/catalogo/kit-basico';
const LABEL_COUNT = 2;
const LOOSE_LABEL = '[data-part="label-with-student"]';
const MIDDLE_IN_PIXELS = 2;
const ROOM_IN_PIXELS = 12;
const SHEET_PATH = '/catalogo/cartela-avulsa';
const STICKER_PATH = '/catalogo/adesivo-de-vinil';
const WIDER_SHARE = 1.25;
const columnPaths = [KEYCHAIN_PATH, STICKER_PATH];
const totalPaths = [KIT_PATH, SHEET_PATH];
const everyPath = [columnPaths, totalPaths].flat();

for (const { paths, viewport } of [
  { paths: totalPaths, viewport: desktopViewport },
  { paths: everyPath, viewport: laptopViewport },
  { paths: everyPath, viewport: tabletViewport },
]) {
  test(`the extra looks the same in every item at ${String(viewport.width)} pixels @no-tablet`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const path of paths) {
      const extra = await openStudentCheckbox(page, viewport, path);
      const card = await boxOf(extra);
      const name = await boxOf(extra.getByText(copy.text.studentAdd));
      const price = await boxOf(extra.getByText(studentPrice('R$ 28,00')));
      const box = await boxOf(extra.locator('[data-part="checkbox-box"]'));
      const labelsBox = await boxOf(extra.getByRole('img'));
      expect(name.x + name.width, path).toBeLessThan(price.x);
      expect(price.x + price.width, path).toBeLessThan(box.x);
      for (const part of [name, price]) {
        expect(Math.abs(centerOf(part).top - centerOf(box).top), path).toBeLessThan(
          MIDDLE_IN_PIXELS,
        );
      }
      expect(box.y + box.height, path).toBeLessThan(labelsBox.y);
      expect(card.x + card.width - labelsBox.x - labelsBox.width, path).toBeCloseTo(
        ROOM_IN_PIXELS,
        0,
      );
      expect(card.y + card.height - labelsBox.y - labelsBox.height, path).toBeCloseTo(
        ROOM_IN_PIXELS,
        0,
      );
    }
  });

  test(`the box of the extra has the same room around it in every item at ${String(viewport.width)} pixels @no-tablet`, async ({
    page,
  }) => {
    for (const path of paths) {
      const room = await boxRoom(page, viewport, path);
      expect(room.above, path).toBeCloseTo(ROOM_IN_PIXELS, 0);
      expect(room.below, path).toBeCloseTo(ROOM_IN_PIXELS, 0);
      expect(room.beside, path).toBeCloseTo(ROOM_IN_PIXELS, 0);
    }
  });

  test(`the words of the extra stand in the middle of its labels at ${String(viewport.width)} pixels @no-tablet`, async ({
    page,
  }) => {
    for (const path of paths) {
      const extra = await openStudentCheckbox(page, viewport, path);
      const detail = await boxOf(extra.getByText(copy.text.studentDetail));
      const labelsBox = await boxOf(extra.getByRole('img'));
      expect(Math.abs(centerOf(detail).top - centerOf(labelsBox).top), path).toBeLessThan(
        MIDDLE_IN_PIXELS,
      );
    }
  });
}

test('the extra keeps the room of the name of the item on a wide screen @no-tablet', async ({
  page,
}) => {
  for (const path of everyPath) {
    const extra = await openStudentCheckbox(page, desktopViewport, path);
    const card = await boxOf(page.locator('[data-part="item-page-card"]'));
    const column = await boxOf(extra);
    const name = await boxOf(extra.getByText(copy.text.studentAdd));
    const title = await boxOf(page.getByRole('heading', { level: 1 }));
    expect(name.x - column.x, path).toBeCloseTo(title.x - card.x, 0);
  }
});

for (const viewport of [laptopViewport, tabletViewport, phoneViewport]) {
  test(`the extra starts in line with the name of the item at ${String(viewport.width)} pixels @no-tablet`, async ({
    page,
  }) => {
    for (const path of everyPath) {
      const extra = await openStudentCheckbox(page, viewport, path);
      const name = await boxOf(extra.getByText(copy.text.studentAdd));
      const title = await boxOf(page.getByRole('heading', { level: 1 }));
      expect(name.x, path).toBeCloseTo(title.x, 0);
    }
  });
}

test('the labels of the extra are wider where the extra has the whole column @no-tablet', async ({
  page,
}) => {
  const aboveTotal = await openStudentCheckbox(page, desktopViewport, SHEET_PATH);
  const { width: narrowWidth } = await boxOf(aboveTotal.getByRole('img'));
  for (const path of columnPaths) {
    const extra = await openStudentCheckbox(page, laptopViewport, path);
    const { width } = await boxOf(extra.getByRole('img'));
    expect(width, path).toBeGreaterThan(narrowWidth * WIDER_SHARE);
  }
});

test('the box of the extra keeps its corner in every item on a wide screen @no-tablet', async ({
  page,
}) => {
  const { above, beside } = await boxRoom(page, desktopViewport, SHEET_PATH);
  for (const path of columnPaths) {
    const room = await boxRoom(page, desktopViewport, path);
    expect(room.above, path).toBeCloseTo(above, 0);
    expect(room.beside, path).toBeCloseTo(beside, 0);
  }
});

test('the extra fills the column of the choices of the sticker and of the keychain on a wide screen @no-tablet', async ({
  page,
}) => {
  const aboveTotal = await openStudentCheckbox(page, desktopViewport, KIT_PATH);
  const narrow = await boxOf(aboveTotal);
  const kit = await boxOf(page.locator('[data-part="item-page-card"]'));
  for (const path of columnPaths) {
    const extra = await openStudentCheckbox(page, desktopViewport, path);
    const card = await boxOf(page.locator('[data-part="item-page-card"]'));
    const box = await boxOf(extra);
    expect(card.height, path).toBeCloseTo(kit.height, -1);
    expect(box.height, path).toBeGreaterThan(narrow.height * WIDER_SHARE);
    expect([box.x, box.width], path).toEqual([narrow.x, narrow.width]);
  }
});

test('the labels of the extra lie whole and clear of its words on a wide screen @no-tablet', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const path of columnPaths) {
    const extra = await openStudentCheckbox(page, desktopViewport, path);
    const card = await boxOf(extra);
    const detail = await boxOf(extra.getByText(copy.text.studentDetail));
    const loose = await boxesOf(extra.locator(LOOSE_LABEL));
    expect(loose, path).toHaveLength(LABEL_COUNT);
    for (const label of loose) {
      expect(label.x, path).toBeGreaterThan(card.x);
      expect(label.x + label.width, path).toBeLessThan(card.x + card.width);
      expect(label.y, path).toBeGreaterThan(detail.y + detail.height);
      expect(label.y + label.height, path).toBeLessThan(card.y + card.height);
    }
  }
});

async function boxRoom(page: Page, viewport: ViewportSize, path: string): Promise<BoxRoom> {
  const extra = await openStudentCheckbox(page, viewport, path);
  const card = await boxOf(extra);
  const box = await boxOf(extra.locator('[data-part="checkbox-box"]'));
  const labelsBox = await boxOf(extra.getByRole('img'));
  return {
    above: box.y - card.y,
    below: labelsBox.y - box.y - box.height,
    beside: card.x + card.width - box.x - box.width,
  };
}

type BoxRoom = { above: number; below: number; beside: number };
