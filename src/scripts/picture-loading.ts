import { findPart } from '#scripts/elements';

export function startPictureLoading(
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
