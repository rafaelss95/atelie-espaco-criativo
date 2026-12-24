import type { PostHog } from 'posthog-js/dist/module.slim';
import type { RecorderOptions } from '#scripts/recorder-client';

const IDLE_FALLBACK_DELAY_IN_MILLISECONDS = 2000;
let client: PostHog | null = null;
let isAllowed = false;
let loading: Promise<void> | null = null;
const waitingEvents: WaitingEvent[] = [];

export function haltVisitRecorder(): void {
  isAllowed = false;
  waitingEvents.length = 0;
  client?.opt_out_capturing();
}

export function recordWhatsAppClick(options: RecorderOptions, properties: ClickProperties): void {
  if (!isAllowed) {
    return;
  }
  waitingEvents.push({ properties, timestamp: new Date() });
  if (client == null) {
    load(options);
    return;
  }
  sendWaitingEvents(client);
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
  globalThis.addEventListener('load', start, { once: true });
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
  for (const { properties, timestamp } of waitingEvents.splice(0)) {
    recorder.capture('whatsapp_clicked', properties, {
      send_instantly: true,
      timestamp,
      transport: 'sendBeacon',
    });
  }
}

function whenIdle(start: () => void): void {
  if ('requestIdleCallback' in globalThis) {
    globalThis.requestIdleCallback(start);
    return;
  }
  globalThis.setTimeout(start, IDLE_FALLBACK_DELAY_IN_MILLISECONDS);
}

type ClickProperties = Readonly<Record<string, string>>;

type WaitingEvent = { properties: ClickProperties; timestamp: Date };
