import type { PostHog } from 'posthog-js/dist/module.slim';
import type { RecorderOptions } from '#scripts/recorder-client';

const IDLE_FALLBACK_DELAY_IN_MILLISECONDS = 2000;

export enum RecordedEvent {
  ORDER_STARTED = 'order_started',
  PHOTOS_PASSED = 'photos_passed',
  PHOTO_ENLARGED = 'photo_enlarged',
  WHATSAPP_CLICKED = 'whatsapp_clicked',
}

let client: PostHog | null = null;
let isAllowed = false;
let loading: Promise<void> | null = null;
const waitingEvents: WaitingEvent[] = [];

export function haltVisitRecorder(): void {
  isAllowed = false;
  waitingEvents.length = 0;
  client?.opt_out_capturing();
}

export function recordEvent(
  options: RecorderOptions,
  name: RecordedEvent,
  properties: EventProperties,
): boolean {
  if (!isAllowed) {
    return false;
  }
  waitingEvents.push({ name, properties, timestamp: new Date() });
  if (client == null) {
    load(options);
  } else {
    sendWaitingEvents(client);
  }
  return true;
}

export function startVisitRecorder(options: RecorderOptions): void {
  if (isAllowed) {
    return;
  }
  isAllowed = true;
  if (client != null) {
    client.opt_in_capturing({ captureEventName: false });
    return;
  }
  const start = (): void => {
    whenIdle(() => {
      load(options);
    });
  };
  if (document.readyState === 'complete') {
    start();
    return;
  }
  addEventListener('load', start, { once: true });
}

function load(options: RecorderOptions): void {
  if (isAllowed && client == null) {
    loading ??= loadClient(options);
  }
}

async function loadClient(options: RecorderOptions): Promise<void> {
  try {
    const { openRecorderClient } = await import('#scripts/recorder-client');
    if (isAllowed) {
      client = openRecorderClient(options);
      sendWaitingEvents(client);
    }
  } catch {
    // An ad blocker can refuse the recorder, and the page works without it.
  }
  loading = null;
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

function whenIdle(start: () => void): void {
  if ('requestIdleCallback' in globalThis) {
    requestIdleCallback(start);
    return;
  }
  setTimeout(start, IDLE_FALLBACK_DELAY_IN_MILLISECONDS);
}

export type EventProperties = Readonly<Record<string, boolean | number | string>>;

type WaitingEvent = { name: RecordedEvent; properties: EventProperties; timestamp: Date };
