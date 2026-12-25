export enum StorageKind {
  LOCAL = 'localStorage',
  SESSION = 'sessionStorage',
}

export const FIRST_PAINT_SCRIPT = `(${String(paintSavedTheme).replaceAll(/\s*\n\s*/gu, ' ')})();`;

export function readStored(kind: StorageKind, key: string): string | null {
  try {
    return globalThis[kind].getItem(key);
  } catch {
    return null;
  }
}

export function writeStored(kind: StorageKind, key: string, value: string | null): void {
  try {
    if (value == null) {
      globalThis[kind].removeItem(key);
      return;
    }
    globalThis[kind].setItem(key, value);
  } catch {
    // The browser blocks storage in private windows, and the page works without it.
  }
}

function paintSavedTheme(): void {
  const { classList, dataset } = document.documentElement;
  classList.replace('before-script', 'javascript');
  dataset.theme = globalThis.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  try {
    const saved = localStorage.getItem('atelie-theme');
    dataset.theme = ['dark', 'light'].find((theme) => theme === saved) ?? dataset.theme;
  } catch {
    dataset.theme = 'light';
  }
}
