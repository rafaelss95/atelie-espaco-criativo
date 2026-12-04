const { test, expect } = require("@playwright/test");
const MINIMUM_TEXT_CONTRAST = 4.5;
const RGB_CHANNEL_MAX = 255;
const WCAG_LINEAR_THRESHOLD = 0.03928;
const WCAG_LINEAR_DIVISOR = 12.92;
const WCAG_GAMMA_BIAS = 0.055;
const WCAG_GAMMA_BASE = 1.055;
const WCAG_GAMMA_EXPONENT = 2.4;
const WCAG_LUMINANCE_RED = 0.2126;
const WCAG_LUMINANCE_GREEN = 0.7152;
const WCAG_LUMINANCE_BLUE = 0.0722;
const WCAG_CONTRAST_BIAS = 0.05;
const BOARD_COLORS = [
  { color: "azul", label: "Azul" },
  { color: "lilas", label: "Lilás" },
  { color: "dourado", label: "Dourado" },
];

function parseRgb(value) {
  const srgbMatch = value.match(/color\(srgb ([^)]+)\)/u);
  if (srgbMatch) {
    const channels = srgbMatch[1].split(/\s+/u).map((part) => Number(part) * RGB_CHANNEL_MAX);
    return { b: channels[2], g: channels[1], r: channels[0] };
  }
  const match = value.match(/rgba?\(([^)]+)\)/u);
  if (!match) {
    return null;
  }
  const parts = match[1].split(",").map((part) => Number(part.trim()));
  return { b: parts[2], g: parts[1], r: parts[0] };
}

function luminance(channel) {
  const normalized = channel / RGB_CHANNEL_MAX;
  return normalized <= WCAG_LINEAR_THRESHOLD
    ? normalized / WCAG_LINEAR_DIVISOR
    : ((normalized + WCAG_GAMMA_BIAS) / WCAG_GAMMA_BASE) ** WCAG_GAMMA_EXPONENT;
}

function contrastRatio(foreground, background) {
  const first = parseRgb(foreground);
  const second = parseRgb(background);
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

async function ensureDarkTheme(page) {
  const toggle = page.getByRole("switch", { name: /Modo/ });
  if ((await toggle.getAttribute("aria-label")) === "Modo claro") {
    await toggle.click();
  }
}

async function addBoardText(page, theme) {
  await page.goto("/");
  if (theme === "dark") {
    await ensureDarkTheme(page);
  }
  const slate = page.getByRole("button", { exact: true, name: "Texto" });
  await slate.scrollIntoViewIfNeeded();
  await slate.click();
  await expect(page.getByRole("textbox", { name: "Recado na arte" })).toBeVisible();
}

async function pickBoardColor(page, entry) {
  await page
    .getByRole("group", { name: "Cor principal" })
    .getByRole("button", { exact: true, name: entry.label })
    .click();
}

async function paintedTextColor(locator) {
  return locator.evaluate((node) => {
    const styles = getComputedStyle(node);
    const fill = styles.getPropertyValue("-webkit-text-fill-color").trim();
    return fill.length > 0 && fill !== "rgba(0, 0, 0, 0)" ? fill : styles.color;
  });
}

for (const theme of ["light", "dark"]) {
  for (const entry of BOARD_COLORS) {
    test(`board ${entry.color} text contrast in ${theme} theme`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme });
      await addBoardText(page, theme);
      await pickBoardColor(page, entry);
      const text = page.getByRole("textbox", { name: "Recado na arte" });
      const background = await text.evaluate((node) => getComputedStyle(node).backgroundColor);
      const fill = await paintedTextColor(text);
      expect(contrastRatio(fill, background)).toBeGreaterThanOrEqual(MINIMUM_TEXT_CONTRAST);
    });
  }
}
