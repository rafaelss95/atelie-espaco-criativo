import { expect, test } from 'vitest';
import { HttpStatusCode } from '#source/http-status-code';
import { whatsappInstagramHref } from '#source/whatsapp-href';
import { fakeEnvironment, getRequest } from '#tests/worker-environment';
import worker from '#worker';
import { QUOTE_PATH } from '#worker/quote-redirect';

test('sends the short address of a quote to WhatsApp, only for now', async () => {
  const response = await worker.fetch(getRequest(QUOTE_PATH), fakeEnvironment());
  expect(response.status).toBe(HttpStatusCode.TEMPORARY_REDIRECT);
  expect(response.headers.get('Location')).toBe(whatsappInstagramHref());
});

test('leaves what Instagram adds to the short address out of WhatsApp', async () => {
  const response = await worker.fetch(getRequest(`${QUOTE_PATH}?fbclid=abc`), fakeEnvironment());
  expect(response.headers.get('Location')).toBe(whatsappInstagramHref());
});
