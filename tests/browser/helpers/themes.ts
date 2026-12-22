import type { Page } from '@playwright/test';

const THEME_STORAGE_KEY = 'atelie-theme';

export enum ThemeName {
  DARK = 'dark',
  LIGHT = 'light',
}

export async function saveTheme(page: Page, theme: ThemeName): Promise<void> {
  await page.addInitScript(
    ({ key, value }) => {
      localStorage.setItem(key, value);
    },
    { key: THEME_STORAGE_KEY, value: theme },
  );
}

export function themeOf(colorScheme: string | null | undefined): ThemeName {
  return Object.values(ThemeName).find((theme) => theme === colorScheme) ?? ThemeName.LIGHT;
}

export function tokenColor(page: Page, token: string): Promise<string> {
  return page.evaluate((name) => {
    const probe = document.createElement('span');
    probe.style.color = `var(${name})`;
    document.body.append(probe);
    const { color } = getComputedStyle(probe);
    probe.remove();
    return color;
  }, token);
}
