import { numberFrom } from '@rafaelss95/toolkit/parsed-number';
import { findPart } from '#scripts/elements';
import { startPictureLoading } from '#scripts/picture-loading';

const WHOLE_IN_PERCENT = 100;

export function startDialogPicture(dialog: HTMLElement, signal: AbortSignal): void {
  const frame = findPart('picture-frame', HTMLElement, dialog);
  const picture = frame?.querySelector('img');
  if (frame == null || picture == null) {
    return;
  }
  const width = numberFrom(picture.getAttribute('width'));
  const ratio = width / numberFrom(picture.getAttribute('height'));
  dialog.style.setProperty('--picture-ratio', String(ratio));
  dialog.style.setProperty('--picture-width', `${String(width)}px`);
  startPictureLoading(frame, picture, signal);
  startPictureView(frame, picture, signal);
}

function startPictureView(
  frame: HTMLElement,
  picture: HTMLImageElement,
  signal: AbortSignal,
): void {
  const view = findPart('picture-view', HTMLElement, frame);
  if (view == null) {
    return;
  }
  const observer = new ResizeObserver(() => {
    const hiddenWidth = view.scrollWidth - view.clientWidth;
    const [place] = getComputedStyle(picture).objectPosition.split('%');
    view.scrollLeft = (hiddenWidth * numberFrom(place)) / WHOLE_IN_PERCENT;
    view.tabIndex = hiddenWidth > 0 ? 0 : -1;
  });
  observer.observe(picture);
  signal.addEventListener('abort', () => {
    observer.unobserve(picture);
  });
}
