import type { Page } from '#scripts/state';
import { findPart, findParts } from '#scripts/elements';

export function startItemPictures({ signal }: Page): void {
  watchItemPictures(document, signal);
}

function startPictureLoading(
  frame: HTMLElement,
  picture: HTMLImageElement,
  signal: AbortSignal,
): void {
  const loading = findPart('picture-loading', HTMLElement, frame);
  const show = (isLoading: boolean): void => {
    frame.toggleAttribute('data-loading', isLoading);
    loading?.toggleAttribute('data-running', isLoading);
  };
  const settle = (): void => {
    show(false);
  };
  show(!picture.complete);
  picture.addEventListener('error', settle, { signal });
  picture.addEventListener('load', settle, { signal });
}

export function watchItemPictures(root: ParentNode, signal: AbortSignal): void {
  for (const frame of findParts('item-card-picture', HTMLElement, root)) {
    const picture = frame.querySelector('img');
    if (picture != null) {
      startPictureLoading(frame, picture, signal);
    }
  }
}
