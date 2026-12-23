import type { Locator } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { boxOf, horizontalOverflow } from '#tests/browser/helpers/boxes';
import { settle } from '#tests/browser/helpers/motion';
import { ThemeName } from '#tests/browser/helpers/themes';

const HOVER_LIFT_IN_PIXELS = 2;
const processSteps = [
  { animation: 'process-choose-cursor', icon: 'selection', part: 'selection-cursor' },
  { animation: 'process-personalize-write', icon: 'personalization', part: 'personalize-writing' },
  { animation: 'process-print-feed', icon: 'production', part: 'production-paper' },
  { animation: 'process-shipping-vehicle', icon: 'shipping', part: 'shipping-vehicle' },
];
const starColorByTheme = {
  [ThemeName.DARK]: 'rgb(255, 171, 0)',
  [ThemeName.LIGHT]: 'rgb(180, 83, 9)',
} as const satisfies Record<ThemeName, string>;

for (const theme of Object.values(ThemeName)) {
  test.describe(`the ${theme} theme`, () => {
    test.use({ colorScheme: theme });

    test('the feedbacks of the store show on the home page', async ({ page }) => {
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

test('a card that opens a page lifts under the pointer @mouse', async ({ page }) => {
  await page.goto('/');
  const kits = page.getByRole('region', { exact: true, name: copy.text.labelKitsPill });
  await expectLift(kits.getByRole('link').first());
});

test('what is only for reading does not react to a press @mouse', async ({ page }) => {
  await page.goto('/');
  const steps = page.getByRole('region', { name: copy.text.howWeFulfillOrdersHeading });
  await expect(steps.getByRole('article')).toHaveCount(processSteps.length);
  const step = steps.getByRole('article').first();
  await step.scrollIntoViewIfNeeded();
  await settle(step.page().locator('html'));
  await step.hover();
  await page.mouse.down();
  await expect(step).toHaveCSS('scale', 'none');
  await expect(step).not.toHaveCSS('cursor', 'pointer');
  await page.mouse.up();
});

test('each step of the process moves on its own', async ({ page }) => {
  await page.goto('/');
  for (const { animation, icon, part } of processSteps) {
    const picture = page.locator(`[data-icon="${icon}"]`);
    const moving = picture.locator(`[data-part="${part}"]`);
    await expect(moving).toHaveCSS('animation-name', animation);
    await expect(moving).toHaveCSS('animation-play-state', 'running');
  }
});

for (const path of ['/', '/etiquetas/cartela-avulsa', '/etiquetas/kit-basico']) {
  test(`the page ${path} stays inside the screen @safari`, async ({ page }) => {
    await page.goto(path);
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);
    const main = page.getByRole('main');
    expect(
      await main.evaluate((element) => element.scrollWidth - element.clientWidth),
    ).toBeLessThanOrEqual(0);
  });
}

async function expectLift(card: Locator): Promise<void> {
  await card.page().mouse.move(0, 0);
  await card.scrollIntoViewIfNeeded();
  await settle(card.page().locator('html'));
  await card.scrollIntoViewIfNeeded();
  const before = await boxOf(card);
  await card.hover();
  await expect
    .poll(async () => {
      const box = await boxOf(card);
      return before.y - box.y;
    })
    .toBeGreaterThan(HOVER_LIFT_IN_PIXELS);
}
