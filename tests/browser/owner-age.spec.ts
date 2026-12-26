import { expect, test } from '@playwright/test';

test('the story shows the age of the day of the visit', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-02-04T09:00:00-03:00'));
  await page.goto('/');
  await expect(page.getByText('tenho 26 anos e sou')).toBeVisible();
});
