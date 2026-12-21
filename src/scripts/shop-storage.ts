export enum StorageKind {
  LOCAL = 'local',
  SESSION = 'session',
}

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

function storageOf(kind: StorageKind): Storage {
  switch (kind) {
    case StorageKind.LOCAL:
      return localStorage;
    case StorageKind.SESSION:
      return sessionStorage;
  }
}
