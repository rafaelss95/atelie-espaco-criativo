import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import type { NamedBox } from '#tests/browser/helpers/boxes';
import { copy } from '#source/copy';
import {
  boxOf,
  centerOf,
  horizontalOverflow,
  overlappingPairs,
} from '#tests/browser/helpers/boxes';
import { cartOpener } from '#tests/browser/helpers/cart';
import { mainNavigation, menuButton } from '#tests/browser/helpers/navigation';
import {
  desktopViewport,
  laptopViewport,
  narrowPhoneViewport,
  phoneViewport,
  sizeName,
} from '#tests/browser/helpers/viewports';

const CENTER_TOLERANCE_IN_PIXELS = 2;
const HEADER_HEIGHT_LIMIT_IN_PIXELS = 80;
const HOME_PATH = '/';
const NAVIGATION_GAP_IN_PIXELS = 16;
const NARROW_TARGET_SIZE_IN_PIXELS = 40;
const TARGET_SIZE_IN_PIXELS = 44;
const TEXT_TOLERANCE_IN_PIXELS = 1;
const navigationLabels = [
  copy.text.aboutUsNavigationLabel,
  copy.text.faqNavigationLabel,
  copy.text.feedbacksNavigationLabel,
  copy.text.processNavigationLabel,
  copy.text.schoolLabelsNavigationLabel,
];
const pagePaths = [HOME_PATH, '/catalogo', '/produtos/kit-sacolinhas-meninas'];
const wideViewports = [
  desktopViewport,
  { height: 900, width: 1440 },
  { height: 900, width: 1680 },
  { height: 1080, width: 1920 },
];

for (const size of [narrowPhoneViewport, phoneViewport, laptopViewport]) {
  test(`the header keeps one row of controls in order at ${sizeName(size)}`, async ({ page }) => {
    await page.setViewportSize(size);
    const isNarrow = size.width === narrowPhoneViewport.width;
    const targetSize = isNarrow ? NARROW_TARGET_SIZE_IN_PIXELS : TARGET_SIZE_IN_PIXELS;
    for (const path of pagePaths) {
      await page.goto(path);
      const controls = headerControls(page, path);
      const boxes: NamedBox[] = [];
      for (const control of [menuButton(page), ...controls]) {
        boxes.push({ box: await boxOf(control), name: String(control) });
      }
      const centers = boxes.map(({ box }) => centerOf(box));
      const lefts = centers.map((center) => center.left);
      expect(lefts).toEqual(lefts.toSorted((one, other) => one - other));
      const heights = centers.map((center) => center.top);
      expect(Math.max(...heights) - Math.min(...heights)).toBeLessThanOrEqual(
        CENTER_TOLERANCE_IN_PIXELS,
      );
      for (const { box, name } of boxes) {
        expect(box.width, name).toBeGreaterThanOrEqual(targetSize);
        expect(box.height, name).toBeGreaterThanOrEqual(targetSize);
      }
      await expectClearHeader(page, boxes);
    }
  });
}

for (const size of wideViewports) {
  test(`the links stay between the name and the controls at ${sizeName(size)} @mouse`, async ({
    page,
  }) => {
    await page.setViewportSize(size);
    for (const path of [HOME_PATH, '/catalogo']) {
      await page.goto(path);
      await expect(menuButton(page)).toBeHidden();
      const boxes: NamedBox[] = [];
      for (const label of navigationLabels) {
        const link = mainNavigation(page).getByRole('link', { exact: true, name: label });
        await expect(link).toBeVisible();
        boxes.push({ box: await boxOf(link), name: label });
      }
      expect(new Set(boxes.map(({ box }) => box.y)).size).toBe(1);
      const navigation = await boxOf(mainNavigation(page));
      const [firstControl] = headerControls(page, path);
      const nameBox = await boxOf(brandName(page));
      const controlBox = await boxOf(firstControl);
      expect(navigation.x - nameBox.x - nameBox.width).toBeGreaterThanOrEqual(
        NAVIGATION_GAP_IN_PIXELS,
      );
      expect(controlBox.x - navigation.x - navigation.width).toBeGreaterThanOrEqual(
        NAVIGATION_GAP_IN_PIXELS,
      );
      await expectClearHeader(page, boxes);
    }
  });
}

for (const size of [laptopViewport, desktopViewport]) {
  test(`the name and the handle show in full at ${sizeName(size)}`, async ({ page }) => {
    await page.setViewportSize(size);
    await page.goto('/');
    await expect(brandName(page)).toHaveText(copy.text.storeName);
    const handle = headerHandle(page);
    await expect(handle).toBeVisible();
    expect(await hiddenTextWidth(brandName(page))).toBeLessThanOrEqual(TEXT_TOLERANCE_IN_PIXELS);
    expect(await hiddenTextWidth(handle)).toBeLessThanOrEqual(TEXT_TOLERANCE_IN_PIXELS);
    const nameBox = await boxOf(brandName(page));
    const handleBox = await boxOf(handle);
    expect(handleBox.y).toBeGreaterThanOrEqual(nameBox.y + nameBox.height);
    expect(handleBox.x).toBe(nameBox.x);
  });
}

for (const size of [narrowPhoneViewport, phoneViewport]) {
  test(`the handle leaves its room to the row at ${sizeName(size)}`, async ({ page }) => {
    await page.setViewportSize(size);
    await page.goto('/');
    await expect(headerHandle(page)).toBeHidden();
    await expect(brandName(page)).toBeVisible();
    await expect(brandName(page)).toHaveText(copy.text.storeName);
    expect(await hiddenTextWidth(brandName(page))).toBeLessThanOrEqual(TEXT_TOLERANCE_IN_PIXELS);
  });
}

for (const size of [narrowPhoneViewport, phoneViewport, laptopViewport, desktopViewport]) {
  test(`the bow of the logo shows whole at ${sizeName(size)}`, async ({ page }) => {
    await page.setViewportSize(size);
    await page.goto('/');
    const badge = page.getByRole('banner').locator('[data-part="brand-badge"]');
    const badgeBox = await boxOf(badge);
    const bowTop = await badge.evaluate((element) =>
      Number(getComputedStyle(element, '::after').top.replace('px', '')),
    );
    const header = await boxOf(page.getByRole('banner'));
    expect(badgeBox.y + bowTop).toBeGreaterThanOrEqual(header.y);
    expect(badgeBox.x).toBeGreaterThanOrEqual(0);
  });
}

test('the logo of the header and of the footer leads home', async ({ page }) => {
  await page.goto('/catalogo');
  await page.getByRole('banner').locator('[data-part="brand-name"]').click();
  await expect(page).toHaveURL(/\/$/u);
  await page.goto('/produtos/cofrinho');
  const main = page.getByRole('main');
  await main.press('End');
  const footerLink = page.getByRole('contentinfo').locator('[data-part="brand-name"]');
  await expect(footerLink).toBeInViewport();
  await footerLink.click();
  await expect(page).toHaveURL(/\/$/u);
});

function brandName(page: Page): Locator {
  return page.getByRole('banner').locator('[data-part="brand-name"]');
}

async function expectClearHeader(page: Page, boxes: ReadonlyArray<NamedBox>): Promise<void> {
  const header = await boxOf(page.getByRole('banner'));
  expect(header.height).toBeLessThanOrEqual(HEADER_HEIGHT_LIMIT_IN_PIXELS);
  const name = { box: await boxOf(brandName(page)), name: copy.text.storeName };
  expect(overlappingPairs([name, ...boxes])).toEqual([]);
  expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);
}

function headerControls(page: Page, path: string): [Locator, ...Locator[]] {
  const header = page.getByRole('banner');
  return [
    header.getByRole('switch'),
    ...(path === HOME_PATH ? [] : [cartOpener(page)]),
    header.getByRole('link', { name: copy.text.shopeeLabel }),
    header.getByRole('link', { name: copy.text.whatsappWord }),
  ];
}

function headerHandle(page: Page): Locator {
  return page.getByRole('banner').getByText(copy.text.instagramHandle);
}

function hiddenTextWidth(locator: Locator): Promise<number> {
  return locator.evaluate((element) => element.scrollWidth - element.clientWidth);
}
