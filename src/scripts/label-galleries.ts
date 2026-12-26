import type { Page } from '#scripts/state';
import { currentDialog, nameDialogView } from '#scripts/dialog-history';
import { findPart, findParts } from '#scripts/elements';
import { LabelGallery } from '#scripts/label-gallery';
import { isWrittenOnLabels } from '#scripts/order-words';
import { startPhotoZoom } from '#scripts/photo-zoom';
import { DIALOG_OPENING_EVENT } from '#source/dialog';

const CHOSEN_SIZE_SELECTOR = 'input[data-mark]:checked';
const stepByKey = new Map([
  ['ArrowLeft', -1],
  ['ArrowRight', 1],
]);

export function startLabelGalleries({ signal }: Page): void {
  const roots = findParts('label-gallery', HTMLElement);
  const pageRoot = roots.find((root) => root.closest('dialog') == null);
  const pageGallery = pageRoot == null ? null : startGallery(pageRoot, signal);
  if (pageGallery != null) {
    pageGallery.showView('');
    startNamePhoto(pageGallery, signal);
    startSizeChoice(pageGallery, signal);
  }
  for (const root of roots) {
    const dialog = root.closest('dialog');
    if (dialog != null) {
      startDialogGallery(root, dialog, pageGallery, signal);
    }
  }
}

function startDialogGallery(
  root: HTMLElement,
  dialog: HTMLDialogElement,
  pageGallery: LabelGallery | null,
  signal: AbortSignal,
): void {
  const gallery = startGallery(root, signal, nameDialogView);
  if (gallery == null) {
    return;
  }
  const close = (): void => {
    pageGallery?.showView(gallery.view);
  };
  const open = (): void => {
    gallery.showView(currentDialog()?.view ?? '');
    nameDialogView(gallery.view);
  };
  const step = (event: KeyboardEvent): void => {
    const distance = stepByKey.get(event.key);
    if (distance != null && !event.defaultPrevented) {
      event.preventDefault();
      gallery.pass(distance);
    }
  };
  dialog.addEventListener('close', close, { signal });
  dialog.addEventListener('keydown', step, { signal });
  dialog.addEventListener(DIALOG_OPENING_EVENT, open, { signal });
}

function startGallery(
  root: HTMLElement,
  signal: AbortSignal,
  onShow: (view: string) => void = () => {},
): LabelGallery | null {
  const frame = findPart('gallery-frame', HTMLElement, root);
  const surface = findPart('gallery-surface', HTMLElement, root);
  const track = findPart('gallery-track', HTMLElement, root);
  if (frame == null || surface == null || track == null) {
    return null;
  }
  const gallery = new LabelGallery(root, { frame, onShow, surface, track });
  gallery.start(signal);
  startPhotoZoom({ frame, track }, signal);
  return gallery;
}

function startNamePhoto(gallery: LabelGallery, signal: AbortSignal): void {
  const form = findPart('label-form', HTMLFormElement);
  const pass = ({ target }: Event): void => {
    if (!isWrittenOnLabels(target) || gallery.view.length > 0) {
      return;
    }
    form?.removeEventListener('input', pass);
    const mark = form?.querySelector<HTMLInputElement>(CHOSEN_SIZE_SELECTOR)?.dataset.mark;
    if (mark == null) {
      gallery.step(1);
    } else {
      gallery.showMark(mark);
    }
  };
  form?.addEventListener('input', pass, { signal });
}

function startSizeChoice(gallery: LabelGallery, signal: AbortSignal): void {
  const show = ({ target }: Event): void => {
    const mark = target instanceof HTMLInputElement ? target.dataset.mark : null;
    if (mark != null) {
      gallery.showMark(mark);
    }
  };
  findPart('label-form', HTMLFormElement)?.addEventListener('change', show, { signal });
}
