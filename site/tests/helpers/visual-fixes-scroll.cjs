const {
  FOOTER_BOTTOM_VIEWPORT_TOLERANCE_IN_PIXELS,
  SCROLL_SETTLE_MS,
} = require("#site/tests/helpers/visual-fixes-constants.cjs");
const { readScrollEndSettled } = require("#site/tests/helpers/visual-fixes-metrics.cjs");

const MAXIMUM_SCROLL_SETTLE_ATTEMPTS = 10;

async function scrollMainToBottom(page) {
  const main = page.getByRole("main");
  await main.focus();
  await main.press("End");
  let previousPadding = "";
  let attempt = 0;
  while (attempt < MAXIMUM_SCROLL_SETTLE_ATTEMPTS) {
    const padding = await page.evaluate(
      readScrollEndSettled,
      FOOTER_BOTTOM_VIEWPORT_TOLERANCE_IN_PIXELS,
    );
    if (!padding) {
      previousPadding = "";
      await main.press("End");
    } else if (padding === previousPadding && previousPadding.length > 0) {
      return;
    } else {
      previousPadding = padding;
    }
    attempt += 1;
    await page.waitForTimeout(SCROLL_SETTLE_MS);
  }
  throw new Error("Page scroll did not settle at the footer");
}

module.exports = { scrollMainToBottom };
