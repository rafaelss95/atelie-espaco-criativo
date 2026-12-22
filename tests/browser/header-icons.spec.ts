import type { Locator, Page } from '@playwright/test';
import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { boxOf } from '#tests/browser/helpers/boxes';
import { cartOpener, saveKit } from '#tests/browser/helpers/cart';
import { styleOf, TRANSPARENT } from '#tests/browser/helpers/colors';
import { settle } from '#tests/browser/helpers/motion';
import { saveTheme, themeOf, ThemeName, tokenColor } from '#tests/browser/helpers/themes';

const EXTRA_GAP_IN_PIXELS = 2;
const HOVER_LIFT_IN_PIXELS = 1;
const pagePaths = ['/', '/catalogo'];

test.beforeEach(async ({ colorScheme, page }) => {
  await saveKit(page);
  await saveTheme(page, themeOf(colorScheme));
});

for (const path of pagePaths) {
  test(`the header icons share one hover on ${path} @mouse`, async ({ page }) => {
    await page.goto(path);
    for (const icon of headerIcons(page)) {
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
    }
  });

  test(`the theme switch has no box and sits apart from the cart on ${path}`, async ({ page }) => {
    await page.goto(path);
    const themeSwitch = page.getByRole('switch');
    await expect(themeSwitch).toHaveCSS('background-color', TRANSPARENT);
    await expect(themeSwitch).toHaveCSS('border-top-width', '0px');
    await expect(themeSwitch).toHaveCSS('box-shadow', 'none');
    const [cart, shopee] = headerIcons(page);
    expect(await gapBetween(themeSwitch, cart)).toBeGreaterThanOrEqual(
      (await gapBetween(cart, shopee)) + EXTRA_GAP_IN_PIXELS,
    );
  });
}

for (const theme of Object.values(ThemeName)) {
  test.describe(`the ${theme} theme`, () => {
    test.use({ colorScheme: theme });

    for (const path of pagePaths) {
      test(`the header icons share one look on ${path}`, async ({ page }) => {
        await page.goto(path);
        const reference = await boxOf(cartOpener(page));
        const tokens = ['--color-accent', '--color-shopee', '--color-whatsapp-icon'];
        for (const [index, icon] of headerIcons(page).entries()) {
          const box = await boxOf(icon);
          expect(box.width).toBe(reference.width);
          expect(box.height).toBe(reference.height);
          expect(box.y).toBe(reference.y);
          await expect(icon).toHaveCSS('background-color', TRANSPARENT);
          await expect(icon).toHaveCSS('box-shadow', 'none');
          await expect(icon).toHaveCSS('color', await tokenColor(page, tokens[index] ?? ''));
        }
      });
    }

    test('axe finds enough contrast in the header', async ({ page }) => {
      await page.goto('/');
      const { violations } = await new AxeBuilder({ page })
        .include('[data-part="header"]')
        .withRules(['color-contrast'])
        .analyze();
      expect(violations).toEqual([]);
    });

    for (const path of [...pagePaths, '/produtos/lousa-magica']) {
      test(`every WhatsApp button is WhatsApp green on ${path}`, async ({ page }) => {
        await page.goto(path);
        const buttons = await page
          .locator('[data-kind="whatsapp"], [data-part="share-link"]')
          .all();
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

async function gapBetween(one: Locator, other: Locator): Promise<number> {
  const first = await boxOf(one);
  const second = await boxOf(other);
  return second.x - first.x - first.width;
}

function headerIcons(page: Page): [Locator, Locator, Locator] {
  const header = page.getByRole('banner');
  return [
    cartOpener(page),
    header.getByRole('link', { name: copy.text.shopeeLabel }),
    header.getByRole('link', { name: copy.text.whatsappWord }),
  ];
}
