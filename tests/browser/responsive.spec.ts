import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import type { NamedBox } from '#tests/browser/helpers/boxes';
import { copy } from '#source/copy';
import {
  boxOf,
  expectInsideScreen,
  horizontalOverflow,
  overlappingPairs,
} from '#tests/browser/helpers/boxes';
import { openCart } from '#tests/browser/helpers/cart';
import { mainNavigation, menuButton } from '#tests/browser/helpers/navigation';
import { scrollToEnd } from '#tests/browser/helpers/scroll';
import { ThemeName } from '#tests/browser/helpers/themes';
import { isPhone, sizeName } from '#tests/browser/helpers/viewports';

const CATALOG_LANDMARK = 'main:has([data-filter] ~ [data-filter]) [data-part="product-card"]';
const EDGE_TOLERANCE_IN_PIXELS = 2;
const PAGE_LANDMARK = 'h1';
const PRODUCT_LANDMARK = '[data-part="product-art-live"]';
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
const TARGET_SIZE_IN_PIXELS = 44;
const TEXT_TOLERANCE_IN_PIXELS = 1;
const pages = [
  { landmark: PAGE_LANDMARK, name: 'home', path: '/' },
  { landmark: PAGE_LANDMARK, name: 'missing', path: '/404.html' },
  { landmark: CATALOG_LANDMARK, name: 'catalog', path: '/catalogo' },
  { landmark: PAGE_LANDMARK, name: 'school-labels', path: '/etiquetas' },
  { landmark: PAGE_LANDMARK, name: 'basic-kit', path: '/etiquetas/kit-basico' },
  { landmark: PRODUCT_LANDMARK, name: 'baptism-box', path: '/produtos/caixa-padrinhos-batizado' },
  { landmark: PRODUCT_LANDMARK, name: 'small-boxes', path: '/produtos/caixinhas' },
  { landmark: PRODUCT_LANDMARK, name: 'boy-table', path: '/produtos/combo-mesa-meninos' },
  { landmark: PRODUCT_LANDMARK, name: 'filters', path: '/produtos/filtros-instagram' },
  { landmark: PRODUCT_LANDMARK, name: 'reveal', path: '/produtos/kit-cha-revelacao' },
  { landmark: PRODUCT_LANDMARK, name: 'cinema', path: '/produtos/kit-cineminha' },
  { landmark: PRODUCT_LANDMARK, name: 'bucket', path: '/produtos/kit-diversao-balde' },
  { landmark: PRODUCT_LANDMARK, name: 'adventure', path: '/produtos/kit-festa-aventura-meninos' },
  { landmark: PRODUCT_LANDMARK, name: 'luxury', path: '/produtos/kit-festa-luxo-meninas' },
  {
    landmark: PRODUCT_LANDMARK,
    name: 'baptism-favors',
    path: '/produtos/kit-lembrancinhas-batizado',
  },
  { landmark: PRODUCT_LANDMARK, name: 'easy-kit', path: '/produtos/kit-montagem-facil' },
  { landmark: PRODUCT_LANDMARK, name: 'bags', path: '/produtos/kit-sacolinhas-meninas' },
  { landmark: PRODUCT_LANDMARK, name: 'board', path: '/produtos/lousa-magica' },
  { landmark: PRODUCT_LANDMARK, name: 'ziplock', path: '/produtos/saquinho-ziplock' },
  { landmark: PRODUCT_LANDMARK, name: 'super-kit', path: '/produtos/super-kit-festa' },
  { landmark: PRODUCT_LANDMARK, name: 'tube', path: '/produtos/tubete' },
];
const phoneSizes = [
  { height: 640, width: 320 },
  { height: 800, width: 360 },
  { height: 844, width: 390 },
  { height: 932, width: 430 },
  { height: 1024, width: 768 },
];
const picturedDesktop = { height: 900, width: 1440 };
const picturedPhone = { height: 844, width: 390 };
const wideSizes = [
  { height: 768, width: 1024 },
  { height: 800, width: 1280 },
  { height: 900, width: 1440 },
];

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
});

for (const { name, path } of pages) {
  test(`the page ${name} fits every size @responsive`, async ({ page }, information) => {
    for (const size of isPhone(information) ? phoneSizes : wideSizes) {
      await page.setViewportSize(size);
      await page.goto(path);
      const state = `${name} ${sizeName(size)}`;
      expect(await horizontalOverflow(page), state).toBeLessThanOrEqual(0);
      const main = page.getByRole('main');
      expect(await cutTexts(main), state).toEqual([]);
      expect(await escapedPictures(main), state).toEqual([]);
      expect(await smallTargets(main), state).toEqual([]);
      await expect(async () => {
        await scrollToEnd(page);
        expect(overlappingPairs(await fixedBoxes(page)), state).toEqual([]);
        await expectInsideScreen(page.getByRole('contentinfo'));
      }).toPass();
    }
  });
}

test('the open panels stay inside the screen @responsive', async ({ page }, information) => {
  for (const size of isPhone(information) ? phoneSizes : wideSizes) {
    await page.setViewportSize(size);
    await page.goto('/');
    if (await menuButton(page).isVisible()) {
      await menuButton(page).click();
      await expect(mainNavigation(page)).toBeVisible();
      await expectInsideScreen(mainNavigation(page));
      await page.keyboard.press('Escape');
    }
    await page.goto('/catalogo');
    const dialog = await openCart(page);
    await expectInsideScreen(dialog);
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await page.goto('/');
    const question = page.locator('[data-part="faq-item"]').first();
    await question.locator('summary').click();
    await expect(question.locator('[data-part="faq-answer"]')).toBeVisible();
    await question.scrollIntoViewIfNeeded();
    const box = await boxOf(question);
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(size.width);
  }
});

test('a tooltip names an icon under the pointer @responsive @mouse', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('banner').getByRole('link', { name: copy.text.whatsappWord }).hover();
  const tooltip = page.locator('[data-part="page-tooltip"]');
  await expect(tooltip).toBeVisible();
  await expect(tooltip).toHaveText(copy.text.whatsappWord);
  await expect(tooltip).toHaveCSS('pointer-events', 'none');
  await expectInsideScreen(tooltip);
});

for (const theme of Object.values(ThemeName)) {
  test.describe(`the ${theme} theme`, () => {
    test.use({ colorScheme: theme });

    test('the pages match their pictures @pictures', async ({ page }, information) => {
      const size = isPhone(information) ? picturedPhone : picturedDesktop;
      await page.setViewportSize(size);
      await page.route('**/assets/products/*.svg', async (route) => {
        const response = await route.fetch();
        const drawing = await response.text();
        await route.fulfill({ body: drawing.replaceAll(REDUCED_MOTION_QUERY, 'all'), response });
      });
      for (const { landmark, name, path } of pages) {
        await page.goto(path);
        await expect(page.locator('body')).toHaveAttribute('data-shop-ready', 'true');
        await expect(page.locator(landmark).first()).toBeVisible();
        await expect(page).toHaveScreenshot(`${name}-${theme}-${sizeName(size)}.png`);
      }
    });
  });
}

function cutTexts(area: Locator): Promise<string[]> {
  return area
    .locator('a, button, h1, h2, h3, label, li, p, summary')
    .filter({ visible: true })
    .evaluateAll(
      (elements, tolerance) =>
        elements.flatMap((element) => {
          const { overflowX } = getComputedStyle(element);
          const isCut =
            overflowX !== 'visible' && element.scrollWidth > element.clientWidth + tolerance;
          return isCut ? [element.textContent.trim()] : [];
        }),
      TEXT_TOLERANCE_IN_PIXELS,
    );
}

function escapedPictures(area: Locator): Promise<string[]> {
  return area
    .getByRole('img')
    .filter({ visible: true })
    .evaluateAll(
      (elements, tolerance) =>
        elements.flatMap((element) => {
          const box = element.getBoundingClientRect();
          const frame = (element.parentElement ?? element).getBoundingClientRect();
          const isInside =
            element.closest('[data-part="feedback-carousel"]') != null ||
            box.width <= frame.width + tolerance;
          return isInside ? [] : [element.getAttribute('alt') ?? element.tagName];
        }),
      EDGE_TOLERANCE_IN_PIXELS,
    );
}

async function fixedBoxes(page: Page): Promise<NamedBox[]> {
  const fixed = page.locator(
    '[data-layout="floating"], [data-part="cart-edge"], [data-part="footer"], [data-part="header"], [data-part="to-top"]',
  );
  const boxes: NamedBox[] = [];
  for (const locator of await fixed.filter({ visible: true }).all()) {
    boxes.push({ box: await boxOf(locator), name: String(locator) });
  }
  return boxes;
}

function smallTargets(area: Locator): Promise<string[]> {
  return area
    .locator('button, input:not([type="radio"]), select, summary, textarea, [data-kind]')
    .filter({ visible: true })
    .evaluateAll(
      (elements, size) =>
        elements.flatMap((element) => {
          const { height, width } = element.getBoundingClientRect();
          return Math.min(height, width) < size
            ? [`${element.textContent} ${String(width)}x${String(height)}`]
            : [];
        }),
      TARGET_SIZE_IN_PIXELS,
    );
}
