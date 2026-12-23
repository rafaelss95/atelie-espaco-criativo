import type { ShownLabel } from '#scripts/shown-label.ts';

const LIBRARY_ADDRESS = 'https://connect.facebook.net/en_US/fbevents.js';
const PIXEL_VERSION = '2.0';
let isHalted = false;
let startedIdentifier: string | null = null;

export function haltAdPixel(): void {
  if (startedIdentifier == null || isHalted) {
    return;
  }
  isHalted = true;
  globalThis.fbq?.queue.splice(0);
  globalThis.fbq?.('consent', 'revoke');
}

export function startAdPixel(identifier: string): void {
  if (startedIdentifier != null) {
    if (isHalted) {
      isHalted = false;
      globalThis.fbq?.('consent', 'grant');
    }
    return;
  }
  startedIdentifier = identifier;
  const pixel = pixelQueue();
  Object.assign(globalThis, { _fbq: pixel, fbq: pixel });
  pixel('set', 'autoConfig', 'false', identifier);
  pixel('init', identifier);
  const library = document.createElement('script');
  library.async = true;
  library.src = LIBRARY_ADDRESS;
  document.head.append(library);
}

export function reportPageToAds(label: ShownLabel | null): void {
  send('track', 'PageView');
  if (label != null) {
    send('track', 'ViewContent', productDetails(label));
  }
}

export function reportPictureToAds(label: ShownLabel | null): void {
  send('trackCustom', 'EnlargePicture', productDetails(label));
}

export function reportWhatsAppToAds(location: string, label: ShownLabel | null): void {
  send('track', 'Contact', { ...productDetails(label), location });
}

function pixelQueue(): AdPixel {
  const queue: PixelDetails[] = [];
  const pixel: AdPixel = Object.assign(
    (...details: PixelDetails): void => {
      if (pixel.callMethod == null) {
        queue.push(details);
        return;
      }
      pixel.callMethod(...details);
    },
    { disablePushState: true, loaded: true, queue, version: PIXEL_VERSION },
  );
  pixel.push = pixel;
  return pixel;
}

function productDetails(label: ShownLabel | null): Record<string, unknown> {
  if (label == null) {
    return {};
  }
  return {
    content_ids: [label.slug],
    content_name: label.name,
    content_type: 'product',
    currency: 'BRL',
    value: label.priceInReais,
  };
}

function send(...details: PixelDetails): void {
  if (startedIdentifier != null && !isHalted) {
    globalThis.fbq?.(...details);
  }
}

declare global {
  var fbq: AdPixel | undefined;
}

type AdPixel = {
  (...details: PixelDetails): void;
  callMethod?: (...details: PixelDetails) => void;
  disablePushState: boolean;
  loaded: boolean;
  push?: AdPixel;
  queue: PixelDetails[];
  version: string;
};

type PixelDetails = ReadonlyArray<unknown>;
