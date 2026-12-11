const {
  PERSONALIZATION_ART_WAIT_MS,
  PERSONALIZATION_LABEL_BOUNDS_TOLERANCE_IN_PIXELS,
  PERSONALIZATION_PREVIEW_AGE_VALUE,
  PERSONALIZATION_PREVIEW_LONG_NAME,
  PERSONALIZATION_PREVIEW_MAX_NAME_LINES,
  PERSONALIZATION_PREVIEW_THEME_PRINCESS_VALUE,
} = require("#site/tests/helpers/visual-fixes-constants.cjs");
const {
  personalizationLabelBoundsMetrics,
  personalizationSvgPathMetrics,
} = require("#site/tests/helpers/visual-fixes-metrics.cjs");
const { expect } = require("@playwright/test");

async function ensureDarkTheme(page) {
  const toggle = page.getByRole("switch", { name: /Modo/ });
  if ((await toggle.getAttribute("aria-label")) === "Mudar para modo escuro") {
    await toggle.click();
  }
}

async function ensureLightTheme(page) {
  const toggle = page.getByRole("switch", { name: /Modo/ });
  if ((await toggle.getAttribute("aria-label")) === "Mudar para modo claro") {
    await toggle.click();
  }
}

async function personalizationPreviewStageScreenshot(page, filePath) {
  const stage = page.getByRole("group", { name: /Prévia do kit/i });
  await stage.scrollIntoViewIfNeeded();
  await stage.screenshot({ path: filePath });
}

const copyNameLabelPattern = /Nome/i;

async function fillPersonalizationPreviewExample(page) {
  await page
    .getByRole("textbox", { name: copyNameLabelPattern })
    .fill(PERSONALIZATION_PREVIEW_LONG_NAME);
  await page.getByLabel(/Idade/i).fill(PERSONALIZATION_PREVIEW_AGE_VALUE);
  await page.getByRole("radio", { name: PERSONALIZATION_PREVIEW_THEME_PRINCESS_VALUE }).click();
  await page.waitForTimeout(PERSONALIZATION_ART_WAIT_MS);
}

async function assertPersonalizationThemeLoop(page, themeValues) {
  let previousTheme = "";
  for (const themeValue of themeValues) {
    await page.getByRole("radio", { name: themeValue }).click();
    await page.waitForTimeout(PERSONALIZATION_ART_WAIT_MS);
    const pathMetrics = await page.evaluate(personalizationSvgPathMetrics);
    expect(pathMetrics.ok).toBe(true);
    expect(pathMetrics.undefinedPath).toBe(false);
    expect(pathMetrics.hasMark).toBe(true);
    const metrics = await page.evaluate(
      personalizationLabelBoundsMetrics,
      PERSONALIZATION_LABEL_BOUNDS_TOLERANCE_IN_PIXELS,
    );
    expect(metrics.ok).toBe(true);
    expect(metrics.inside).toBe(true);
    expect(metrics.lineCount).toBeLessThanOrEqual(PERSONALIZATION_PREVIEW_MAX_NAME_LINES);
    expect(metrics.theme).toBeTruthy();
    if (previousTheme) {
      expect(metrics.theme).not.toBe(previousTheme);
    }
    previousTheme = metrics.theme;
  }
}

module.exports = {
  assertPersonalizationThemeLoop,
  ensureDarkTheme,
  ensureLightTheme,
  fillPersonalizationPreviewExample,
  personalizationPreviewStageScreenshot,
};
