import type { Page } from '#scripts/state';
import {
  currentDialog,
  enterDialog,
  followDialog,
  leaveDialog,
  placeAbovePage,
  settleDialog,
} from '#scripts/dialog-history';
import { startDialogPicture } from '#scripts/dialog-picture';
import { closestPart, findPart, findParts } from '#scripts/elements';
import { DIALOG_OPENING_EVENT } from '#source/dialog';

export function startDialogs({ signal }: Page): void {
  const dialogs = findParts('dialog', HTMLDialogElement);
  const show = (): void => {
    showCurrent(dialogs);
  };
  for (const dialog of dialogs) {
    startDialog(dialog, signal);
    startDialogPicture(dialog, signal);
  }
  for (const opener of findParts('dialog-open', HTMLButtonElement)) {
    const open = (): void => {
      const { dialog: route = '', view = '' } = opener.dataset;
      enterDialog({ route, view });
      show();
    };
    opener.addEventListener('click', open, { signal });
  }
  settleDialog(dialogs.map(({ id }) => id));
  followDialog(show, signal);
  show();
}

async function fadeAway(dialog: HTMLDialogElement): Promise<void> {
  dialog.toggleAttribute('data-closing', true);
  await Promise.allSettled(dialog.getAnimations().map(({ finished }) => finished));
  if (isClosing(dialog)) {
    dialog.close();
  }
}

function isClosing(dialog: HTMLDialogElement): boolean {
  return Object.hasOwn(dialog.dataset, 'closing');
}

function isOutside(target: EventTarget | null): boolean {
  return closestPart(target, 'dialog-body', HTMLElement) == null;
}

function openDialog(dialog: HTMLDialogElement): void {
  dialog.toggleAttribute('data-closing', false);
  if (!dialog.open) {
    dialog.dispatchEvent(new Event(DIALOG_OPENING_EVENT));
    dialog.showModal();
    dialog.focus();
  }
}

function showCurrent(dialogs: ReadonlyArray<HTMLDialogElement>): void {
  const address = currentDialog();
  for (const dialog of dialogs) {
    if (dialog.id === address?.route) {
      openDialog(dialog);
    } else if (dialog.open && !isClosing(dialog)) {
      fadeAway(dialog).catch(reportError);
    }
  }
}

function startDialog(dialog: HTMLDialogElement, signal: AbortSignal): void {
  const close = (): void => {
    if (!isClosing(dialog)) {
      leaveDialog();
      fadeAway(dialog).catch(reportError);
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
    if (isClosing(dialog)) {
      dialog.toggleAttribute('data-closing', false);
    } else if (!dialog.open && currentDialog()?.route === dialog.id) {
      leaveDialog();
    }
  };
  const notePress = ({ target }: PointerEvent): void => {
    isPressedOutside = isOutside(target);
  };
  dialog.addEventListener('click', placeAbovePage, { capture: true, signal });
  dialog.addEventListener('cancel', closeFromKeyboard, { signal });
  dialog.addEventListener('click', closeFromOutside, { signal });
  dialog.addEventListener('close', finish, { signal });
  dialog.addEventListener('pointerdown', notePress, { signal });
  findPart('dialog-close', HTMLButtonElement, dialog)?.addEventListener('click', close, { signal });
}
