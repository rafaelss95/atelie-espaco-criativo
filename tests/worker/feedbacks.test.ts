import { expect, test } from 'vitest';
import { HttpStatusCode } from '#source/http-status-code.ts';
import {
  fakeDatabase,
  fakeEnvironment,
  getRequest,
  postRequest,
} from '#tests/worker-environment.ts';
import worker from '#worker';
import { FEEDBACKS_PATH } from '#worker/feedbacks.ts';

const feedback = { city: 'Aracaju', name: 'Ana', rating: 5 };

test('answers the feedbacks of the store and lets the edge keep them', async () => {
  const environment = fakeEnvironment({ STORE_DATA_DATABASE: fakeDatabase(() => [feedback]) });
  const response = await worker.fetch(getRequest(FEEDBACKS_PATH), environment);
  expect(response.status).toBe(HttpStatusCode.OK);
  expect(response.headers.get('Cache-Control')).toContain('s-maxage');
  await expect(response.json()).resolves.toEqual({ feedbacks: [feedback] });
});

test('explains a missing database', async () => {
  const response = await worker.fetch(getRequest(FEEDBACKS_PATH), fakeEnvironment());
  expect(response.status).toBe(HttpStatusCode.SERVICE_DOWN);
});

test('only answers a request that reads', async () => {
  const response = await worker.fetch(postRequest(FEEDBACKS_PATH, {}), fakeEnvironment());
  expect(response.status).toBe(HttpStatusCode.WRONG_METHOD);
});
