export enum StorageKind {
  LOCAL = 'localStorage',
  SESSION = 'sessionStorage',
}

const LINE_BREAK_PATTERN = /\s*\n\s*/gu;
export const FIRST_PAINT_SCRIPT = `(${inOneLine(paintSavedTheme)})();`;
export const STUDENT_WISH_STORAGE_KEY = 'student-wish';

export function eraseStored(kind: StorageKind, key: string): void {
  try {
    storageOf(kind).removeItem(key);
  } catch {
    writeStored(kind, key, '');
  }
}

export function readStored(kind: StorageKind, key: string): string | null {
  try {
    return storageOf(kind).getItem(key);
  } catch {
    return null;
  }
}

export function savedStudentScript(totals: Totals): string {
  return `(${inOneLine(showSavedStudent)})('${STUDENT_WISH_STORAGE_KEY}', ${JSON.stringify(totals)});`;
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

function inOneLine(script: (...values: never[]) => void): string {
  return String(script).replaceAll(LINE_BREAK_PATTERN, ' ');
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

function showSavedStudent(key: string, totals: Totals): void {
  const checkbox = document.querySelector<HTMLInputElement>('[data-student-price]');
  try {
    if (document.body.dataset.pageReady != null || sessionStorage.getItem(key) !== 'true') {
      return;
    }
  } catch {
    return;
  }
  if (checkbox == null) {
    return;
  }
  checkbox.checked = true;
  for (const [part, total] of Object.entries(totals)) {
    for (const element of document.querySelectorAll(`[data-part="${part}"]`)) {
      element.textContent = total;
    }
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

type Totals = Record<string, string>;
