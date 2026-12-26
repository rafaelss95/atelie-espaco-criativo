import type { Page } from '#scripts/state';
import { closestPart, findPart, findParts } from '#scripts/elements';
import {
  currentOverlay,
  enterOverlay,
  followOverlay,
  leaveOverlay,
  placeAbovePage,
  settleOverlay,
} from '#scripts/overlay-history';
import { startOverlayPicture } from '#scripts/overlay-picture';
import { OVERLAY_OPENING_EVENT } from '#source/overlay';

export function startOverlays({ signal }: Page): void {
  const overlays = findParts('overlay', HTMLDialogElement);
  const show = (): void => {
    showCurrent(overlays);
  };
  for (const overlay of overlays) {
    startOverlay(overlay, signal);
    startOverlayPicture(overlay, signal);
  }
  for (const opener of findParts('overlay-open', HTMLButtonElement)) {
    const open = (): void => {
      const { overlay: route = '', view = '' } = opener.dataset;
      enterOverlay({ route, view });
      show();
    };
    opener.addEventListener('click', open, { signal });
  }
  settleOverlay(overlays.map(({ id }) => id));
  followOverlay(show, signal);
  show();
}

async function fadeAway(overlay: HTMLDialogElement): Promise<void> {
  overlay.toggleAttribute('data-closing', true);
  await Promise.allSettled(overlay.getAnimations().map(({ finished }) => finished));
  if (isClosing(overlay)) {
    overlay.close();
  }
}

function isClosing(overlay: HTMLDialogElement): boolean {
  return Object.hasOwn(overlay.dataset, 'closing');
}

function isOutside(target: EventTarget | null): boolean {
  return closestPart(target, 'overlay-body', HTMLElement) == null;
}

function openOverlay(overlay: HTMLDialogElement): void {
  overlay.toggleAttribute('data-closing', false);
  if (!overlay.open) {
    overlay.dispatchEvent(new Event(OVERLAY_OPENING_EVENT));
    overlay.showModal();
    overlay.focus();
  }
}

function showCurrent(overlays: ReadonlyArray<HTMLDialogElement>): void {
  const address = currentOverlay();
  for (const overlay of overlays) {
    if (overlay.id === address?.route) {
      openOverlay(overlay);
    } else if (overlay.open && !isClosing(overlay)) {
      fadeAway(overlay).catch(reportError);
    }
  }
}

function startOverlay(overlay: HTMLDialogElement, signal: AbortSignal): void {
  const close = (): void => {
    if (!isClosing(overlay)) {
      leaveOverlay();
      fadeAway(overlay).catch(reportError);
    }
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
  const finish = (): void => {
    if (isClosing(overlay)) {
      overlay.toggleAttribute('data-closing', false);
    } else if (!overlay.open && currentOverlay()?.route === overlay.id) {
      leaveOverlay();
    }
  };
  const notePress = ({ target }: PointerEvent): void => {
    isPressedOutside = isOutside(target);
  };
  overlay.addEventListener('click', placeAbovePage, { capture: true, signal });
  overlay.addEventListener('cancel', closeFromKeyboard, { signal });
  overlay.addEventListener('click', closeFromOutside, { signal });
  overlay.addEventListener('close', finish, { signal });
  overlay.addEventListener('pointerdown', notePress, { signal });
  findPart('overlay-close', HTMLButtonElement, overlay)?.addEventListener('click', close, {
    signal,
  });
}
