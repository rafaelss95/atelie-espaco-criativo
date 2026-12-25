import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy, labelSizeTitle } from '#source/copy';
import { boxOf, centerOf, cursorAt } from '#tests/browser/helpers/boxes';
import { holdPictures, isPictureDrawn } from '#tests/browser/helpers/hold-pictures';
import { hiddenRoom } from '#tests/browser/helpers/label-desk';
import { settlePage } from '#tests/browser/helpers/motion';
import {
  desktopViewport,
  narrowPhoneViewport,
  phoneViewport,
  sidewaysPhoneViewport,
  tabletViewport,
} from '#tests/browser/helpers/viewports';

const labelSizes = [
  { mark: 'P', measure: '2x5 cm', use: copy.text.labelSizeSmallUse },
  { mark: 'M', measure: '3x5 cm', use: copy.text.labelSizeMediumUse },
  { mark: 'G', measure: '6x8 cm', use: copy.text.labelSizeLargeUse },
] as const;
const SMALLEST_ZOOM = 1.8;

for (const viewport of [
  desktopViewport,
  narrowPhoneViewport,
  phoneViewport,
  sidewaysPhoneViewport,
  tabletViewport,
]) {
  test(`every size opens its supplies whole and larger at ${String(viewport.width)} pixels @safari @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto('/');
    for (const size of labelSizes) {
      const { height } = await boxOf(smallSuppliesOf(page, size).first());
      await openerOf(page, size).click();
      const overlay = overlayOf(page, size);
      await expect(frameOf(overlay)).not.toHaveAttribute('data-loading');
      await settlePage(page);
      for (const supply of await suppliesOf(overlay).all()) {
        await expect(supply).toBeInViewport({ ratio: 1 });
        const enlarged = await boxOf(supply);
        expect(enlarged.height / height).toBeGreaterThan(SMALLEST_ZOOM);
      }
      expect(await hiddenRoom(overlay)).toBeLessThanOrEqual(0);
      await overlay.getByRole('button', { name: copy.text.closeButton }).click();
      await expect(overlay).toBeHidden();
    }
  });
}

for (const viewport of [desktopViewport, phoneViewport]) {
  test(`the large supplies load after the tap and move nothing at ${String(viewport.width)} pixels @no-tablet`, async ({
    page,
  }) => {
    const [size] = labelSizes;
    await page.setViewportSize(viewport);
    await page.goto('/');
    const opener = openerOf(page, size);
    await opener.scrollIntoViewIfNeeded();
    const overlay = overlayOf(page, size);
    const supply = suppliesOf(overlay).first();
    await expect.poll(() => isPictureDrawn(smallSuppliesOf(page, size).first())).toBe(true);
    expect(await isPictureDrawn(supply)).toBe(false);
    const allow = await holdPictures(page);
    await opener.click();
    const words = overlay.getByText(copy.text.pictureLoading);
    await expect(words).toBeVisible();
    await settlePage(page);
    const waiting = await boxOf(overlay);
    allow();
    await expect(words).toBeHidden();
    await settlePage(page);
    expect(await isPictureDrawn(supply)).toBe(true);
    expect(await boxOf(overlay)).toStrictEqual(waiting);
  });
}

test('a tap on the supplies or on the words of a size enlarges it', async ({ page }) => {
  await page.goto('/');
  for (const size of labelSizes) {
    const line = lineOf(page, size);
    for (const part of [smallSuppliesOf(page, size).last(), line.getByText(size.use)]) {
      await expectEnlargedBy(part, size);
    }
  }
});

test('a tap on a label of the pile, or on its letter, enlarges its size', async ({ page }) => {
  await page.goto('/');
  for (const size of labelSizes) {
    const label = pileLabelOf(page, size);
    for (const part of [label, label.getByText(size.mark, { exact: true })]) {
      await expectEnlargedBy(part, size);
    }
  }
});

async function expectEnlargedBy(part: Locator, size: LabelSize): Promise<void> {
  const page = part.page();
  await part.scrollIntoViewIfNeeded();
  await settlePage(page);
  const middle = centerOf(await boxOf(part));
  expect(await cursorAt(page, middle)).toBe('zoom-in');
  await page.mouse.click(middle.left, middle.top);
  const overlay = overlayOf(page, size);
  await expect(overlay).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(overlay).toBeHidden();
}

function frameOf(overlay: Locator): Locator {
  return overlay.locator('[data-part="picture-frame"]');
}

function lineOf(page: Page, { use }: LabelSize): Locator {
  return page.locator('[data-part="label-size"]').filter({ hasText: use });
}

function openerOf(page: Page, { mark, measure }: LabelSize): Locator {
  return page
    .locator('[data-part="label-size"]')
    .getByRole('button', { name: labelSizeTitle(mark, measure) });
}

function overlayOf(page: Page, { mark, measure }: LabelSize): Locator {
  const name = labelSizeTitle(mark, measure);
  return page.getByRole('dialog', { includeHidden: true, name });
}

function pileLabelOf(page: Page, { mark, measure }: LabelSize): Locator {
  return page
    .locator('[data-part="label-size-pile"]')
    .getByRole('button', { name: labelSizeTitle(mark, measure) });
}

function smallSuppliesOf(page: Page, size: LabelSize): Locator {
  return suppliesOf(lineOf(page, size).locator('[data-part="label-size-supplies"]'));
}

function suppliesOf(place: Locator): Locator {
  return place.locator('[data-part="label-supply"]');
}

type LabelSize = (typeof labelSizes)[number];
