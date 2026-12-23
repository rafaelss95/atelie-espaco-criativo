import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { boxOf, horizontalOverflow } from '#tests/browser/helpers/boxes';
import {
  desktopViewport,
  narrowPhoneViewport,
  phoneViewport,
} from '#tests/browser/helpers/viewports';

const CHOICE_GROUP_COUNT = 2;
const EDGE_IN_PIXELS = 1;
const SHEET_PATH = '/etiquetas/cartela-avulsa';
const sizes = [
  { count: '8 etiquetas', mark: 'G', measure: '6x8 cm', use: copy.text.labelSizeLargeUse },
  { count: '20 etiquetas', mark: 'M', measure: '3x5 cm', use: copy.text.labelSizeMediumUse },
  { count: '40 etiquetas', mark: 'P', measure: '2x5 cm', use: copy.text.labelSizeSmallUse },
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
      await expect(chosen).toHaveCount(1);
      for (const text of [count, measure, use]) {
        await expect(chosen).toContainText(text);
      }
      const balloonBox = await boxOf(balloon);
      expect(Math.abs(balloonBox.height - height)).toBeLessThanOrEqual(EDGE_IN_PIXELS);
    }
  });
}

test('the loose sheet tells the amounts once and keeps the note of its picture', async ({
  page,
}) => {
  await page.goto(SHEET_PATH);
  await expect(page.locator('[data-part="picture-note"]')).toHaveText('Foto ilustrativa');
  await expect(page.locator('[data-part="school-label-facts"]')).toHaveCount(0);
  await expect(page.locator('[data-part="label-form"]').getByRole('group')).toHaveCount(
    CHOICE_GROUP_COUNT,
  );
});
