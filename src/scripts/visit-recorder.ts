import type { PostHog } from 'posthog-js/dist/module.slim';
import type { RecorderOptions } from '#scripts/recorder-client';
import { eraseStored, readStored, StorageKind, writeStored } from '#scripts/storage';

export const RECORDER_ID_STORAGE_KEY = 'atelie-recorder-id';
const VISITOR_ID_PATTERN = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/iu;
const IDLE_FALLBACK_DELAY_IN_MILLISECONDS = 2000;

export enum RecordedEvent {
  ORDER_STARTED = 'order_started',
  PHOTOS_PASSED = 'photos_passed',
  PHOTO_ENLARGED = 'photo_enlarged',
  WHATSAPP_CLICKED = 'whatsapp_clicked',
}

let client: PostHog | null = null;
let consent: Consent | null = null;
const waitingEvents: WaitingEvent[] = [];

export function haltVisitRecorder(): void {
  const active = consent != null;
  consent = null;
  waitingEvents.length = 0;
  eraseStored(StorageKind.LOCAL, RECORDER_ID_STORAGE_KEY);
  if (active && client != null) {
    client.opt_out_capturing();
    client.stopSessionRecording();
  }
}

export function recordEvent(
  options: RecorderOptions,
  name: RecordedEvent,
  properties: EventProperties,
): boolean {
  if (consent == null || !canCapture()) {
    return false;
  }
  waitingEvents.push({ name, properties, timestamp: new Date() });
  if (client == null) {
    load(options, consent);
  } else {
    sendWaitingEvents(client);
  }
  return true;
}

export function startVisitRecorder(
  options: RecorderOptions,
  isSaved: (() => boolean) | null,
): void {
  if (isSaved != null && !isSaved()) {
    return;
  }
  const saved = isSaved != null;
  const stored = saved ? visitorId() : null;
  if (consent != null && consent.stored === stored && (consent.isSaved != null) === saved) {
    return;
  }
  waitingEvents.length = 0;
  const accepted = createConsent(isSaved, stored);
  consent = accepted;
  if (client != null) {
    resume(client, accepted);
    return;
  }
  scheduleLoad(options, accepted);
}

function canCapture(): boolean {
  if (consent == null) {
    return false;
  }
  return consent.isSaved == null || (consent.isSaved() && consent.stored === visitorId());
}

function createConsent(isSaved: Consent['isSaved'], stored: string | null): Consent {
  if (isSaved != null && stored == null && typeof crypto.randomUUID === 'function') {
    writeStored(StorageKind.LOCAL, RECORDER_ID_STORAGE_KEY, crypto.randomUUID());
  }
  return { isSaved, loading: null, stored: isSaved == null ? null : visitorId() };
}

function load(options: RecorderOptions, accepted: Consent): void {
  if (consent === accepted && client == null && canCapture()) {
    consent.loading ??= loadClient(options, accepted);
  }
}

async function loadClient(options: RecorderOptions, accepted: Consent): Promise<void> {
  try {
    const { openRecorderClient } = await import('#scripts/recorder-client');
    if (consent === accepted && canCapture()) {
      client = openRecorderClient(options, accepted.stored, canCapture);
      sendWaitingEvents(client);
    }
  } catch {
    if (consent === accepted) {
      waitingEvents.length = 0;
    }
  }
  if (consent === accepted) {
    consent.loading = null;
  }
}

function resume(recorder: PostHog, accepted: Consent): void {
  recorder.reset(true);
  if (accepted.stored != null) {
    recorder.register({ $device_id: accepted.stored, distinct_id: accepted.stored });
  }
  recorder.opt_in_capturing({ captureEventName: false });
  recorder.startSessionRecording();
}

function scheduleLoad(options: RecorderOptions, accepted: Consent): void {
  const start = (): void => {
    whenIdle(() => {
      load(options, accepted);
    });
  };
  if (document.readyState === 'complete') {
    start();
    return;
  }
  addEventListener('load', start, { once: true });
}

function sendWaitingEvents(recorder: PostHog): void {
  for (const { name, properties, timestamp } of waitingEvents.splice(0)) {
    recorder.capture(name, properties, {
      send_instantly: true,
      timestamp,
      transport: 'sendBeacon',
    });
  }
}

function visitorId(): string | null {
  const id = readStored(StorageKind.LOCAL, RECORDER_ID_STORAGE_KEY);
  return id != null && VISITOR_ID_PATTERN.test(id) ? id : null;
}

function whenIdle(start: () => void): void {
  if ('requestIdleCallback' in globalThis) {
    requestIdleCallback(start);
    return;
  }
  setTimeout(start, IDLE_FALLBACK_DELAY_IN_MILLISECONDS);
}

type Consent = {
  isSaved: (() => boolean) | null;
  loading: Promise<void> | null;
  stored: string | null;
};

export type EventProperties = Readonly<Record<string, boolean | number | string>>;

type WaitingEvent = { name: RecordedEvent; properties: EventProperties; timestamp: Date };
