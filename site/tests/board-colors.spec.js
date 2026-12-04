const { test, expect } = require("@playwright/test");
const MINIMUM_TEXT_CONTRAST = 4.5;
const BOARD_COLORS = [
  { color: "azul", label: "Azul" },
  { color: "lilas", label: "Lilás" },
  { color: "dourado", label: "Dourado" },
];

function parseRgb(value) {
  const match = value.match(/rgba?\(([^)]+)\)/u);
  if (!match) {
    return null;
  }
  const parts = match[1].split(",").map((part) => Number(part.trim()));
  return { b: parts[2], g: parts[1], r: parts[0] };
}

function luminance(channel) {
  const normalized = channel / 255;
  return normalized <= 0.03928
    ? normalized / 12.92
    : ((normalized + 0.055) / 1.055) ** 2.4;
}

function contrastRatio(foreground, background) {
  const first = parseRgb(foreground);
  const second = parseRgb(background);
  if (!first || !second) {
    return 0;
  }
  const firstLuminance =
    0.2126 * luminance(first.r) + 0.7152 * luminance(first.g) + 0.0722 * luminance(first.b);
  const secondLuminance =
    0.2126 * luminance(second.r) + 0.7152 * luminance(second.g) + 0.0722 * luminance(second.b);
  const lighter = Math.max(firstLuminance, secondLuminance);
  const darker = Math.min(firstLuminance, secondLuminance);
  return (lighter + 0.05) / (darker + 0.05);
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
  const slate = page.getByRole("button", { exact: true, name: "Escreva no quadro" });
  await slate.scrollIntoViewIfNeeded();
  await slate.click();
  await expect(page.getByRole("textbox", { name: "Recado na arte" })).toBeVisible();
}

async function pickBoardColor(page, entry) {
  await page
    .getByRole("group", { name: "Cor principal" })
    .getByRole("button", { name: entry.label, exact: true })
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
