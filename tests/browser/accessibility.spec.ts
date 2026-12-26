import type { Page } from '@playwright/test';
import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { choicesOf, openPhoto, pageGallery } from '#tests/browser/helpers/label-gallery';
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
      const desk = choicesOf(pageGallery(page)).nth(1);
      await desk.click();
      await expect(desk).toHaveAttribute('aria-current', 'true');
      await expectCleanAudit(page, 'desk');
      await openPhoto(page);
      await expectCleanAudit(page, 'enlarged desk');
      await page.goto('/catalogo/cartela-avulsa-mista');
      await openPhoto(page);
      await expectCleanAudit(page, 'enlarged picture');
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
