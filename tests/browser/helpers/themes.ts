import type { Page } from '@playwright/test';

const THEME_STORAGE_KEY = 'atelie-theme';

export enum ThemeName {
  DARK = 'dark',
  LIGHT = 'light',
}

export function projectTheme(run: TestRun): ThemeName {
  const scheme = run.project.use.colorScheme;
  return Object.values(ThemeName).find((theme) => theme === scheme) ?? ThemeName.LIGHT;
}

export async function saveTheme(page: Page, theme: ThemeName): Promise<void> {
  await page.addInitScript(
    ({ key, value }) => {
      localStorage.setItem(key, value);
    },
    { key: THEME_STORAGE_KEY, value: theme },
  );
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

type TestProject = { use: ThemeSettings };
type TestRun = { project: TestProject };
type ThemeSettings = { colorScheme?: string | null | undefined };
