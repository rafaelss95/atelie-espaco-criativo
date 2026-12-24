import type { RecorderOptions } from '#scripts/recorder-client';
import type { Page } from '#scripts/state';
import { findPart } from '#scripts/elements';
import { readStored, StorageKind, writeStored } from '#scripts/storage';
import {
  haltVisitRecorder,
  recordWhatsAppClick,
  startVisitRecorder,
} from '#scripts/visit-recorder';
import { CookieChoice, cookieChoiceFrom, COOKIE_CHOICE_STORAGE_KEY } from '#source/cookie-choice';

const MIDDLE_BUTTON_NUMBER = 1;
const OTHER_LOCATION = 'other';
const WHATSAPP_LINK_SELECTOR = 'a[href^="https://wa.me/"]';

export function startMetrics({ signal }: Page): void {
  const notice = findPart('cookie-notice', HTMLElement);
  if (notice == null) {
    return;
  }
  const options = metricsOptions(notice);
  const label = findPart('label-detail', HTMLElement)?.dataset.slug ?? null;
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

function applyChoice({ recorder }: MetricsOptions, choice: CookieChoice | null): void {
  if (choice === CookieChoice.ACCEPTED && recorder != null) {
    startVisitRecorder(recorder);
  } else if (choice === CookieChoice.REFUSED) {
    haltVisitRecorder();
  }
}

function clickLocation(link: Element): string {
  return link.closest<HTMLElement>('[data-part]')?.dataset.part ?? OTHER_LOCATION;
}

function metricsOptions({ dataset }: HTMLElement): MetricsOptions {
  const { recorderHost, recorderKey } = dataset;
  const hasRecorder = recorderHost != null && recorderKey != null;
  return { recorder: hasRecorder ? { host: recorderHost, key: recorderKey } : null };
}

function onPress(part: string, signal: AbortSignal, press: () => void): void {
  findPart(part, HTMLButtonElement)?.addEventListener('click', press, { signal });
}

function savedChoice(): CookieChoice | null {
  return cookieChoiceFrom(readStored(StorageKind.LOCAL, COOKIE_CHOICE_STORAGE_KEY));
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
  label: string | null,
  signal: AbortSignal,
): void {
  const report = ({ detail, target }: MouseEvent): void => {
    if (!(target instanceof Element) || detail > 1) {
      return;
    }
    const link = target.closest(WHATSAPP_LINK_SELECTOR);
    if (link != null && recorder != null) {
      const location = clickLocation(link);
      recordWhatsAppClick(recorder, label == null ? { location } : { label, location });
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

type MetricsOptions = { recorder: RecorderOptions | null };
