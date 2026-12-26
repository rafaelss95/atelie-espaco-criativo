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
  const checkbox = document.querySelector<HTMLInputElement>('[data-student-price]');
  const wish = readStored(StorageKind.SESSION, STUDENT_WISH_STORAGE_KEY);
  if (checkbox == null || wish == null) {
    return;
  }
  checkbox.checked = wish === String(true);
  checkbox.addEventListener(
    'change',
    () => {
      saveWish(checkbox.checked);
    },
    { signal },
  );
}

function saveWish(isWanted: boolean): void {
  writeStored(StorageKind.SESSION, STUDENT_WISH_STORAGE_KEY, String(isWanted));
}
