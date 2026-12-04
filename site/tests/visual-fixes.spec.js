const { test, expect } = require("@playwright/test");
const PHONE_WIDTH_IN_PIXELS = 390;
const PHONE_HEIGHT_IN_PIXELS = 844;
const NARROW_WIDTH_IN_PIXELS = 320;
const DESKTOP_WIDTH_IN_PIXELS = 1280;
const DESKTOP_HEIGHT_IN_PIXELS = 800;
const CONTRAST_RATIO_MINIMUM = 4.5;
const RGB_CHANNEL_COUNT = 3;
const RGB_CHANNEL_MAX = 255;
const SCROLL_SETTLE_MS = 200;
const VISIBLE_BOX_MINIMUM_IN_PIXELS = 2;
const WCAG_CONTRAST_BIAS = 0.05;
const WCAG_GAMMA_BASE = 1.055;
const WCAG_GAMMA_BIAS = 0.055;
const WCAG_GAMMA_EXPONENT = 2.4;
const WCAG_LINEAR_DIVISOR = 12.92;
const WCAG_LINEAR_THRESHOLD = 0.03928;
const WCAG_LUMINANCE_BLUE = 0.0722;
const WCAG_LUMINANCE_GREEN = 0.7152;
const WCAG_LUMINANCE_RED = 0.2126;
function parseRgbTriplet(value) {
  const parts = value.match(/\d+/g)?.map(Number);
  if (!parts || parts.length < RGB_CHANNEL_COUNT) {
    return null;
  }
  return { b: parts[2], g: parts[1], r: parts[0] };
}

function luminance(channel) {
  const normalized = channel / RGB_CHANNEL_MAX;
  return normalized <= WCAG_LINEAR_THRESHOLD
    ? normalized / WCAG_LINEAR_DIVISOR
    : ((normalized + WCAG_GAMMA_BIAS) / WCAG_GAMMA_BASE) ** WCAG_GAMMA_EXPONENT;
}

function contrastRatio(foreground, background) {
  const first = parseRgbTriplet(foreground);
  const second = parseRgbTriplet(background);
  if (!first || !second) {
    return 0;
  }
  const firstLuminance =
    WCAG_LUMINANCE_RED * luminance(first.r) +
    WCAG_LUMINANCE_GREEN * luminance(first.g) +
    WCAG_LUMINANCE_BLUE * luminance(first.b);
  const secondLuminance =
    WCAG_LUMINANCE_RED * luminance(second.r) +
    WCAG_LUMINANCE_GREEN * luminance(second.g) +
    WCAG_LUMINANCE_BLUE * luminance(second.b);
  const lighter = Math.max(firstLuminance, secondLuminance);
  const darker = Math.min(firstLuminance, secondLuminance);
  return (lighter + WCAG_CONTRAST_BIAS) / (darker + WCAG_CONTRAST_BIAS);
}

function overlaps(left, right) {
  const width = Math.min(left.x + left.width, right.x + right.width) - Math.max(left.x, right.x);
  const height = Math.min(left.y + left.height, right.y + right.height) - Math.max(left.y, right.y);
  return width > VISIBLE_BOX_MINIMUM_IN_PIXELS && height > VISIBLE_BOX_MINIMUM_IN_PIXELS;
}

async function ensureDarkTheme(page) {
  const toggle = page.getByRole("switch", { name: /Modo/ });
  if ((await toggle.getAttribute("aria-label")) === "Modo claro") {
    await toggle.click();
  }
}

async function scrollMainToBottom(page) {
  await page.getByRole("contentinfo").scrollIntoViewIfNeeded();
  await page.waitForTimeout(SCROLL_SETTLE_MS);
}

test.describe("@visual-fixes", () => {
  test("the footer stays visible after scrolling main on home and catalog", async ({ page }) => {
    for (const url of ["/", "/catalogo.html"]) {
      await page.setViewportSize({
        height: PHONE_HEIGHT_IN_PIXELS,
        width: PHONE_WIDTH_IN_PIXELS,
      });
      await page.goto(url);
      await scrollMainToBottom(page);
      const footer = page.getByRole("contentinfo");
      await expect(footer).toBeVisible();
      const inView = await page.evaluate(() => {
        const mainNode = document.querySelector("main");
        const footerNode = document.querySelector("[role='contentinfo']");
        if (!mainNode || !footerNode) {
          return false;
        }
        const mainRect = mainNode.getBoundingClientRect();
        const footerRect = footerNode.getBoundingClientRect();
        return footerRect.top >= mainRect.top && footerRect.bottom <= mainRect.bottom + 1;
      });
      expect(inView).toBe(true);
    }
  });
  test("the mobile float band leaves scrollable space above it on home", async ({ page }) => {
    await page.setViewportSize({
      height: PHONE_HEIGHT_IN_PIXELS,
      width: PHONE_WIDTH_IN_PIXELS,
    });
    await page.goto("/");
    const mainRegion = page.getByRole("main");
    const mainBox = await mainRegion.boundingBox();
    const shortcutBand = await page.getByRole("navigation", { name: "Atalhos" }).boundingBox();
    expect(mainBox).toBeTruthy();
    expect(shortcutBand).toBeTruthy();
    expect(mainBox.y + mainBox.height - shortcutBand.y).toBeGreaterThanOrEqual(0);
    const catalogLink = page.getByRole("link", { name: "Ver catálogo" }).first();
    await catalogLink.scrollIntoViewIfNeeded();
    const catalogBox = await catalogLink.boundingBox();
    expect(overlaps(shortcutBand, catalogBox)).toBe(false);
  });
  test("dark theme cards keep readable contrast on home and cofrinho", async ({
    page,
  }, testInformation) => {
    test.skip(!testInformation.project.name.endsWith("-dark"), "dark theme");
    await page.setViewportSize({
      height: DESKTOP_HEIGHT_IN_PIXELS,
      width: DESKTOP_WIDTH_IN_PIXELS,
    });
    const selectorMap = {
      "/": [".process-card h2", ".composer-tools .sticker span"],
      "/produtos/cofrinho.html": [".theme-choices .sticker span"],
    };
    for (const [url, selectors] of Object.entries(selectorMap)) {
      await page.goto(url);
      await ensureDarkTheme(page);
      const samples = await page.evaluate((targets) => {
        const pairs = [];
        for (const selector of targets) {
          const node = document.querySelector(selector);
          if (!node) {
            continue;
          }
          const style = getComputedStyle(node);
          const parent = node.closest(".process-card, .sticker") || node.parentElement;
          const backgroundStyle = getComputedStyle(parent);
          pairs.push({
            background: backgroundStyle.backgroundColor,
            color: style.color,
          });
        }
        return pairs;
      }, selectors);
      const ratio = samples.length
        ? Math.min(...samples.map((sample) => contrastRatio(sample.color, sample.background)))
        : CONTRAST_RATIO_MINIMUM;
      expect(ratio).toBeGreaterThanOrEqual(CONTRAST_RATIO_MINIMUM);
    }
  });
  test("the home main does not overflow horizontally at desktop width", async ({ page }) => {
    await page.setViewportSize({
      height: DESKTOP_HEIGHT_IN_PIXELS,
      width: DESKTOP_WIDTH_IN_PIXELS,
    });
    await page.goto("/");
    const overflow = await page.evaluate(() => {
      const main = document.querySelector("main");
      if (!main) {
        return 0;
      }
      const bounds = main.getBoundingClientRect();
      let maxRight = bounds.left;
      for (const node of main.querySelectorAll("*")) {
        const box = node.getBoundingClientRect();
        if (box.width > 0) {
          maxRight = Math.max(maxRight, box.right);
        }
      }
      return maxRight - bounds.right;
    });
    expect(overflow).toBeLessThanOrEqual(0);
  });
  test("the header brand fits at 320px without truncation ellipsis", async ({ page }) => {
    await page.setViewportSize({
      height: PHONE_HEIGHT_IN_PIXELS,
      width: NARROW_WIDTH_IN_PIXELS,
    });
    await page.goto("/");
    const brandLink = page.getByRole("link", { name: /Ateliê Espaço Criativo/ }).first();
    await expect(brandLink).toBeVisible();
    const fits = await brandLink.evaluate((node) => {
      const label = node.querySelector("span:last-child");
      if (!label) {
        return false;
      }
      const style = getComputedStyle(label);
      return (
        style.textOverflow !== "ellipsis" &&
        style.whiteSpace !== "nowrap" &&
        label.textContent?.includes("Ateliê Espaço Criativo")
      );
    });
    expect(fits).toBe(true);
  });
});
