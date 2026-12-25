import type { Page } from '@playwright/test';
import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { settlePage } from '#tests/browser/helpers/motion';
import { menuButton } from '#tests/browser/helpers/navigation';
import { ThemeName } from '#tests/browser/helpers/themes';

const KIT_PATH = '/catalogo/kit-basico';
const pagePaths = ['/', '/catalogo/cartela-avulsa', KIT_PATH];

for (const theme of Object.values(ThemeName)) {
  test.describe(`the ${theme} theme`, () => {
    test.use({ colorScheme: theme });

    test('axe reports no violations on the pages', async ({ page }) => {
      for (const path of pagePaths) {
        await page.goto(path);
        await expectCleanAudit(page, path);
      }
    });

    test('axe reports no violations on the open states', async ({ page }) => {
      await page.goto(KIT_PATH);
      await page.getByRole('button', { name: copy.text.labelUsesLink }).click();
      await expect(page.getByRole('dialog')).toBeVisible();
      await expectCleanAudit(page, 'dialog');
      await page.goto('/catalogo/cartela-avulsa-mista');
      await page.getByRole('button', { description: copy.text.enlargePictureLabel }).click();
      await expect(page.getByRole('dialog')).toBeVisible();
      await expectCleanAudit(page, 'picture');
      await page.goto('/');
      if (await menuButton(page).isVisible()) {
        await menuButton(page).click();
        await expectCleanAudit(page, 'menu');
      }
      await page.getByText(copy.text.faqOrderQuestion, { exact: true }).click();
      await expectCleanAudit(page, 'question');
    });
  });
}

async function expectCleanAudit(page: Page, state: string): Promise<void> {
  await settlePage(page);
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations, state).toStrictEqual([]);
}
