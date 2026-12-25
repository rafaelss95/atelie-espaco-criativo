import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy, labelDeskNote, labelSizeTitle } from '#source/copy';
import { boxOf, centerOf, cursorAt } from '#tests/browser/helpers/boxes';
import { isPictureDrawn } from '#tests/browser/helpers/hold-pictures';
import {
  deskViewports,
  expectLabels,
  expectNear,
  expectSteadyLoading,
  hiddenRoom,
} from '#tests/browser/helpers/label-desk';
import { settlePage } from '#tests/browser/helpers/motion';
import {
  desktopViewport,
  narrowPhoneViewport,
  phoneViewport,
  sidewaysPhoneViewport,
  sizeName,
  tabletViewport,
} from '#tests/browser/helpers/viewports';

const LABEL_COUNT = 9;
const labelSizes = [
  { mark: 'P', measure: '2x5 cm', use: copy.text.labelSizeSmallUse },
  { mark: 'M', measure: '3x5 cm', use: copy.text.labelSizeMediumUse },
  { mark: 'G', measure: '6x8 cm', use: copy.text.labelSizeLargeUse },
] as const;
const [smallSize, mediumSize] = labelSizes;

for (const viewport of [
  desktopViewport,
  narrowPhoneViewport,
  phoneViewport,
  sidewaysPhoneViewport,
  tabletViewport,
]) {
  test(`every size opens the desk near its things at ${String(viewport.width)} pixels @safari @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto('/');
    for (const size of labelSizes) {
      await openerOf(page, size).click();
      await settlePage(page);
      await expectNear(deskOf(page), size.mark);
      await closeDesk(page);
    }
  });
}

for (const viewport of deskViewports) {
  test(`the desk of the home page keeps one height without scrolling on a screen of ${sizeName(viewport)} @safari @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto('/');
    const dialog = page.getByRole('dialog');
    const heights: number[] = [];
    for (const size of labelSizes) {
      await openerOf(page, size).click();
      await settlePage(page);
      const { height } = await boxOf(dialog);
      heights.push(height);
      expect(await hiddenRoom(dialog)).toBeLessThanOrEqual(0);
      await closeDesk(page);
    }
    expect(new Set(heights).size).toBe(1);
  });
}

for (const viewport of [desktopViewport, phoneViewport]) {
  test(`the desk of the home page keeps its height while its picture loads at ${String(viewport.width)} pixels @safari @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await expectSteadyLoading(page, '/', openMedium);
  });
}

test('the picture of the desk loads only after a touch on a size', async ({ page }) => {
  await page.goto('/');
  await openerOf(page, mediumSize).scrollIntoViewIfNeeded();
  await settlePage(page);
  const picture = deskOf(page).locator('img');
  expect(await isPictureDrawn(picture)).toBe(false);
  await openMedium(page);
  await expect.poll(() => isPictureDrawn(picture)).toBe(true);
});

test('the desk of the home page has the words of the empty fields and asks for no name', async ({
  page,
}) => {
  await page.goto('/');
  const desk = await openMedium(page);
  await expectLabels(desk, LABEL_COUNT, /^NomeTurma$/u);
  await expect(desk.getByText(labelDeskNote(''))).toBeVisible();
  await expect(desk.getByText(copy.text.labelDeskNameHint)).toHaveCount(0);
});

test('the desk of the home page shows everything or one size, and opens at the next touch', async ({
  page,
}) => {
  await page.goto('/');
  const desk = await openMedium(page);
  for (const mark of ['', 'G']) {
    await desk.locator(`[data-part="label-desk-size"][data-mark="${mark}"]`).click();
    await expect(desk.locator('[aria-pressed="true"]')).toHaveAttribute('data-mark', mark);
  }
  await closeDesk(page);
  await openerOf(page, smallSize).click();
  await expect(desk.locator('[aria-pressed="true"]')).toHaveAttribute('data-mark', 'P');
});

test('a tap on the supplies or on the words of a size opens the desk near it', async ({ page }) => {
  await page.goto('/');
  for (const size of labelSizes) {
    const line = lineOf(page, size);
    for (const part of [
      line.locator('[data-part="label-supply"]').last(),
      line.getByText(size.use),
    ]) {
      await expectOpenedBy(part, size);
    }
  }
});

test('a tap on a label of the pile, or on its letter, opens the desk near its size', async ({
  page,
}) => {
  await page.goto('/');
  for (const size of labelSizes) {
    const label = page
      .locator('[data-part="label-size-pile"]')
      .getByRole('button', { description: titleOf(size), name: copy.text.labelUsesLink });
    for (const part of [label, label.getByText(size.mark, { exact: true })]) {
      await expectOpenedBy(part, size);
    }
  }
});

async function closeDesk(page: Page): Promise<void> {
  await page.keyboard.press('Escape');
  await expect(deskOf(page)).toBeHidden();
}

function deskOf(page: Page): Locator {
  return page.locator('[data-part="label-desk"]');
}

async function expectOpenedBy(part: Locator, { mark }: LabelSize): Promise<void> {
  const page = part.page();
  await part.scrollIntoViewIfNeeded();
  await settlePage(page);
  const middle = centerOf(await boxOf(part));
  expect(await cursorAt(page, middle)).toBe('zoom-in');
  await page.mouse.click(middle.left, middle.top);
  const desk = deskOf(page);
  await expect(desk).toBeVisible();
  await expect(desk.locator('[aria-pressed="true"]')).toHaveAttribute('data-mark', mark);
  await closeDesk(page);
}

function lineOf(page: Page, { use }: LabelSize): Locator {
  return page.locator('[data-part="label-size"]').filter({ hasText: use });
}

async function openMedium(page: Page): Promise<Locator> {
  await openerOf(page, mediumSize).click();
  const desk = deskOf(page);
  await expect(desk).toBeVisible();
  return desk;
}

function openerOf(page: Page, size: LabelSize): Locator {
  return lineOf(page, size).getByRole('button', {
    description: titleOf(size),
    name: copy.text.labelUsesLink,
  });
}

function titleOf({ mark, measure }: LabelSize): string {
  return labelSizeTitle(mark, measure);
}

type LabelSize = (typeof labelSizes)[number];
