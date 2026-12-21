export enum StorageKind {
  LOCAL = 'local',
  SESSION = 'session',
}

export const firstPaintScript = `(${String(paintSavedTheme).replaceAll(/\s*\n\s*/gu, ' ')})();`;

export function readStored(kind: StorageKind, key: string): string | null {
  try {
    return storageOf(kind).getItem(key);
  } catch {
    return null;
  }
}

export function writeStored(kind: StorageKind, key: string, value: string | null): void {
  try {
    if (value == null || value.length === 0) {
      storageOf(kind).removeItem(key);
      return;
    }
    storageOf(kind).setItem(key, value);
  } catch {
    // The browser blocks storage in private windows, and the shop works without it.
  }
}

function paintSavedTheme(): void {
  const { classList, dataset } = document.documentElement;
  classList.replace('before-script', 'javascript');
  dataset.season = 'natal';
  dataset.theme = globalThis.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  try {
    const saved = localStorage.getItem('atelie-theme');
    dataset.theme = ['dark', 'light'].find((theme) => theme === saved) ?? dataset.theme;
  } catch {
    dataset.theme = 'light';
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
