import type { Page } from '#scripts/state';
import { findPart, prefersReducedMotion } from '#scripts/elements';
import { readStored, StorageKind, writeStored } from '#scripts/storage';

const DARK_SCHEME_QUERY = '(prefers-color-scheme: dark)';
const THEME_COLOR_PROPERTY = '--theme-color';
const THEME_STORAGE_KEY = 'atelie-theme';
const THEME_TRANSITION_IN_MILLISECONDS = 520;

enum Theme {
  DARK = 'dark',
  LIGHT = 'light',
}

export function startTheme(page: Page): void {
  const toggle = findPart('theme-toggle', HTMLButtonElement);
  applyTheme(savedTheme() ?? preferredTheme());
  toggle?.addEventListener(
    'click',
    () => {
      const next = oppositeTheme(knownTheme(document.documentElement.dataset.theme) ?? Theme.LIGHT);
      writeStored(StorageKind.LOCAL, THEME_STORAGE_KEY, next);
      const isAnimated = !prefersReducedMotion();
      toggle.toggleAttribute('data-switching', isAnimated);
      switchTheme(next);
      globalThis.setTimeout(() => {
        delete toggle.dataset.switching;
      }, THEME_TRANSITION_IN_MILLISECONDS);
    },
    { signal: page.signal },
  );
  globalThis.matchMedia(DARK_SCHEME_QUERY).addEventListener(
    'change',
    () => {
      if (savedTheme() == null) {
        switchTheme(preferredTheme());
      }
    },
    { signal: page.signal },
  );
}

function applyTheme(theme: Theme): void {
  const isDark = theme === Theme.DARK;
  document.documentElement.dataset.theme = theme;
  const themeColor = getComputedStyle(document.documentElement)
    .getPropertyValue(THEME_COLOR_PROPERTY)
    .trim();
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (meta != null && themeColor.length > 0) {
    meta.content = themeColor;
  }
  const toggle = findPart('theme-toggle', HTMLButtonElement);
  if (toggle == null) {
    return;
  }
  const label = (isDark ? toggle.dataset.lightLabel : toggle.dataset.darkLabel) ?? '';
  toggle.setAttribute('aria-checked', String(isDark));
  toggle.setAttribute('aria-label', label);
  toggle.dataset.tooltip = label;
}

function knownTheme(value: string | null | undefined): Theme | null {
  return Object.values(Theme).find((theme) => theme === value) ?? null;
}

function oppositeTheme(theme: Theme): Theme {
  switch (theme) {
    case Theme.DARK:
      return Theme.LIGHT;
    case Theme.LIGHT:
      return Theme.DARK;
  }
}

function preferredTheme(): Theme {
  return globalThis.matchMedia(DARK_SCHEME_QUERY).matches ? Theme.DARK : Theme.LIGHT;
}

function savedTheme(): Theme | null {
  return knownTheme(readStored(StorageKind.LOCAL, THEME_STORAGE_KEY));
}

function switchTheme(theme: Theme): void {
  const running = new Set(document.getAnimations());
  applyTheme(theme);
  const colorChanges = document
    .getAnimations()
    .filter((animation) => animation instanceof CSSTransition && !running.has(animation));
  for (const colorChange of colorChanges) {
    colorChange.finish();
  }
}
