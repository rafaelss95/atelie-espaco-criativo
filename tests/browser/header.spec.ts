import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import type { NamedBox } from '#tests/browser/helpers/boxes';
import { copy } from '#source/copy';
import { INSTAGRAM_URL } from '#source/shop';
import { whatsappSiteHref } from '#source/whatsapp-href';
import {
  boxOf,
  centerOf,
  expectAsWideAsPage,
  expectInsideScreen,
  overlappingPairs,
} from '#tests/browser/helpers/boxes';
import { holdScripts } from '#tests/browser/helpers/hold-files';
import { chooseLargeBrowserFont, enlargeText } from '#tests/browser/helpers/letters';
import { mainNavigation, menuButton } from '#tests/browser/helpers/navigation';
import { tokenColor } from '#tests/browser/helpers/themes';
import {
  desktopViewport,
  laptopViewport,
  largeDesktopViewport,
  narrowPhoneViewport,
  phoneViewport,
  sizeName,
  smallPhoneViewport,
  tabletViewport,
} from '#tests/browser/helpers/viewports';

const CENTER_TOLERANCE_IN_PIXELS = 2;
const HEADER_HEIGHT_LIMIT_IN_PIXELS = 80;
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

test('the page keeps its place below the header when the scripts arrive @safari', async ({
  page,
}) => {
  const allowScripts = await holdScripts(page);
  await page.goto('/', { waitUntil: 'commit' });
  const content = page.getByRole('main');
  await expect(content).toBeVisible();
  const before = await boxOf(content);
  allowScripts();
  await expect(page.locator('body')).toHaveAttribute('data-page-ready', 'true');
  const after = await boxOf(content);
  expect(after.y).toBe(before.y);
});

for (const size of [narrowPhoneViewport, smallPhoneViewport, phoneViewport, laptopViewport]) {
  test(`the header keeps one row of controls in order at ${sizeName(size)} @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(size);
    const isNarrow = size.width === narrowPhoneViewport.width;
    const targetSize = isNarrow ? NARROW_TARGET_SIZE_IN_PIXELS : TARGET_SIZE_IN_PIXELS;
    await page.goto('/');
    const controls = headerControls(page);
    const boxes: NamedBox[] = [];
    for (const control of [menuButton(page), ...controls]) {
      boxes.push({ box: await boxOf(control), name: String(control) });
    }
    const centers = boxes.map(({ box }) => centerOf(box));
    const lefts = centers.map((center) => center.left);
    expect(lefts).toStrictEqual(lefts.toSorted((one, other) => one - other));
    const heights = centers.map((center) => center.top);
    expect(Math.max(...heights) - Math.min(...heights)).toBeLessThanOrEqual(
      CENTER_TOLERANCE_IN_PIXELS,
    );
    for (const { box, name } of boxes) {
      expect(box.width, name).toBeGreaterThanOrEqual(targetSize);
      expect(box.height, name).toBeGreaterThanOrEqual(targetSize);
    }
    await expectClearHeader(page, boxes);
  });
}

for (const size of [desktopViewport, largeDesktopViewport]) {
  test(`the links stay between the name and the controls at ${sizeName(size)} @mouse`, async ({
    page,
  }) => {
    await page.setViewportSize(size);
    await page.goto('/');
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

test('the narrowest phone orders with an icon that ends with the page @no-tablet', async ({
  page,
}) => {
  await page.setViewportSize(narrowPhoneViewport);
  await page.goto('/');
  const order = headerLink(page, copy.text.whatsappWord);
  await expect(order).toHaveText('');
  await expectAsWideAsPage(brandLogo(page), order.locator('svg'));
});

for (const size of [smallPhoneViewport, phoneViewport, largeDesktopViewport]) {
  test(`the header starts and ends with the page at ${sizeName(size)} @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(size);
    await page.goto('/');
    await expectAsWideAsPage(brandLogo(page), headerLink(page, copy.text.whatsappWord));
  });
}

for (const { hasIcon, hasWords, width } of [
  { hasIcon: true, hasWords: false, width: 356 },
  { hasIcon: false, hasWords: true, width: 357 },
  { hasIcon: false, hasWords: true, width: 384 },
  { hasIcon: true, hasWords: true, width: 385 },
]) {
  test(`the header orders with what fits at ${String(width)} pixels @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize({ height: phoneViewport.height, width });
    await page.goto('/');
    const order = headerLink(page, copy.text.whatsappWord);
    const icon = order.locator('svg');
    await expect(icon).toBeVisible({ visible: hasIcon });
    await expect(order.getByText(copy.text.orderLabel)).toBeVisible({ visible: hasWords });
    await expectAsWideAsPage(brandLogo(page), hasWords ? order : icon);
  });
}

test('the header order button stays in the page when a phone enlarges the letters @no-tablet @touch', async ({
  page,
}) => {
  await page.goto('/');
  const order = headerLink(page, copy.text.whatsappWord);
  const { height } = await boxOf(order);
  await enlargeText(page);
  await expect(async () => {
    const enlarged = await boxOf(order);
    expect(enlarged.height).toBeGreaterThan(height);
  }).toPass();
  await expectAsWideAsPage(brandLogo(page), order);
});

for (const size of [narrowPhoneViewport, smallPhoneViewport, phoneViewport]) {
  test(`the header fits the screen with a large browser font at ${sizeName(size)} @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(size);
    await chooseLargeBrowserFont(page);
    await page.goto('/');
    const boxes: NamedBox[] = [{ box: await boxOf(brandLogo(page)), name: 'logo' }];
    for (const control of [menuButton(page), ...headerControls(page)]) {
      await expectInsideScreen(control);
      boxes.push({ box: await boxOf(control), name: String(control) });
    }
    expect(overlappingPairs(boxes)).toStrictEqual([]);
  });
}

test('a small phone orders with the words of the button alone @no-tablet', async ({ page }) => {
  await page.setViewportSize(smallPhoneViewport);
  await page.goto('/');
  const order = headerLink(page, copy.text.whatsappWord);
  await expect(order.getByText(copy.text.orderLabel)).toBeVisible();
  await expect(order.locator('svg')).toBeHidden();
});

for (const size of [phoneViewport, tabletViewport, laptopViewport, desktopViewport]) {
  test(`the header orders with a green button at ${sizeName(size)} @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(size);
    await page.goto('/');
    const order = headerLink(page, copy.text.whatsappWord);
    await expect(order.getByText(copy.text.orderLabel)).toBeVisible();
    await expect(order.locator('svg')).toBeVisible();
    await expect(order).toHaveAttribute('href', whatsappSiteHref());
    await expect(order).toHaveCSS('background-color', await tokenColor(page, '--color-whatsapp'));
  });
}

test('the button of the header orders what the shopper chose @mouse', async ({ page }) => {
  await page.setViewportSize(desktopViewport);
  await page.goto('/catalogo/kit-basico');
  await page.getByRole('textbox', { name: copy.text.schoolLabelThemeLabel }).fill(THEME_NAME);
  await expect(headerLink(page, copy.text.whatsappWord)).toHaveAttribute(
    'href',
    new RegExp(THEME_NAME, 'u'),
  );
});

for (const size of [phoneViewport, desktopViewport]) {
  test(`Instagram opens only from its icon in the header at ${sizeName(size)} @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(size);
    await page.goto('/');
    await expect(headerLink(page, copy.text.instagramLabel)).toBeVisible();
    await expect(page.locator(`a[href="${INSTAGRAM_URL}"]`)).toHaveCount(1);
  });
}

for (const size of [narrowPhoneViewport, phoneViewport, laptopViewport, desktopViewport]) {
  test(`the logo shows whole at ${sizeName(size)} @no-tablet`, async ({ page }) => {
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
  await page.goto('/catalogo/cartela-avulsa');
  await brandLogo(page).click();
  await expect(page).toHaveURL(/\/$/u);
});

function brandLogo(page: Page): Locator {
  return page.getByRole('banner').locator('[data-part="logo"]');
}

async function expectClearHeader(page: Page, boxes: ReadonlyArray<NamedBox>): Promise<void> {
  const header = await boxOf(page.getByRole('banner'));
  expect(header.height).toBeLessThanOrEqual(HEADER_HEIGHT_LIMIT_IN_PIXELS);
  const logo = { box: await boxOf(brandLogo(page)), name: 'logo' };
  expect(overlappingPairs([logo, ...boxes])).toStrictEqual([]);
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
