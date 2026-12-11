const { test, expect } = require("@playwright/test");
const HTTP_OK_STATUS = 200;
const HIGHLIGHT_COUNT = 4;
const DESKTOP_WIDTH_IN_PIXELS = 1280;
const PHONE_WIDTH_IN_PIXELS = 390;
const NARROW_WIDTH_IN_PIXELS = 320;
const VIEWPORT_HEIGHT_IN_PIXELS = 900;
const ART_EDGE_TOLERANCE_IN_PIXELS = 1;
const ROW_TOP_TOLERANCE_IN_PIXELS = 2;
const ART_RATIO_TOLERANCE = 0.02;
const SINGLE_ROW_COUNT = 1;
const MOBILE_GRID_ROW_COUNT = 2;

async function readHighlightCards(page) {
  return page.$$eval(
    '[data-part="home-highlights"] .home-kit',
    (elements, artEdgeTolerance) =>
      elements.map((element) => {
        const rect = element.getBoundingClientRect();
        const image = element.querySelector("img");
        const imageRect = image.getBoundingClientRect();
        const style = getComputedStyle(element);
        const contentWidth =
          rect.width -
          Number.parseFloat(style.paddingLeft) -
          Number.parseFloat(style.paddingRight) -
          Number.parseFloat(style.borderLeftWidth) -
          Number.parseFloat(style.borderRightWidth);
        return {
          artFitsContentWidth: Math.abs(imageRect.width - contentWidth) <= artEdgeTolerance,
          artNaturalRatio: image.naturalWidth / image.naturalHeight,
          artRatio: imageRect.width / imageRect.height,
          href: element.getAttribute("href"),
          interactiveDescendants: element.querySelectorAll("a, button, input, select, textarea")
            .length,
          objectFit: getComputedStyle(image).objectFit,
          tag: element.tagName,
          title: element.querySelector("b").textContent.trim(),
          top: Math.round(rect.top),
        };
      }),
    ART_EDGE_TOLERANCE_IN_PIXELS,
  );
}

function countRows(cards) {
  const rows = [];
  for (const card of cards) {
    if (!rows.some((top) => Math.abs(top - card.top) <= ROW_TOP_TOLERANCE_IN_PIXELS)) {
      rows.push(card.top);
    }
  }
  return rows.length;
}

test.describe("home highlighted catalog section", () => {
  test("home shows exactly 4 highlighted product cards, each one link to its product page", async ({
    page,
    request,
  }) => {
    await page.setViewportSize({
      height: VIEWPORT_HEIGHT_IN_PIXELS,
      width: DESKTOP_WIDTH_IN_PIXELS,
    });
    await page.goto("/");
    const cards = await readHighlightCards(page);
    expect(cards).toHaveLength(HIGHLIGHT_COUNT);
    for (const card of cards) {
      expect(card.tag).toBe("A");
      expect(card.interactiveDescendants).toBe(0);
      expect(card.href).toMatch(/^\/produtos\/[a-z0-9-]+$/);
      const response = await request.get(card.href);
      expect(response.status()).toBe(HTTP_OK_STATUS);
      const body = await response.text();
      const titleMatch = /<title>([^<|]+)/.exec(body);
      const pageTitle = titleMatch[1].replaceAll("&amp;", "&").trim();
      expect(pageTitle).toBe(card.title);
    }
    expect(new Set(cards.map((card) => card.href)).size).toBe(HIGHLIGHT_COUNT);
  });
  test("home highlights form one row on desktop and 2x2 on mobile without overflow", async ({
    page,
  }) => {
    await page.setViewportSize({
      height: VIEWPORT_HEIGHT_IN_PIXELS,
      width: DESKTOP_WIDTH_IN_PIXELS,
    });
    await page.goto("/");
    const desktopCards = await readHighlightCards(page);
    expect(desktopCards).toHaveLength(HIGHLIGHT_COUNT);
    expect(countRows(desktopCards)).toBe(SINGLE_ROW_COUNT);
    for (const width of [PHONE_WIDTH_IN_PIXELS, NARROW_WIDTH_IN_PIXELS]) {
      await page.setViewportSize({ height: VIEWPORT_HEIGHT_IN_PIXELS, width });
      const mobileCards = await readHighlightCards(page);
      expect(mobileCards).toHaveLength(HIGHLIGHT_COUNT);
      expect(countRows(mobileCards)).toBe(MOBILE_GRID_ROW_COUNT);
      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(scrollWidth).toBeLessThanOrEqual(width);
    }
  });
  test("home catalog link goes to the full catalog", async ({ page, request }) => {
    await page.goto("/");
    const link = page.locator('[data-part="home-catalog-link"]');
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute("href", "/catalogo");
    const response = await request.get("/catalogo");
    expect(response.status()).toBe(HTTP_OK_STATUS);
    const cardBottom = await page
      .locator('[data-part="home-highlights"] .home-kit')
      .last()
      .evaluate((element) => element.getBoundingClientRect().bottom + window.scrollY);
    const linkTop = await link.evaluate(
      (element) => element.getBoundingClientRect().top + window.scrollY,
    );
    expect(linkTop).toBeGreaterThan(cardBottom);
  });
  test("highlight card art fills its frame", async ({ page }) => {
    await page.goto("/");
    const cards = await readHighlightCards(page);
    for (const card of cards) {
      expect(card.objectFit).toBe("cover");
      expect(card.artFitsContentWidth).toBe(true);
      expect(Math.abs(card.artRatio - card.artNaturalRatio)).toBeLessThan(ART_RATIO_TOLERANCE);
    }
  });
  test("highlight cards show a visible focus outline from the keyboard", async ({ page }) => {
    await page.goto("/");
    const first = page.locator('[data-part="home-highlights"] .home-kit').first();
    await first.focus();
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Tab");
    const outline = await page.evaluate(() => {
      const element = document.activeElement;
      const style = getComputedStyle(element);
      return {
        isHighlight: element.matches('[data-part="home-highlights"] .home-kit'),
        style: style.outlineStyle,
        width: Number.parseFloat(style.outlineWidth),
      };
    });
    expect(outline.isHighlight).toBe(true);
    expect(outline.style).not.toBe("none");
    expect(outline.width).toBeGreaterThan(0);
  });
});
