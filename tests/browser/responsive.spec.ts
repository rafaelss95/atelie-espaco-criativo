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
import { openPhoto } from '#tests/browser/helpers/item-gallery';
import { mainNavigation, menuButton } from '#tests/browser/helpers/navigation';
import { scrollToEnd } from '#tests/browser/helpers/scroll';
import { ThemeName } from '#tests/browser/helpers/themes';
import { isPhone, sizeName } from '#tests/browser/helpers/viewports';

const EDGE_TOLERANCE_IN_PIXELS = 2;
const KIT_PATH = '/catalogo/kit-basico';
const TARGET_SIZE_IN_PIXELS = 44;
const TEXT_TOLERANCE_IN_PIXELS = 1;
const pages = [
  { name: 'home', path: '/' },
  { name: 'basic-kit', path: KIT_PATH },
];
const fittingPages = [
  ...pages,
  { name: 'keychain', path: '/catalogo/chaveiro' },
  { name: 'mixed-sheet', path: '/catalogo/cartela-avulsa-mista' },
  { name: 'sheet', path: '/catalogo/cartela-avulsa' },
];
const phoneSizes = [
  { height: 640, width: 320 },
  { height: 800, width: 360 },
  { height: 844, width: 390 },
  { height: 932, width: 430 },
  { height: 1024, width: 768 },
  { height: 1180, width: 820 },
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

for (const { name, path } of fittingPages) {
  test(`the page ${name} fits every size @responsive`, async ({ page }, information) => {
    for (const size of isPhone(information) ? phoneSizes : wideSizes) {
      await page.setViewportSize(size);
      await page.goto(path);
      const state = `${name} ${sizeName(size)}`;
      expect(await horizontalOverflow(page), state).toBeLessThanOrEqual(0);
      const main = page.getByRole('main');
      expect(await cutTexts(main), state).toStrictEqual([]);
      expect(await escapedPictures(main), state).toStrictEqual([]);
      expect(await smallTargets(main), state).toStrictEqual([]);
      await expect(async () => {
        await scrollToEnd(page);
        expect(overlappingPairs(await fixedBoxes(page)), state).toStrictEqual([]);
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
    await page.goto(KIT_PATH);
    await openPhoto(page);
    const dialog = page.getByRole('dialog');
    await expectInsideScreen(dialog);
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await page.goto('/');
    const question = page.locator('[data-part="faq-item"]').first();
    await expect(question.locator('[data-part="faq-answer"]')).toBeVisible();
    await question.scrollIntoViewIfNeeded();
    const box = await boxOf(question);
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(size.width);
  }
});

test('a tooltip names an icon under the pointer @responsive @mouse', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('banner').getByRole('link', { name: copy.text.instagramLabel }).hover();
  const tooltip = page.locator('[data-part="tooltip"]');
  await expect(tooltip).toBeVisible();
  await expect(tooltip).toHaveText(copy.text.instagramLabel);
  await expect(tooltip).toHaveCSS('pointer-events', 'none');
  await expectInsideScreen(tooltip);
});

for (const theme of Object.values(ThemeName)) {
  test.describe(`the ${theme} theme`, () => {
    test.use({ colorScheme: theme });

    test('the pages match their pictures @pictures', async ({ page }, information) => {
      const size = isPhone(information) ? picturedPhone : picturedDesktop;
      await page.setViewportSize(size);
      for (const { name, path } of pages) {
        await page.goto(path);
        await expect(page.locator('body')).toHaveAttribute('data-page-ready', 'true');
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
        await expect(page).toHaveScreenshot(`${name}-${theme}-${sizeName(size)}.png`);
      }
    });
  });
}

function cutTexts(area: Locator): Promise<ReadonlyArray<string>> {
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

function escapedPictures(area: Locator): Promise<ReadonlyArray<string>> {
  return area
    .getByRole('img')
    .filter({ visible: true })
    .or(area.locator('[data-part="feedback-carousel"]'))
    .evaluateAll((elements, tolerance) => {
      const carousel = elements.find((element) => element.dataset.part === 'feedback-carousel');
      return elements.flatMap((element) => {
        const box = element.getBoundingClientRect();
        const picture =
          element.parentElement instanceof HTMLPictureElement ? element.parentElement : element;
        const frame = (picture.parentElement ?? element).getBoundingClientRect();
        const isInside =
          carousel?.contains(element) === true || box.width <= frame.width + tolerance;
        return isInside ? [] : [element.getAttribute('alt') ?? element.tagName];
      });
    }, EDGE_TOLERANCE_IN_PIXELS);
}

async function fixedBoxes(page: Page): Promise<ReadonlyArray<NamedBox>> {
  const fixed = page.locator(
    '[data-part="footer"], [data-part="header"], [data-part="back-to-top"]',
  );
  const boxes: NamedBox[] = [];
  for (const locator of await fixed.filter({ visible: true }).all()) {
    boxes.push({ box: await boxOf(locator), name: String(locator) });
  }
  return boxes;
}

function smallTargets(area: Locator): Promise<ReadonlyArray<string>> {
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
