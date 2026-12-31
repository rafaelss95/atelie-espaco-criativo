import type { Page } from '#scripts/state';
import { findPart } from '#scripts/elements';
import { readStored, StorageKind, STUDENT_WISH_STORAGE_KEY, writeStored } from '#scripts/storage';

export function startStudentWish({ signal }: Page): void {
  findPart('student-call', HTMLElement)?.addEventListener(
    'click',
    () => {
      saveWish(true);
    },
    { signal },
  );
  document.addEventListener(
    'astro:before-swap',
    ({ newDocument }) => {
      showWish(newDocument);
    },
    { signal },
  );
  showWish(document)?.addEventListener(
    'change',
    ({ currentTarget }) => {
      if (currentTarget instanceof HTMLInputElement) {
        saveWish(currentTarget.checked);
      }
    },
    { signal },
  );
}

function saveWish(isWanted: boolean): void {
  writeStored(StorageKind.SESSION, STUDENT_WISH_STORAGE_KEY, String(isWanted));
}

function showWish(root: Document): HTMLInputElement | null {
  const checkbox = root.querySelector<HTMLInputElement>('[data-student-price]');
  const wish = readStored(StorageKind.SESSION, STUDENT_WISH_STORAGE_KEY);
  if (checkbox == null || wish == null) {
    return null;
  }
  checkbox.checked = wish === String(true);
  return checkbox;
}
