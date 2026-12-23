import type { Store } from '#store/store-state.ts';
import { closestPart, findPart, findParts } from '#store/store-elements.ts';
import { startOverlayPicture } from '#store/store-overlay-picture.ts';

export function startOverlays({ signal }: Store): void {
  for (const opener of findParts('overlay-open', HTMLButtonElement)) {
    const overlay = document.querySelector(`#${opener.dataset.overlay ?? ''}`);
    if (overlay instanceof HTMLDialogElement) {
      startOverlay(opener, overlay, signal);
      startOverlayPicture(overlay, signal);
    }
  }
}

async function fadeAway(overlay: HTMLDialogElement): Promise<void> {
  overlay.toggleAttribute('data-closing', true);
  await Promise.allSettled(overlay.getAnimations().map(({ finished }) => finished));
  overlay.close();
  overlay.toggleAttribute('data-closing', false);
}

function startOverlay(
  opener: HTMLButtonElement,
  overlay: HTMLDialogElement,
  signal: AbortSignal,
): void {
  const close = (): void => {
    void fadeAway(overlay);
  };
  const closeFromKeyboard = (event: Event): void => {
    event.preventDefault();
    close();
  };
  const closeFromOutside = ({ target }: MouseEvent): void => {
    if (closestPart(target, 'overlay-body', HTMLElement) == null) {
      close();
    }
  };
  const open = (): void => {
    overlay.showModal();
  };
  overlay.addEventListener('cancel', closeFromKeyboard, { signal });
  overlay.addEventListener('click', closeFromOutside, { signal });
  findPart('overlay-close', HTMLButtonElement, overlay)?.addEventListener('click', close, {
    signal,
  });
  opener.addEventListener('click', open, { signal });
}
