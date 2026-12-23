import { findPart } from '#store/store-elements.ts';

export function startOverlayPicture(overlay: HTMLElement, signal: AbortSignal): void {
  const frame = findPart('picture-frame', HTMLElement, overlay);
  const picture = frame?.querySelector('img');
  if (frame == null || picture == null) {
    return;
  }
  const settle = (): void => {
    frame.toggleAttribute('data-loading', false);
  };
  const ratio = Number(picture.getAttribute('width')) / Number(picture.getAttribute('height'));
  frame.style.setProperty('--picture-ratio', String(ratio));
  frame.toggleAttribute('data-loading', !picture.complete);
  picture.addEventListener('error', settle, { signal });
  picture.addEventListener('load', settle, { signal });
}
