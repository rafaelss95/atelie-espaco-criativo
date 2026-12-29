import type { RecorderOptions } from '#scripts/recorder-client';
import type { Page } from '#scripts/state';
import type { EventProperties } from '#scripts/visit-recorder';
import { findPart, WHATSAPP_LINK_SELECTOR } from '#scripts/elements';
import { PHOTO_PASSED_EVENT } from '#scripts/item-gallery';
import { orderChoices } from '#scripts/order-choices';
import { eraseStored, readStored, StorageKind, writeStored } from '#scripts/storage';
import {
  haltVisitRecorder,
  RECORDER_ID_STORAGE_KEY,
  RecordedEvent,
  recordEvent,
  startVisitRecorder,
} from '#scripts/visit-recorder';
import { COOKIE_CHOICE_STORAGE_KEY, CookieChoice, cookieChoiceFrom } from '#source/cookie-choice';
import { DIALOG_OPENING_EVENT, DialogRoute } from '#source/dialog';

const MIDDLE_BUTTON_NUMBER = 1;
const OTHER_LOCATION = 'other';

export function startMetrics({ signal }: Page): void {
  const notice = findPart('cookie-banner', HTMLElement);
  if (notice == null) {
    return;
  }
  const recorder = recorderOptions(notice);
  const applySaved = (): void => {
    const choice = savedChoice();
    applyChoice(recorder, choice);
    notice.hidden = choice != null;
  };
  const choose = (choice: CookieChoice): void => {
    writeStored(StorageKind.LOCAL, COOKIE_CHOICE_STORAGE_KEY, choice);
    notice.hidden = true;
    if (savedChoice() !== choice) {
      switch (choice) {
        case CookieChoice.REFUSED:
          eraseStored(StorageKind.LOCAL, COOKIE_CHOICE_STORAGE_KEY);
          break;
        case CookieChoice.ACCEPTED:
          if (recorder != null) {
            startVisitRecorder(recorder, null);
          }
          return;
      }
    }
    applyChoice(recorder, choice);
  };
  applySaved();
  onPress('cookie-accept', signal, () => {
    choose(CookieChoice.ACCEPTED);
  });
  onPress('cookie-refuse', signal, () => {
    choose(CookieChoice.REFUSED);
  });
  onPress('cookie-settings', signal, () => {
    notice.hidden = false;
  });
  watchAnswer(applySaved, signal);
  if (recorder != null) {
    watchVisit(recorder, signal);
  }
}

function applyChoice(recorder: RecorderOptions | null, choice: CookieChoice | null): void {
  if (recorder == null) {
    return;
  }
  switch (choice) {
    case CookieChoice.ACCEPTED:
      startVisitRecorder(recorder, () => savedChoice() === CookieChoice.ACCEPTED);
      break;
    case CookieChoice.REFUSED:
    case null:
      haltVisitRecorder();
      break;
  }
}

function clickLocation(link: Element): string {
  return link.closest<HTMLElement>('[data-part]')?.dataset.part ?? OTHER_LOCATION;
}

function onPress(part: string, signal: AbortSignal, press: () => void): void {
  findPart(part, HTMLButtonElement)?.addEventListener('click', press, { signal });
}

function recorderOptions({ dataset }: HTMLElement): RecorderOptions | null {
  const { recorderHost, recorderKey } = dataset;
  const hasRecorder = recorderHost != null && recorderKey != null;
  return hasRecorder ? { host: recorderHost, key: recorderKey } : null;
}

function savedChoice(): CookieChoice | null {
  return cookieChoiceFrom(readStored(StorageKind.LOCAL, COOKIE_CHOICE_STORAGE_KEY));
}

function watchAnswer(applySaved: () => void, signal: AbortSignal): void {
  addEventListener(
    'storage',
    ({ key }) => {
      if (key == null || key === COOKIE_CHOICE_STORAGE_KEY || key === RECORDER_ID_STORAGE_KEY) {
        applySaved();
      }
    },
    { signal },
  );
  addEventListener(
    'pageshow',
    ({ persisted }) => {
      if (persisted) {
        applySaved();
      }
    },
    { signal },
  );
}

function watchClicks(record: EventRecorder, signal: AbortSignal): void {
  const report = ({ detail, target }: MouseEvent): void => {
    if (!(target instanceof Element) || detail > 1) {
      return;
    }
    const link = target.closest(WHATSAPP_LINK_SELECTOR);
    if (link != null) {
      record(RecordedEvent.WHATSAPP_CLICKED, { ...orderChoices(), location: clickLocation(link) });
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

function watchFirst({ action, place, record, signal }: FirstAction): void {
  const report = (): void => {
    if (record()) {
      place?.removeEventListener(action, report);
    }
  };
  place?.addEventListener(action, report, { signal });
}

function watchVisit(recorder: RecorderOptions, signal: AbortSignal): void {
  const item = findPart('item-page', HTMLElement);
  const label = item?.dataset.slug;
  const record: EventRecorder = (name, properties = {}) =>
    recordEvent(recorder, name, label == null ? properties : { label, ...properties });
  watchClicks(record, signal);
  if (item == null) {
    return;
  }
  watchFirst({
    action: DIALOG_OPENING_EVENT,
    place: item.querySelector(`#${DialogRoute.LABEL_PICTURE}`),
    record: () => record(RecordedEvent.PHOTO_ENLARGED),
    signal,
  });
  watchFirst({
    action: 'input',
    place: findPart('item-form', HTMLFormElement, item),
    record: () => record(RecordedEvent.ORDER_STARTED),
    signal,
  });
  watchFirst({
    action: PHOTO_PASSED_EVENT,
    place: item,
    record: () => record(RecordedEvent.PHOTOS_PASSED),
    signal,
  });
}

type EventRecorder = (name: RecordedEvent, properties?: EventProperties) => boolean;

type FirstAction = {
  action: string;
  place: Element | null;
  record: () => boolean;
  signal: AbortSignal;
};
