import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { boxOf } from '#tests/browser/helpers/boxes';
import { cartDialog, openCart, saveKit } from '#tests/browser/helpers/cart';
import { mainNavigation, menuButton, reachableLink } from '#tests/browser/helpers/navigation';
import { scrollToEnd } from '#tests/browser/helpers/scroll';

const HEADER_TOLERANCE_IN_PIXELS = 2;
const SHOWN_UNDERLINE = 'matrix(1, 0, 0, 1, 0, 0)';
const faqLink = {
  heading: copy.text.faqSectionHeading,
  label: copy.text.faqNavigationLabel,
  part: 'duvidas-frequentes',
};
const sectionLinks = [
  faqLink,
  {
    heading: copy.text.aboutUsStoryHeading,
    label: copy.text.aboutUsNavigationLabel,
    part: 'nossa-historia',
  },
  {
    heading: copy.text.feedbacksSectionHeading,
    label: copy.text.feedbacksNavigationLabel,
    part: 'feedbacks',
  },
];

for (const path of ['/catalogo', '/produtos/tubete']) {
  test(`the questions link of ${path} reaches the questions of the home page`, async ({ page }) => {
    await page.goto(path);
    const link = await reachableLink(page, faqLink.label);
    await expect(link).toHaveAttribute('href', `/#${faqLink.part}`);
    await link.click();
    await expect(page).toHaveURL(new RegExp(`/#${faqLink.part}$`, 'u'));
    await expectReached(page, faqLink);
  });
}

for (const section of sectionLinks) {
  test(`the link to ${section.part} works from the end of the page`, async ({ page }) => {
    await page.goto('/');
    await scrollToEnd(page);
    const link = await reachableLink(page, section.label);
    await link.click();
    await expectReached(page, section);
  });
}

test('a link of the header closes the cart and reaches its section @mouse', async ({ page }) => {
  await saveKit(page);
  await page.goto('/');
  await openCart(page);
  await mainNavigation(page).getByRole('link', { name: faqLink.label }).click();
  await expect(cartDialog(page)).toBeHidden();
  await expectReached(page, faqLink);
});

test('the underline follows the section on the screen @mouse', async ({ page }) => {
  await page.goto('/');
  const link = mainNavigation(page).getByRole('link', { name: copy.text.processNavigationLabel });
  await link.click();
  await expect(link).toHaveAttribute('data-active', '');
  await expect
    .poll(() => link.evaluate((element) => getComputedStyle(element, '::after').transform))
    .toBe(SHOWN_UNDERLINE);
  const box = await boxOf(link);
  const underlineWidth = await link.evaluate((element) =>
    Number(getComputedStyle(element, '::after').width.replace('px', '')),
  );
  expect(Math.abs(underlineWidth - box.width)).toBeLessThanOrEqual(HEADER_TOLERANCE_IN_PIXELS);
  await scrollToEnd(page);
  await expect(link).not.toHaveAttribute('data-active', '');
  await expect(mainNavigation(page).locator('[data-active]')).toHaveCount(1);
});

test('the menu marks the questions at the end of the page', async ({ page }) => {
  await page.goto('/');
  await scrollToEnd(page);
  const link = await reachableLink(page, faqLink.label);
  await expect(link).toHaveAttribute('data-active', '');
});

test('the menu of the phone opens over the page and closes after a choice @touch', async ({
  page,
}) => {
  await page.goto('/');
  await menuButton(page).click();
  const navigation = mainNavigation(page);
  await expect(navigation).toHaveAttribute('data-open', '');
  await expect(navigation).toBeInViewport({ ratio: 1 });
  await navigation.getByRole('link', { name: copy.text.aboutUsNavigationLabel }).click();
  await expect(navigation).not.toHaveAttribute('data-open', '');
});

async function expectReached(page: Page, section: SectionLink): Promise<void> {
  const heading = page.getByRole('heading', { name: section.heading });
  await expect(heading).toBeInViewport();
  await expect
    .poll(async () => {
      const header = await boxOf(page.getByRole('banner'));
      const box = await boxOf(page.locator(`main [data-part="${section.part}"]`));
      return box.y - header.y - header.height;
    })
    .toBeGreaterThanOrEqual(-HEADER_TOLERANCE_IN_PIXELS);
  const link = page.locator('[data-part="site-navigation"] [data-active]');
  await expect(link).toHaveText(section.label);
}

type SectionLink = { heading: string; label: string; part: string };
