export enum StorageKind {
  LOCAL = 'localStorage',
  SESSION = 'sessionStorage',
}

export const FIRST_PAINT_SCRIPT = `(${String(paintSavedTheme).replaceAll(/\s*\n\s*/gu, ' ')})();`;

export function readStored(kind: StorageKind, key: string): string | null {
  try {
    return storageOf(kind).getItem(key);
  } catch {
    return null;
  }
}

export function writeStored(kind: StorageKind, key: string, value: string | null): void {
  try {
    if (value == null) {
      storageOf(kind).removeItem(key);
      return;
    }
    storageOf(kind).setItem(key, value);
  } catch {
    // The browser blocks storage in private windows, and the page works without it.
  }
}

function storageOf(kind: StorageKind): Storage {
  switch (kind) {
    case StorageKind.LOCAL:
      return localStorage;
    case StorageKind.SESSION:
      return sessionStorage;
  }
}

function paintSavedTheme(): void {
  const { classList, dataset } = document.documentElement;
  classList.replace('before-script', 'javascript');
  dataset.theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  try {
    const saved = localStorage.getItem('atelie-theme');
    dataset.theme = ['dark', 'light'].find((theme) => theme === saved) ?? dataset.theme;
  } catch {
    dataset.theme = 'light';
  }
}
