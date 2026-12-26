import type { DialogAddress } from '#source/dialog-address';
import { HISTORY_STEP_EVENT } from '#scripts/history-step';
import { dialogAddressFrom, dialogHref, pageHref } from '#source/dialog-address';

let lastHref = location.href;

export function currentDialog(): DialogAddress | null {
  return dialogAddressFrom(location.href);
}

export function enterDialog(address: DialogAddress): void {
  const state = { ...entryState(), isAbovePage: true };
  history.pushState(state, '', dialogHref(location.href, address));
  lastHref = location.href;
}

export function followDialog(show: () => void, signal: AbortSignal): void {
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

export function leaveDialog(): void {
  if (isAbovePage()) {
    history.back();
  } else {
    replaceHref(pageHref(location.href));
  }
}

export function nameDialogView(view: string): void {
  const address = currentDialog();
  if (address != null && address.view !== view) {
    replaceHref(dialogHref(location.href, { ...address, view }));
  }
}

export function placeAbovePage(): void {
  const address = currentDialog();
  if (address != null && !isAbovePage()) {
    replaceHref(pageHref(location.href));
    enterDialog(address);
  }
}

export function settleDialog(routes: ReadonlyArray<string>): void {
  const address = currentDialog();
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
