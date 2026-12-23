import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { boxOf, horizontalOverflow } from '#tests/browser/helpers/boxes';
import { settlePage } from '#tests/browser/helpers/motion';
import {
  desktopViewport,
  narrowPhoneViewport,
  phoneViewport,
} from '#tests/browser/helpers/viewports';

const CHOICE_GROUP_COUNT = 2;
const EDGE_IN_PIXELS = 1;
const SHEET_PATH = '/etiquetas/cartela-avulsa';
const sizes = [
  { count: '40 etiquetas', mark: 'P', measure: '2x5 cm', use: copy.text.labelSizeSmallUse },
  { count: '20 etiquetas', mark: 'M', measure: '3x5 cm', use: copy.text.labelSizeMediumUse },
  { count: '8 etiquetas', mark: 'G', measure: '6x8 cm', use: copy.text.labelSizeLargeUse },
];

for (const viewport of [desktopViewport, phoneViewport, narrowPhoneViewport]) {
  test(`only the chosen size tells its amount at ${String(viewport.width)} pixels @safari`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto(SHEET_PATH);
    const balloon = page.locator('[data-part="label-size-balloon"]');
    const chosen = balloon.locator('[data-part="label-size-panel"]').filter({ visible: true });
    const { height } = await boxOf(balloon);
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);
    for (const { count, mark, measure, use } of sizes) {
      await page.getByRole('radio', { name: `tamanho ${mark}` }).check();
      await settlePage(page);
      await expect(chosen).toHaveCount(1);
      for (const text of [count, measure, use]) {
        await expect(chosen).toContainText(text);
      }
      const balloonBox = await boxOf(balloon);
      expect(Math.abs(balloonBox.height - height)).toBeLessThanOrEqual(EDGE_IN_PIXELS);
    }
  });
}

test('the sizes go from the small one to the large one', async ({ page }) => {
  await page.goto(SHEET_PATH);
  const choices = page.getByRole('radio', { name: 'tamanho' });
  await expect(choices).toHaveCount(sizes.length);
  await expect(choices.first()).toBeChecked();
  for (const [index, { mark }] of sizes.entries()) {
    await expect(choices.nth(index)).toHaveAccessibleName(new RegExp(`tamanho ${mark}`, 'u'));
  }
});

test('a size comes from the side of its button @safari', async ({ page }) => {
  await page.goto(SHEET_PATH);
  const balloon = page.locator('[data-part="label-size-balloon"]');
  const choices = page.getByRole('radio', { name: 'tamanho' });
  const panels = balloon.locator('[data-part="label-size-panel"]');
  for (const from of sizes.keys()) {
    await choices.nth(from).check();
    await settlePage(page);
    const balloonBox = await boxOf(balloon);
    for (const to of sizes.keys()) {
      const panelBox = await boxOf(panels.nth(to));
      expect(Math.sign(Math.round((panelBox.x - balloonBox.x) / balloonBox.width))).toBe(
        Math.sign(to - from),
      );
    }
  }
});

test('the loose sheet tells the amounts once', async ({ page }) => {
  await page.goto(SHEET_PATH);
  await expect(page.locator('[data-part="school-label-facts"]')).toHaveCount(0);
  await expect(page.locator('[data-part="label-form"]').getByRole('group')).toHaveCount(
    CHOICE_GROUP_COUNT,
  );
});
