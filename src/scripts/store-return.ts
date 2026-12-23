import type { Store } from '#store/store-state.ts';
import { closestPart, findPart } from '#store/store-elements.ts';
import { readStored, StorageKind, writeStored } from '#store/store-storage.ts';

const PLACE_STORAGE_KEY = 'home-place';
const RETURN_STORAGE_KEY = 'home-return';

export function isReturningHome(): boolean {
  return readStored(StorageKind.SESSION, RETURN_STORAGE_KEY) != null;
}

export function returnToPlace({ signal }: Store): () => void {
  const main = document.querySelector('main');
  const isHome = findPart('start', HTMLElement) != null;
  document.addEventListener(
    'astro:before-preparation',
    ({ navigationType }) => {
      if (isHome && main?.isConnected === true) {
        writeStored(StorageKind.SESSION, PLACE_STORAGE_KEY, placeOf(main));
      } else if (navigationType === 'traverse') {
        writeStored(StorageKind.SESSION, RETURN_STORAGE_KEY, 'true');
      }
    },
    { signal },
  );
  document.addEventListener(
    'click',
    ({ target }) => {
      if (closestPart(target, 'back-link', HTMLAnchorElement) != null) {
        writeStored(StorageKind.SESSION, RETURN_STORAGE_KEY, 'true');
      }
    },
    { capture: true, signal },
  );
  const isReturning = isReturningHome();
  const place = readStored(StorageKind.SESSION, PLACE_STORAGE_KEY);
  if (!isHome || main == null) {
    return () => {};
  }
  writeStored(StorageKind.SESSION, RETURN_STORAGE_KEY, null);
  if (!isReturning || place == null) {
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
  const [index, distance] = place.split(':').map(Number);
  const section = [...main.children][index ?? 0];
  if (section == null) {
    return;
  }
  const shift = section.getBoundingClientRect().top - main.getBoundingClientRect().top;
  main.scrollTo({ behavior: 'instant', top: main.scrollTop + shift + (distance ?? 0) });
}
