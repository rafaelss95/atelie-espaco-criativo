import type { Page, Route } from '@playwright/test';
import { devices } from '@playwright/test';
import { gunzipSync } from 'node:zlib';
import type { CookieChoice } from '#source/cookie-choice';
import { COOKIE_CHOICE_STORAGE_KEY } from '#source/cookie-choice';

const BASE_64_JSON_START = 'eyJ';
const FORM_START = 'data=';
const GZIP_MARK = '\u001F\u008B';
const LOCAL_HOST = '127.0.0.1';
const PIXEL_LIBRARY = `(() => {
  window.fbq.callMethod = (...details) => window.recordPixelCall(details);
  for (const details of window.fbq.queue.splice(0)) window.fbq.callMethod(...details);
})();`;
const RECORDER_FILE_PATTERN = /\/static\/(?:[\d.]+\/)?(?<name>[^/]+)$/u;
const VISITOR_USER_AGENT = devices['Desktop Chrome'].userAgent;
const recorderSettings = {
  autocapture_opt_out: false,
  sessionRecording: { endpoint: '/s/', recorderVersion: 'v2' },
};
export const visitorOptions = { userAgent: VISITOR_USER_AGENT };

export async function watchMetrics(
  page: Page,
  choice: CookieChoice | null = null,
): Promise<MetricsVisit> {
  const visit: MetricsVisit = { hosts: [], pixelCalls: [], recorderBodies: [] };
  await page.exposeFunction('recordPixelCall', (details: ReadonlyArray<unknown>) => {
    visit.pixelCalls.push(details);
  });
  await page.context().route(
    ({ hostname }) => hostname !== LOCAL_HOST,
    (route) => answerOutside(route, visit),
  );
  await page.addInitScript(
    ([key, value]) => {
      if (value != null && localStorage.getItem(key) == null) {
        localStorage.setItem(key, value);
      }
      Object.defineProperty(Navigator.prototype, 'userAgentData', { get: () => null });
      Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false });
      addEventListener('click', (event) => {
        if (event.target instanceof Element && event.target.closest('a[target]') != null) {
          event.preventDefault();
        }
      });
      Navigator.prototype.sendBeacon = (address, data = null) => {
        void (async () => {
          const body = await new Response(data).arrayBuffer();
          await fetch(address, { body, method: 'POST', mode: 'no-cors' });
        })();
        return true;
      };
    },
    [COOKIE_CHOICE_STORAGE_KEY, choice] as const,
  );
  return visit;
}

export function pixelEvents({ pixelCalls }: MetricsVisit, name: string): ReadonlyArray<unknown> {
  return pixelCalls.flatMap(([, event, details]) => (event === name ? [details] : []));
}

export function recorderText({ recorderBodies }: MetricsVisit): string {
  return recorderBodies.map((body) => openedText(body)).join('\n');
}

async function answerOutside(route: Route, visit: MetricsVisit): Promise<void> {
  const request = route.request();
  const { hostname, pathname } = new URL(request.url());
  visit.hosts.push(hostname);
  if (hostname === 'connect.facebook.net') {
    await route.fulfill({ body: PIXEL_LIBRARY, contentType: 'text/javascript' });
    return;
  }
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
  const opened = text.startsWith(GZIP_MARK) ? gunzipSync(body).toString() : body.toString();
  try {
    return JSON.stringify(JSON.parse(opened), (_name, value: unknown) =>
      typeof value === 'string' && value.startsWith(GZIP_MARK)
        ? gunzipSync(Buffer.from(value, 'latin1')).toString()
        : value,
    );
  } catch {
    return opened;
  }
}

export type MetricsVisit = {
  hosts: string[];
  pixelCalls: ReadonlyArray<unknown>[];
  recorderBodies: Buffer[];
};
