const { test, expect } = require("@playwright/test");
const DESKTOP_WIDTH_IN_PIXELS = 1280;
const EXTRA_WIDE_DESKTOP_WIDTH_IN_PIXELS = 1920;
const MINIMUM_EXTRA_GAP_IN_PIXELS = 2;
const PAGE_PATHS = ["/", "/catalogo.html"];
const PICTURED_DESKTOP_WIDTH_IN_PIXELS = 1440;
const THEME_MODES = ["dark", "light"];
const VIEWPORT_HEIGHT_IN_PIXELS = 800;
const WIDE_DESKTOP_WIDTH_IN_PIXELS = 1680;
const WIDTHS_IN_PIXELS = [
  DESKTOP_WIDTH_IN_PIXELS,
  PICTURED_DESKTOP_WIDTH_IN_PIXELS,
  WIDE_DESKTOP_WIDTH_IN_PIXELS,
  EXTRA_WIDE_DESKTOP_WIDTH_IN_PIXELS,
];

async function openPage(page, path, mode, width) {
  await page.setViewportSize({ height: VIEWPORT_HEIGHT_IN_PIXELS, width });
  await page.addInitScript((theme) => {
    localStorage.setItem("atelie-theme", theme);
  }, mode);
  await page.goto(path);
}

async function readActionGaps(page) {
  return page.evaluate(() => {
    const visibleRight = (element) => {
      const label = element.querySelector(".theme-switch-label");
      if (label != null && label.getClientRects().length > 0) {
        const range = document.createRange();
        range.selectNodeContents(label);
        return range.getBoundingClientRect().right;
      }
      return element.getBoundingClientRect().right;
    };
    const items = [...document.querySelectorAll(".header .header-actions > *")]
      .filter((element) => element.getBoundingClientRect().width > 0)
      .map((element) => ({
        left: element.getBoundingClientRect().left,
        right: visibleRight(element),
      }))
      .sort((left, right) => left.left - right.left);
    const gaps = items.slice(1).map((item, index) => item.left - items[index].right);
    const [toggleToCart, ...iconGaps] = gaps;
    return { iconGaps, itemCount: items.length, toggleToCart };
  });
}

for (const path of PAGE_PATHS) {
  for (const mode of THEME_MODES) {
    test(`the theme toggle sits further from the cart than the header icons sit from each other on ${path} in ${mode} mode`, async ({
      page,
    }, information) => {
      test.skip(information.project.name.includes("mobile"), "desktop header only");
      for (const width of WIDTHS_IN_PIXELS) {
        await openPage(page, path, mode, width);
        const gaps = await readActionGaps(page);
        const label = `${path} ${mode} ${width}`;
        expect(gaps.iconGaps.length, label).toBeGreaterThan(0);
        for (const iconGap of gaps.iconGaps) {
          expect(gaps.toggleToCart, label).toBeGreaterThanOrEqual(
            iconGap + MINIMUM_EXTRA_GAP_IN_PIXELS,
          );
        }
      }
    });
  }
}
