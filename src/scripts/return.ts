import { numberOrNull } from '@rafaelss95/toolkit/parsed-number';
import type { Page } from '#scripts/state';
import { closestPart } from '#scripts/elements';
import { readStored, StorageKind, writeStored } from '#scripts/storage';

const PLACE_STORAGE_KEY = 'page-place';
const RETURN_STORAGE_KEY = 'page-return';

export function isReturning(): boolean {
  return readStored(StorageKind.SESSION, RETURN_STORAGE_KEY) === location.pathname;
}

export function returnToPlace({ signal }: Page): () => void {
  const main = document.querySelector('main');
  const placeKey = `${PLACE_STORAGE_KEY}:${location.pathname}`;
  document.addEventListener(
    'astro:before-preparation',
    ({ navigationType, to }) => {
      if (main?.isConnected === true) {
        writeStored(StorageKind.SESSION, placeKey, placeOf(main));
      }
      if (navigationType === 'traverse') {
        writeStored(StorageKind.SESSION, RETURN_STORAGE_KEY, to.pathname);
      }
    },
    { signal },
  );
  document.addEventListener(
    'click',
    ({ target }) => {
      const link = closestPart(target, 'back-link', HTMLAnchorElement);
      if (link != null) {
        writeStored(StorageKind.SESSION, RETURN_STORAGE_KEY, link.pathname);
      }
    },
    { capture: true, signal },
  );
  const place = isReturning() ? readStored(StorageKind.SESSION, placeKey) : null;
  writeStored(StorageKind.SESSION, RETURN_STORAGE_KEY, null);
  if (main == null || place == null) {
    return () => {};
  }
  scrollToPlace(main, place);
  const top = main.scrollTop;
  return () => {
    if (main.scrollTop === top) {
      scrollToPlace(main, place);
    }
  };
}

function placeOf(main: HTMLElement): string {
  const { top } = main.getBoundingClientRect();
  const sections = [...main.children];
  const index = sections.findLastIndex((section) => section.getBoundingClientRect().top <= top);
  const sectionTop = sections[index]?.getBoundingClientRect().top ?? top;
  return `${String(index)}:${String(top - sectionTop)}`;
}

function scrollToPlace(main: HTMLElement, place: string): void {
  const [index = null, distance = null] = place.split(':').map((part) => numberOrNull(part));
  const section = index == null ? null : [...main.children][index];
  if (section == null || distance == null) {
    return;
  }
  const shift = section.getBoundingClientRect().top - main.getBoundingClientRect().top;
  main.scrollTo({ behavior: 'instant', top: main.scrollTop + shift + distance });
}
