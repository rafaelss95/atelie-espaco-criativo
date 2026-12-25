import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { boxOf } from '#tests/browser/helpers/boxes';
import { styleOf, TRANSPARENT } from '#tests/browser/helpers/colors';
import { settle } from '#tests/browser/helpers/motion';
import { ThemeName, tokenColor } from '#tests/browser/helpers/themes';
import { narrowPhoneViewport } from '#tests/browser/helpers/viewports';

const HOVER_LIFT_IN_PIXELS = 1;

test('the WhatsApp icon of the header lifts @mouse', async ({ page }) => {
  await page.setViewportSize(narrowPhoneViewport);
  await page.goto('/');
  const icon = headerWhatsApp(page);
  const before = await boxOf(icon);
  await icon.hover();
  await expect
    .poll(async () => {
      const box = await boxOf(icon);
      return before.y - box.y;
    })
    .toBeGreaterThan(HOVER_LIFT_IN_PIXELS);
  await settle(icon);
  await expect(icon).toHaveCSS('background-color', TRANSPARENT);
  await expect(icon).toHaveCSS('box-shadow', 'none');
});

test('the theme switch has no box', async ({ page }) => {
  await page.goto('/');
  const themeSwitch = page.getByRole('switch');
  await expect(themeSwitch).toHaveCSS('background-color', TRANSPARENT);
  await expect(themeSwitch).toHaveCSS('border-top-width', '0px');
  await expect(themeSwitch).toHaveCSS('box-shadow', 'none');
});

for (const theme of Object.values(ThemeName)) {
  test.describe(`the ${theme} theme`, () => {
    test.use({ colorScheme: theme });

    test('the WhatsApp icon of the header matches the theme switch @no-tablet', async ({
      page,
    }) => {
      await page.setViewportSize(narrowPhoneViewport);
      await page.goto('/');
      const icon = headerWhatsApp(page);
      const box = await boxOf(icon);
      const reference = await boxOf(page.getByRole('switch'));
      expect(box.height).toBe(reference.height);
      expect(box.y).toBe(reference.y);
      await expect(icon).toHaveCSS('background-color', TRANSPARENT);
      await expect(icon).toHaveCSS('box-shadow', 'none');
      await expect(icon).toHaveCSS('color', await tokenColor(page, '--color-whatsapp-icon'));
    });

    for (const path of ['/', '/etiquetas/kit-basico']) {
      test(`every WhatsApp button is WhatsApp green on ${path}`, async ({ page }) => {
        await page.goto(path);
        const buttons = await page.locator('[data-kind="whatsapp"]').all();
        expect(buttons.length).toBeGreaterThan(0);
        const green = await tokenColor(page, '--color-whatsapp');
        for (const button of buttons) {
          expect(await styleOf(button, 'background-color')).toBe(green);
          expect(await styleOf(button, 'background-image')).toBe('none');
        }
      });
    }
  });
}

function headerWhatsApp(page: Page): Locator {
  return page.getByRole('banner').getByRole('link', { name: copy.text.whatsappWord });
}
