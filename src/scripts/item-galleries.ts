import type { Page } from '#scripts/state';
import { currentDialog, nameDialogView } from '#scripts/dialog-history';
import { findPart, findParts } from '#scripts/elements';
import { ItemGallery } from '#scripts/item-gallery';
import { PhotoPinch } from '#scripts/photo-pinch';
import { startPhotoZoom } from '#scripts/photo-zoom';
import { shownSlide } from '#scripts/shown-slide';
import { DIALOG_OPENING_EVENT } from '#source/dialog';

const stepByKey = new Map([
  ['ArrowLeft', -1],
  ['ArrowRight', 1],
]);

export function startItemGalleries({ signal }: Page): void {
  const roots = findParts('item-gallery', HTMLElement);
  const pageRoot = roots.find((root) => root.closest('dialog') == null);
  const pageGallery = pageRoot == null ? null : startPageGallery(pageRoot, signal);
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
  pageGallery: ItemGallery | null,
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
  startPinch(root, gallery, signal);
}

function startGallery(
  root: HTMLElement,
  signal: AbortSignal,
  onShow: (view: string) => void = () => {},
): ItemGallery | null {
  const frame = findPart('gallery-frame', HTMLElement, root);
  const surface = findPart('gallery-surface', HTMLElement, root);
  const track = findPart('gallery-track', HTMLElement, root);
  if (frame == null || surface == null || track == null) {
    return null;
  }
  const gallery = new ItemGallery(root, { frame, onShow, surface, track });
  gallery.start(signal);
  startPhotoZoom({ frame, track }, signal);
  return gallery;
}

function startPageGallery(root: HTMLElement, signal: AbortSignal): ItemGallery | null {
  const gallery = startGallery(root, signal);
  const enlarge = (): void => {
    const slide = shownSlide(root);
    if (slide != null) {
      findPart('dialog-open', HTMLButtonElement, slide)?.click();
    }
  };
  gallery?.showView('');
  findPart('gallery-enlarge', HTMLButtonElement, root)?.addEventListener('click', enlarge, {
    signal,
  });
  return gallery;
}

function startPinch(root: HTMLElement, gallery: ItemGallery, signal: AbortSignal): void {
  const frame = findPart('gallery-frame', HTMLElement, root);
  const letGo = (): void => {
    gallery.coast(0);
  };
  if (frame != null) {
    new PhotoPinch(frame, letGo).start(signal);
  }
}
