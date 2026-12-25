import type { Page } from '#scripts/state';
import { closestPart, findPart, findParts } from '#scripts/elements';
import { startOverlayPicture } from '#scripts/overlay-picture';

export function startOverlays({ signal }: Page): void {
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

function isOutside(target: EventTarget | null): boolean {
  return closestPart(target, 'overlay-body', HTMLElement) == null;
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
  let isPressedOutside = false;
  const closeFromOutside = ({ target }: MouseEvent): void => {
    if (isPressedOutside && isOutside(target)) {
      close();
    }
  };
  const notePress = ({ target }: PointerEvent): void => {
    isPressedOutside = isOutside(target);
  };
  const open = (): void => {
    overlay.showModal();
    overlay.focus();
  };
  overlay.addEventListener('cancel', closeFromKeyboard, { signal });
  overlay.addEventListener('click', closeFromOutside, { signal });
  overlay.addEventListener('pointerdown', notePress, { signal });
  findPart('overlay-close', HTMLButtonElement, overlay)?.addEventListener('click', close, {
    signal,
  });
  opener.addEventListener('click', open, { signal });
}
