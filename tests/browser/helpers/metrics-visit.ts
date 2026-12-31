import type { Page, Route } from '@playwright/test';
import { devices, expect } from '@playwright/test';
import { gunzipSync } from 'node:zlib';
import type { Payload } from '#source/api-payload';
import { isListOf, isPayload, parsedJson } from '#source/api-payload';
import { COOKIE_CHOICE_STORAGE_KEY, CookieChoice } from '#source/cookie-choice';

const BASE_64_JSON_START = 'eyJ';
const FORM_START = 'data=';
const GZIP_MARK = '\u001F\u008B';
const LOCAL_HOST = '127.0.0.1';
const RECORDER_FILE_PATTERN = /\/static\/(?:[\d.]+\/)?(?<name>[^/]+)$/u;
const RECORDER_PROPERTY_PATTERN = /^(?:\$|distinct_id$|token$)/u;
const VISITOR_USER_AGENT = devices['Desktop Chrome'].userAgent;
const recorderSettings = {
  autocapture_opt_out: false,
  sessionRecording: { endpoint: '/s/', recorderVersion: 'v2' },
};
export const visitorOptions = { userAgent: VISITOR_USER_AGENT };

export async function openRecorded(page: Page, path: string): Promise<MetricsVisit> {
  const visit = await watchMetrics(page, CookieChoice.ACCEPTED);
  await page.goto(path);
  await expect.poll(() => recordedEvents(visit, '$pageview').length).toBe(1);
  return visit;
}

export function recordedEvents(
  { recorderBodies }: MetricsVisit,
  name: string,
): ReadonlyArray<Payload> {
  return recorderBodies.flatMap((body) =>
    sentEvents(body).flatMap(({ event, properties }) =>
      event === name ? [ownProperties(properties)] : [],
    ),
  );
}

export function recordedIds({ recorderBodies }: MetricsVisit, name: string): string[] {
  return recorderBodies.flatMap((body) =>
    sentEvents(body).flatMap(({ distinct_id, event, properties }) => {
      const id = isPayload(properties) ? (properties.distinct_id ?? distinct_id) : distinct_id;
      return event === name && typeof id === 'string' ? [id] : [];
    }),
  );
}

export function recorderText({ recorderBodies }: MetricsVisit): string {
  return recorderBodies.map((body) => openedText(body)).join('\n');
}

export async function watchMetrics(
  page: Page,
  choice: CookieChoice | null = null,
): Promise<MetricsVisit> {
  const visit: MetricsVisit = { hosts: [], recorderBodies: [] };
  await page.context().route(
    ({ hostname }) => hostname !== LOCAL_HOST,
    (route) => answerOutside(route, visit),
  );
  await prepareVisitor(page, choice);
  return visit;
}

export async function prepareVisitor(page: Page, choice: CookieChoice | null): Promise<void> {
  await page.addInitScript(
    ([key, value]) => {
      if (value != null && localStorage.getItem(key) == null) {
        localStorage.setItem(key, value);
      }
      addEventListener('storage', ({ key: changed, newValue }) => {
        if (changed === key) {
          document.documentElement.dataset.heardAnswer = newValue ?? '';
        }
      });
      Object.defineProperty(Navigator.prototype, 'userAgentData', { get: () => null });
      Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false });
      addEventListener('click', (event) => {
        const isOutsideLink = event
          .composedPath()
          .some((part) => part instanceof HTMLAnchorElement && part.hasAttribute('target'));
        if (isOutsideLink) {
          event.preventDefault();
        }
      });
      Navigator.prototype.sendBeacon = (address, data = null): boolean => {
        (async (): Promise<void> => {
          const body = await new Response(data).arrayBuffer();
          await fetch(address, { body, method: 'POST', mode: 'no-cors' });
        })().catch(reportError);
        return true;
      };
    },
    [COOKIE_CHOICE_STORAGE_KEY, choice] as const,
  );
}

async function answerOutside(route: Route, visit: MetricsVisit): Promise<void> {
  const request = route.request();
  const { hostname, pathname } = new URL(request.url());
  visit.hosts.push(hostname);
  if (!hostname.endsWith('.i.posthog.com')) {
    await route.fulfill({ body: '', contentType: 'text/html' });
    return;
  }
  const headers = { 'Access-Control-Allow-Origin': '*' };
  const file = RECORDER_FILE_PATTERN.exec(pathname)?.groups?.name;
  if (file != null) {
    await route.fulfill({ headers, path: `node_modules/posthog-js/dist/${file}` });
    return;
  }
  const body = request.postDataBuffer();
  if (body != null) {
    visit.recorderBodies.push(body);
  }
  await route.fulfill({ headers, json: recorderSettings });
}

function openedText(body: Buffer): string {
  const text = body.toString('latin1');
  if (text.startsWith(FORM_START)) {
    return openedText(Buffer.from(new URLSearchParams(text).get('data') ?? '', 'base64'));
  }
  if (text.startsWith(BASE_64_JSON_START)) {
    return openedText(Buffer.from(text, 'base64'));
  }
  const opened = text.startsWith(GZIP_MARK) ? String(gunzipSync(body)) : String(body);
  try {
    return JSON.stringify(JSON.parse(opened), (_name, value: unknown) =>
      typeof value === 'string' && value.startsWith(GZIP_MARK)
        ? String(gunzipSync(Buffer.from(value, 'latin1')))
        : value,
    );
  } catch {
    return opened;
  }
}

function ownProperties(properties: unknown): Payload {
  return Object.fromEntries(
    Object.entries(isPayload(properties) ? properties : {}).filter(
      ([name]) => !RECORDER_PROPERTY_PATTERN.test(name),
    ),
  );
}

function sentEvents(body: Buffer): ReadonlyArray<Payload> {
  const sent = parsedJson(openedText(body));
  if (isListOf(sent, isPayload)) {
    return sent;
  }
  if (!isPayload(sent)) {
    return [];
  }
  return isListOf(sent.batch, isPayload) ? sent.batch : [sent];
}

export type MetricsVisit = { hosts: string[]; recorderBodies: Buffer[] };
