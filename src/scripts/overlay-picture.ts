import { findPart } from '#scripts/elements';
import { startPictureLoading } from '#scripts/picture-loading';

const WHOLE_IN_PERCENT = 100;

export function startOverlayPicture(overlay: HTMLElement, signal: AbortSignal): void {
  const frame = findPart('picture-frame', HTMLElement, overlay);
  const picture = frame?.querySelector('img');
  if (frame == null || picture == null) {
    return;
  }
  const width = Number(picture.getAttribute('width'));
  const ratio = width / Number(picture.getAttribute('height'));
  overlay.style.setProperty('--picture-ratio', String(ratio));
  overlay.style.setProperty('--picture-width', `${String(width)}px`);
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
    view.scrollLeft = (hiddenWidth * Number(place)) / WHOLE_IN_PERCENT;
    view.tabIndex = hiddenWidth > 0 ? 0 : -1;
  });
  observer.observe(picture);
  signal.addEventListener('abort', () => {
    observer.unobserve(picture);
  });
}
