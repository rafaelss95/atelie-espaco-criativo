import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import type { NamedBox } from '#tests/browser/helpers/boxes';
import { copy } from '#source/copy';
import { INSTAGRAM_URL } from '#source/shop';
import { whatsappSiteOrderHref } from '#source/whatsapp-href';
import {
  boxOf,
  centerOf,
  expectAsWideAsPage,
  horizontalOverflow,
  overlappingPairs,
} from '#tests/browser/helpers/boxes';
import { mainNavigation, menuButton } from '#tests/browser/helpers/navigation';
import { tokenColor } from '#tests/browser/helpers/themes';
import {
  desktopViewport,
  laptopViewport,
  largeDesktopViewports,
  narrowPhoneViewport,
  phoneViewport,
  sizeName,
  tabletViewport,
} from '#tests/browser/helpers/viewports';

const CENTER_TOLERANCE_IN_PIXELS = 2;
const HEADER_HEIGHT_LIMIT_IN_PIXELS = 80;
const HOME_PATH = '/';
const NAVIGATION_GAP_IN_PIXELS = 16;
const NARROW_TARGET_SIZE_IN_PIXELS = 40;
const TARGET_SIZE_IN_PIXELS = 44;
const THEME_NAME = 'Capivara';
const navigationLabels = [
  copy.text.aboutUsNavigationLabel,
  copy.text.faqNavigationLabel,
  copy.text.feedbacksNavigationLabel,
  copy.text.processNavigationLabel,
  copy.text.schoolLabelsNavigationLabel,
];
const pagePaths = [HOME_PATH, '/etiquetas/cartela-avulsa', '/etiquetas/kit-basico'];

for (const size of [narrowPhoneViewport, phoneViewport, laptopViewport]) {
  test(`the header keeps one row of controls in order at ${sizeName(size)}`, async ({ page }) => {
    await page.setViewportSize(size);
    const isNarrow = size.width === narrowPhoneViewport.width;
    const targetSize = isNarrow ? NARROW_TARGET_SIZE_IN_PIXELS : TARGET_SIZE_IN_PIXELS;
    for (const path of pagePaths) {
      await page.goto(path);
      const controls = headerControls(page);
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

for (const size of [desktopViewport, ...largeDesktopViewports]) {
  test(`the links stay between the name and the controls at ${sizeName(size)} @mouse`, async ({
    page,
  }) => {
    await page.setViewportSize(size);
    for (const path of [HOME_PATH, '/etiquetas/kit-basico']) {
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
      const [firstControl] = headerControls(page);
      const logoBox = await boxOf(brandLogo(page));
      const controlBox = await boxOf(firstControl);
      expect(navigation.x - logoBox.x - logoBox.width).toBeGreaterThanOrEqual(
        NAVIGATION_GAP_IN_PIXELS,
      );
      expect(controlBox.x - navigation.x - navigation.width).toBeGreaterThanOrEqual(
        NAVIGATION_GAP_IN_PIXELS,
      );
      await expectClearHeader(page, boxes);
    }
  });

  test(`the links have the same room on both sides at ${sizeName(size)} @mouse`, async ({
    page,
  }) => {
    await page.setViewportSize(size);
    await page.goto('/');
    const logo = await boxOf(brandLogo(page));
    const links = await boxOf(mainNavigation(page));
    const [firstControl] = headerControls(page);
    const controls = await boxOf(firstControl);
    const roomBefore = links.x - logo.x - logo.width;
    const roomAfter = controls.x - links.x - links.width;
    expect(Math.abs(roomBefore - roomAfter)).toBeLessThanOrEqual(CENTER_TOLERANCE_IN_PIXELS);
  });
}

for (const size of [narrowPhoneViewport, phoneViewport]) {
  test(`the header starts and ends with the page at ${sizeName(size)}`, async ({ page }) => {
    await page.setViewportSize(size);
    await page.goto('/');
    const lastIcon = headerLink(page, copy.text.whatsappWord).locator('svg');
    await expectAsWideAsPage(brandLogo(page), lastIcon);
  });

  test(`the header orders with an icon at ${sizeName(size)}`, async ({ page }) => {
    await page.setViewportSize(size);
    await page.goto('/');
    await expect(headerLink(page, copy.text.whatsappWord)).toHaveText('');
  });
}

for (const size of largeDesktopViewports) {
  test(`the header starts and ends with the page at ${sizeName(size)}`, async ({ page }) => {
    await page.setViewportSize(size);
    await page.goto('/');
    await expectAsWideAsPage(brandLogo(page), headerLink(page, copy.text.whatsappWord));
  });
}

for (const size of [tabletViewport, laptopViewport, desktopViewport]) {
  test(`the header orders with a green button at ${sizeName(size)}`, async ({ page }) => {
    await page.setViewportSize(size);
    await page.goto('/');
    const order = headerLink(page, copy.text.whatsappWord);
    await expect(order.getByText(copy.text.orderLabel)).toBeVisible();
    await expect(order.locator('svg')).toBeVisible();
    await expect(order).toHaveAttribute('href', whatsappSiteOrderHref());
    await expect(order).toHaveCSS('background-color', await tokenColor(page, '--color-whatsapp'));
  });
}

test('the button of the header orders what the shopper chose @mouse', async ({ page }) => {
  await page.setViewportSize(desktopViewport);
  await page.goto('/etiquetas/kit-basico');
  await page.getByRole('textbox', { name: copy.text.schoolLabelThemeLabel }).fill(THEME_NAME);
  const order = page.locator('[data-part="label-order-link"]');
  await expect(order).toHaveAttribute('href', new RegExp(THEME_NAME, 'u'));
  const href = await order.getAttribute('href');
  await expect(headerLink(page, copy.text.whatsappWord)).toHaveAttribute('href', href ?? '');
});

for (const size of [phoneViewport, desktopViewport]) {
  test(`Instagram opens only from its icon in the header at ${sizeName(size)}`, async ({
    page,
  }) => {
    await page.setViewportSize(size);
    await page.goto('/');
    await expect(headerLink(page, copy.text.instagramLabel)).toBeVisible();
    await expect(page.locator(`a[href="${INSTAGRAM_URL}"]`)).toHaveCount(1);
  });
}

for (const size of [narrowPhoneViewport, phoneViewport, laptopViewport, desktopViewport]) {
  test(`the logo shows whole at ${sizeName(size)}`, async ({ page }) => {
    await page.setViewportSize(size);
    await page.goto('/');
    const logo = await boxOf(brandLogo(page));
    const header = await boxOf(page.getByRole('banner'));
    expect(logo.y).toBeGreaterThanOrEqual(header.y);
    expect(logo.y + logo.height).toBeLessThanOrEqual(header.y + header.height);
    expect(logo.x).toBeGreaterThanOrEqual(0);
  });
}

test('the logo leads home', async ({ page }) => {
  await page.goto('/etiquetas/cartela-avulsa');
  await brandLogo(page).click();
  await expect(page).toHaveURL(/\/$/u);
});

function brandLogo(page: Page): Locator {
  return page.getByRole('banner').locator('[data-part="brand-logo"]');
}

async function expectClearHeader(page: Page, boxes: ReadonlyArray<NamedBox>): Promise<void> {
  const header = await boxOf(page.getByRole('banner'));
  expect(header.height).toBeLessThanOrEqual(HEADER_HEIGHT_LIMIT_IN_PIXELS);
  const logo = { box: await boxOf(brandLogo(page)), name: 'logo' };
  expect(overlappingPairs([logo, ...boxes])).toEqual([]);
  expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);
}

function headerControls(page: Page): [Locator, ...Locator[]] {
  return [
    page.getByRole('banner').getByRole('switch'),
    headerLink(page, copy.text.instagramLabel),
    headerLink(page, copy.text.whatsappWord),
  ];
}

function headerLink(page: Page, name: string): Locator {
  return page.getByRole('banner').getByRole('link', { name });
}
