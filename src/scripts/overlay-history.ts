import type { OverlayAddress } from '#source/overlay-address';
import { HISTORY_STEP_EVENT } from '#scripts/history-step';
import { overlayAddressFrom, overlayHref, pageHref } from '#source/overlay-address';

let lastHref = location.href;

export function currentOverlay(): OverlayAddress | null {
  return overlayAddressFrom(location.href);
}

export function enterOverlay(address: OverlayAddress): void {
  const state = { ...entryState(), isAbovePage: true };
  history.pushState(state, '', overlayHref(location.href, address));
  lastHref = location.href;
}

export function followOverlay(show: () => void, signal: AbortSignal): void {
  const follow = (step: Event): void => {
    const from = lastHref;
    lastHref = location.href;
    if (from !== lastHref && pageHref(from) === pageHref(lastHref)) {
      step.preventDefault();
      show();
    }
  };
  document.addEventListener(HISTORY_STEP_EVENT, follow, { signal });
}

export function leaveOverlay(): void {
  if (isAbovePage()) {
    history.back();
  } else {
    replaceHref(pageHref(location.href));
  }
}

export function nameOverlayView(view: string): void {
  const address = currentOverlay();
  if (address != null && address.view !== view) {
    replaceHref(overlayHref(location.href, { ...address, view }));
  }
}

export function placeAbovePage(): void {
  const address = currentOverlay();
  if (address != null && !isAbovePage()) {
    replaceHref(pageHref(location.href));
    enterOverlay(address);
  }
}

export function settleOverlay(routes: ReadonlyArray<string>): void {
  const address = currentOverlay();
  lastHref = location.href;
  if (address != null && !routes.includes(address.route)) {
    replaceHref(pageHref(location.href));
  }
}

function entryState(): EntryState {
  const state: unknown = history.state;
  return typeof state === 'object' && state != null ? state : {};
}

function isAbovePage(): boolean {
  return entryState().isAbovePage === true;
}

function replaceHref(href: string): void {
  history.replaceState(history.state, '', href);
  lastHref = location.href;
}

type EntryState = { isAbovePage?: boolean };
