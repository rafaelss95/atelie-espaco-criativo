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
const groups = [
  {
    legend: copy.text.schoolLabelSizeLabel,
    uses: [copy.text.labelSizeSmallUse, copy.text.labelSizeMediumUse, copy.text.labelSizeLargeUse],
  },
  {
    legend: copy.text.schoolLabelMaterialLabel,
    uses: ['Ideal para itens não laváveis.', 'Ideal para itens laváveis.'],
  },
];

for (const viewport of [desktopViewport, phoneViewport, narrowPhoneViewport]) {
  test(`each choice tells its use in its card at ${String(viewport.width)} pixels @safari`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto(SHEET_PATH);
    await settlePage(page);
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);
    for (const { legend, uses } of groups) {
      const group = page.getByRole('group', { exact: true, name: legend });
      const lines = group.locator('[data-part="choice-use"]');
      await expect(lines).toHaveText(uses);
      const firstBox = await boxOf(lines.first());
      const lastBox = await boxOf(lines.last());
      expect(Math.abs(firstBox.y - lastBox.y)).toBeLessThanOrEqual(EDGE_IN_PIXELS);
    }
  });
}

test('the sizes go from the small one to the large one', async ({ page }) => {
  await page.goto(SHEET_PATH);
  const group = page.getByRole('group', { exact: true, name: copy.text.schoolLabelSizeLabel });
  await expect(group.locator('[data-part="choice-face"]')).toContainText([
    'P 40 etiquetas 2x5 cm',
    'M 20 etiquetas 3x5 cm',
    'G 8 etiquetas 6x8 cm',
  ]);
  await expect(group.getByRole('radio').first()).toBeChecked();
});

test('the sizes of the loose sheet open their comparison', async ({ page }) => {
  await page.goto(SHEET_PATH);
  await page
    .getByRole('group', { exact: true, name: copy.text.schoolLabelSizeLabel })
    .getByRole('button', { name: copy.text.labelSizesLink })
    .click();
  await expect(page.getByRole('dialog', { name: copy.text.labelSizesLink })).toBeVisible();
});

test('the loose sheet tells the amounts once', async ({ page }) => {
  await page.goto(SHEET_PATH);
  await expect(page.locator('[data-part="school-label-facts"]')).toHaveCount(0);
  await expect(page.locator('[data-part="label-form"]').getByRole('group')).toHaveCount(
    CHOICE_GROUP_COUNT,
  );
});
