import { expect } from '@playwright/test';
import {
  PERSONALIZATION_ART_WAIT_MS,
  PERSONALIZATION_LABEL_BOUNDS_TOLERANCE_IN_PIXELS,
  PERSONALIZATION_PREVIEW_AGE_VALUE,
  PERSONALIZATION_PREVIEW_LONG_NAME,
  PERSONALIZATION_PREVIEW_MAXIMUM_NAME_LINES,
  PERSONALIZATION_PREVIEW_THEME_PRINCESS_VALUE,
} from '#tests/browser/helpers/visual-fixes-constants';
import {
  personalizationLabelBoundsMetrics,
  personalizationSvgPathMetrics,
} from '#tests/browser/helpers/visual-fixes-metrics';

export async function ensureDarkTheme(page) {
  const toggle = page.getByRole('switch', { name: /modo/iu });
  if ((await toggle.getAttribute('aria-label')) === 'Mudar para modo escuro') {
    await toggle.click();
  }
}

export async function ensureLightTheme(page) {
  const toggle = page.getByRole('switch', { name: /modo/iu });
  if ((await toggle.getAttribute('aria-label')) === 'Mudar para modo claro') {
    await toggle.click();
  }
}

export async function personalizationPreviewStageScreenshot(page, filePath) {
  const stage = page.getByRole('group', { name: /Prévia do kit/i });
  await stage.scrollIntoViewIfNeeded();
  await stage.screenshot({ path: filePath });
}

const COPY_NAME_LABEL_PATTERN = /Nome/i;

export async function fillPersonalizationPreviewExample(page) {
  await page
    .getByRole('textbox', { name: COPY_NAME_LABEL_PATTERN })
    .fill(PERSONALIZATION_PREVIEW_LONG_NAME);
  await page.getByLabel(/Idade/i).fill(PERSONALIZATION_PREVIEW_AGE_VALUE);
  await page.getByRole('radio', { name: PERSONALIZATION_PREVIEW_THEME_PRINCESS_VALUE }).click();
  await page.waitForTimeout(PERSONALIZATION_ART_WAIT_MS);
}

export async function assertPersonalizationThemeLoop(page, themeValues) {
  let previousTheme = '';
  for (const themeValue of themeValues) {
    await page.getByRole('radio', { name: themeValue }).click();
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
    expect(metrics.lineCount).toBeLessThanOrEqual(PERSONALIZATION_PREVIEW_MAXIMUM_NAME_LINES);
    expect(metrics.theme).toBeTruthy();
    if (previousTheme) {
      expect(metrics.theme).not.toBe(previousTheme);
    }
    previousTheme = metrics.theme;
  }
}
