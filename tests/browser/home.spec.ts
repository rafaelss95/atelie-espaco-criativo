import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { ThemeName } from '#tests/browser/helpers/themes';

const SECTION_COUNT = 11;
const STEP_COUNT = 4;
const starColorByTheme = {
  [ThemeName.DARK]: 'rgb(255, 171, 0)',
  [ThemeName.LIGHT]: 'rgb(180, 83, 9)',
} as const satisfies Record<ThemeName, string>;

for (const theme of Object.values(ThemeName)) {
  test.describe(`the ${theme} theme`, () => {
    test.use({ colorScheme: theme });

    test('the feedbacks of the shop show on the home page', async ({ page }) => {
      await page.goto('/');
      const card = page.locator('[data-variant="feedback"]').first();
      await expect(card.locator('[data-part="feedback-text"]')).not.toBeEmpty();
      await expect(card.locator('[data-part="feedback-name"]')).not.toBeEmpty();
      await expect(card.locator('[data-part="feedback-stars"]')).toHaveCSS(
        'color',
        starColorByTheme[theme],
      );
    });
  });
}

test('the home page leaves out the feedback section without feedback', async ({ page }) => {
  await page.route('**/api/feedbacks', (route) => route.fulfill({ json: { feedbacks: [] } }));
  await page.goto('/');
  await expect(page.getByRole('heading', { name: copy.text.processIntro })).toBeVisible();
  await expect(page.getByRole('heading', { name: copy.text.feedbacksSectionHeading })).toHaveCount(
    0,
  );
});

test('a feedback leaves out the product and the place that the shop does not know', async ({
  page,
}) => {
  const shared = { rating: 5, text: 'Amei!' };
  const knownPlace = { city: 'Aracaju', countryDivision: 'SE' };
  const unknownPlace = { city: null, countryDivision: null };
  const feedbacks = [
    { ...shared, ...knownPlace, name: 'Ana', productName: 'Tubete' },
    { ...shared, ...unknownPlace, name: 'Bia', productName: null },
  ];
  await page.route('**/api/feedbacks', (route) => route.fulfill({ json: { feedbacks } }));
  await page.goto('/');
  const details = page.locator('[data-variant="feedback"] [data-part="feedback-details"]');
  await expect(details.first()).toHaveText('Tubete • Aracaju/SE');
  await expect(details.nth(1)).toBeEmpty();
});

test('no section of the home page repeats the icon of another', async ({ page }) => {
  await page.goto('/');
  const icons = page.locator('[data-part="chip"] svg');
  await expect(icons).toHaveCount(SECTION_COUNT);
  const sectionIcons = await icons.all();
  const drawings = await Promise.all(sectionIcons.map((icon) => icon.innerHTML()));
  expect(new Set(drawings).size).toBe(SECTION_COUNT);
});

test('what is only for reading does not react to a press @mouse', async ({ page }) => {
  await page.goto('/');
  const steps = page.getByRole('region', { name: copy.text.howWeFulfillOrdersHeading });
  await expect(steps.getByRole('listitem')).toHaveCount(STEP_COUNT);
  const step = steps.getByRole('listitem').first();
  await step.scrollIntoViewIfNeeded();
  await step.hover();
  await page.mouse.down();
  await expect(step).toHaveCSS('scale', 'none');
  await expect(step).not.toHaveCSS('cursor', 'pointer');
  await page.mouse.up();
});
