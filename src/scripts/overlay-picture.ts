import { findPart } from '#scripts/elements.ts';

export function startOverlayPicture(overlay: HTMLElement, signal: AbortSignal): void {
  const frame = findPart('picture-frame', HTMLElement, overlay);
  const picture = frame?.querySelector('img');
  if (frame == null || picture == null) {
    return;
  }
  const settle = (): void => {
    frame.toggleAttribute('data-loading', false);
  };
  const width = Number(picture.getAttribute('width'));
  const ratio = width / Number(picture.getAttribute('height'));
  overlay.style.setProperty('--picture-ratio', String(ratio));
  overlay.style.setProperty('--picture-width', `${String(width)}px`);
  frame.toggleAttribute('data-loading', !picture.complete);
  picture.addEventListener('error', settle, { signal });
  picture.addEventListener('load', settle, { signal });
}
