import { findParts } from '#scripts/elements';
import { MouseTrail } from '#scripts/mouse-trail';

const PHOTO_ZOOM = 2;
const REST_TOLERANCE_IN_PIXELS = 1;

async function bringLargePhoto(picture: HTMLPictureElement, sizes: string): Promise<void> {
  const copy = document.importNode(picture, true);
  const image = copy.querySelector('img');
  setSizes(copy, sizes);
  if (image != null) {
    image.loading = 'eager';
    await image.decode();
  }
  setSizes(picture, sizes);
}

export function startPhotoZoom({ frame, track }: ZoomParts, signal: AbortSignal): void {
  const trail = new MouseTrail(signal);
  const leave = (): void => {
    track.style.removeProperty('--photo-zoom');
  };
  const follow = (event: PointerEvent): void => {
    const { clientX, clientY, pointerType } = event;
    if (trail.isStill(event)) {
      return;
    }
    const slide = restingSlide(frame);
    if (pointerType !== 'mouse' || slide == null || Object.hasOwn(slide.dataset, 'loading')) {
      leave();
      return;
    }
    const { height, left, top, width } = frame.getBoundingClientRect();
    track.style.setProperty('--photo-zoom', String(PHOTO_ZOOM));
    track.style.setProperty('--zoom-left', String((clientX - left) / width));
    track.style.setProperty('--zoom-top', String((clientY - top) / height));
    sharpen(slide);
  };
  track.addEventListener('pointerleave', leave, { signal });
  track.addEventListener('pointermove', follow, { signal });
  track.addEventListener('wheel', leave, { passive: true, signal });
}

function largeSizes(image: HTMLImageElement): string {
  const { clientHeight, clientWidth, naturalHeight, naturalWidth } = image;
  const drawnWidth = Math.max(clientWidth, (clientHeight * naturalWidth) / naturalHeight);
  return `${String(Math.ceil(drawnWidth * PHOTO_ZOOM))}px`;
}

function restingSlide(frame: HTMLElement): HTMLElement | null {
  const { left } = frame.getBoundingClientRect();
  const slide = findParts('gallery-slide', HTMLElement, frame).find(({ inert }) => !inert);
  const distance = slide == null ? 0 : Math.abs(slide.getBoundingClientRect().left - left);
  return slide != null && distance <= REST_TOLERANCE_IN_PIXELS ? slide : null;
}

function setSizes(picture: HTMLPictureElement, sizes: string): void {
  for (const part of picture.querySelectorAll('img, source')) {
    part.setAttribute('sizes', sizes);
  }
}

function sharpen(slide: HTMLElement): void {
  const picture = shownPicture(slide);
  const image = picture?.querySelector('img');
  if (picture == null || image == null || Object.hasOwn(picture.dataset, 'sharp')) {
    return;
  }
  picture.toggleAttribute('data-sharp', true);
  bringLargePhoto(picture, largeSizes(image)).catch(() => {
    picture.toggleAttribute('data-sharp', false);
  });
}

function shownPicture(slide: HTMLElement): HTMLPictureElement | null {
  return (
    slide.querySelector<HTMLPictureElement>('[data-part="lettered-picture"][data-shown] picture') ??
    slide.querySelector('picture')
  );
}

type ZoomParts = { frame: HTMLElement; track: HTMLElement };
