import {
  FOOTER_BOTTOM_VIEWPORT_TOLERANCE_IN_PIXELS,
  SCROLL_SETTLE_MS,
} from '#tests/browser/helpers/visual-fixes-constants';
import { readScrollEndSettled } from '#tests/browser/helpers/visual-fixes-metrics';

const MAXIMUM_SCROLL_SETTLE_ATTEMPTS = 10;

export async function scrollMainToBottom(page) {
  const main = page.getByRole('main');
  await main.focus();
  await main.press('End');
  let previousPadding = '';
  let attempt = 0;
  while (attempt < MAXIMUM_SCROLL_SETTLE_ATTEMPTS) {
    const padding = await page.evaluate(
      readScrollEndSettled,
      FOOTER_BOTTOM_VIEWPORT_TOLERANCE_IN_PIXELS,
    );
    if (!padding) {
      previousPadding = '';
      await main.press('End');
    } else if (padding === previousPadding && previousPadding.length > 0) {
      return;
    } else {
      previousPadding = padding;
    }
    attempt += 1;
    await page.waitForTimeout(SCROLL_SETTLE_MS);
  }
  throw new Error('Page scroll did not settle at the footer');
}
