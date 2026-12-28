import { expect, test } from '@playwright/test';
import { labelOrderName, schoolLabelSchool } from '#source/copy';
import { orderMessage } from '#tests/browser/helpers/order-message';

const CHILD_NAME = 'Helena';
const KIT_PATH = '/catalogo/kit-basico';
const SCHOOL_NAME = 'Colégio Nossa Senhora de Lourdes';

test('an order without a school says nothing about one', async ({ page }) => {
  await page.goto(KIT_PATH);
  await page.locator('[name="person-name"]').fill(CHILD_NAME);
  const message = await orderMessage(page);
  expect(message).toContain(labelOrderName(CHILD_NAME));
  expect(message).not.toContain(schoolLabelSchool(''));
});

test('the school takes its capital letters in the message at once and in its field on the way out', async ({
  page,
}) => {
  await page.goto(KIT_PATH);
  const school = page.locator('[name="person-school"]');
  await school.pressSequentially(SCHOOL_NAME.toLowerCase());
  await expect(school).toHaveValue(SCHOOL_NAME.toLowerCase());
  await expect.poll(() => orderMessage(page)).toContain(schoolLabelSchool(SCHOOL_NAME));
  await school.blur();
  await expect(school).toHaveValue(SCHOOL_NAME);
});
