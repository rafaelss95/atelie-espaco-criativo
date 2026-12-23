import type { ShownLabel } from '#scripts/shown-label.ts';
import type { Page } from '#scripts/state.ts';
import type { RecorderOptions } from '#scripts/visit-recorder.ts';
import {
  haltAdPixel,
  reportPageToAds,
  reportPictureToAds,
  reportWhatsAppToAds,
  startAdPixel,
} from '#scripts/ad-pixel.ts';
import { closestPart, findPart } from '#scripts/elements.ts';
import { shownLabel } from '#scripts/shown-label.ts';
import { readStored, StorageKind, writeStored } from '#scripts/storage.ts';
import {
  haltVisitRecorder,
  recordWhatsAppClick,
  startVisitRecorder,
} from '#scripts/visit-recorder.ts';
import {
  CookieChoice,
  cookieChoiceFrom,
  COOKIE_CHOICE_STORAGE_KEY,
} from '#source/cookie-choice.ts';

const MIDDLE_BUTTON_NUMBER = 1;
const OTHER_LOCATION = 'other';
const WHATSAPP_LINK_SELECTOR = 'a[href^="https://wa.me/"]';

export function startMetrics({ signal }: Page): void {
  const notice = findPart('cookie-notice', HTMLElement);
  if (notice == null) {
    return;
  }
  const options = metricsOptions(notice);
  const label = shownLabel();
  const applySaved = (): void => {
    const choice = savedChoice();
    applyChoice(options, choice);
    notice.hidden = choice != null;
  };
  const choose = (choice: CookieChoice): void => {
    writeStored(StorageKind.LOCAL, COOKIE_CHOICE_STORAGE_KEY, choice);
    notice.hidden = true;
    applyChoice(options, choice);
  };
  applySaved();
  reportPageToAds(label);
  onPress('cookie-accept', signal, () => {
    choose(CookieChoice.ACCEPTED);
  });
  onPress('cookie-refuse', signal, () => {
    choose(CookieChoice.REFUSED);
  });
  onPress('cookie-preview', signal, () => {
    notice.hidden = false;
  });
  watchAnswer(applySaved, signal);
  watchClicks(options, label, signal);
}

function applyChoice({ pixel, recorder }: MetricsOptions, choice: CookieChoice | null): void {
  switch (choice) {
    case CookieChoice.ACCEPTED:
      startAds(pixel);
      if (recorder != null) {
        startVisitRecorder(recorder);
      }
      return;
    case CookieChoice.REFUSED:
      haltAdPixel();
      haltVisitRecorder();
      return;
    case null:
      startAds(pixel);
  }
}

function clickLocation(link: Element): string {
  return link.closest<HTMLElement>('[data-part]')?.dataset.part ?? OTHER_LOCATION;
}

function metricsOptions({ dataset }: HTMLElement): MetricsOptions {
  const { adPixel, recorderHost, recorderKey } = dataset;
  const hasRecorder = recorderHost != null && recorderKey != null;
  return {
    pixel: adPixel ?? null,
    recorder: hasRecorder ? { host: recorderHost, key: recorderKey } : null,
  };
}

function onPress(part: string, signal: AbortSignal, press: () => void): void {
  findPart(part, HTMLButtonElement)?.addEventListener('click', press, { signal });
}

function savedChoice(): CookieChoice | null {
  return cookieChoiceFrom(readStored(StorageKind.LOCAL, COOKIE_CHOICE_STORAGE_KEY));
}

function startAds(pixel: string | null): void {
  if (pixel != null) {
    startAdPixel(pixel);
  }
}

function watchAnswer(applySaved: () => void, signal: AbortSignal): void {
  globalThis.addEventListener(
    'storage',
    ({ key }) => {
      if (key == null || key === COOKIE_CHOICE_STORAGE_KEY) {
        applySaved();
      }
    },
    { signal },
  );
  globalThis.addEventListener(
    'pageshow',
    ({ persisted }) => {
      if (persisted) {
        applySaved();
      }
    },
    { signal },
  );
}

function watchClicks(
  { recorder }: MetricsOptions,
  label: ShownLabel | null,
  signal: AbortSignal,
): void {
  const report = ({ detail, target }: MouseEvent): void => {
    if (!(target instanceof Element) || detail > 1) {
      return;
    }
    const link = target.closest(WHATSAPP_LINK_SELECTOR);
    if (link != null) {
      const location = clickLocation(link);
      reportWhatsAppToAds(location, label);
      if (recorder != null) {
        recordWhatsAppClick(
          recorder,
          label == null ? { location } : { label: label.slug, location },
        );
      }
    } else if (
      closestPart(target, 'overlay-open', HTMLElement)?.dataset.overlay === 'label-picture'
    ) {
      reportPictureToAds(label);
    }
  };
  document.addEventListener('click', report, { capture: true, signal });
  document.addEventListener(
    'auxclick',
    (event) => {
      if (event.button === MIDDLE_BUTTON_NUMBER) {
        report(event);
      }
    },
    { capture: true, signal },
  );
}

type MetricsOptions = { pixel: string | null; recorder: RecorderOptions | null };
