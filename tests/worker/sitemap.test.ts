import { expect, test } from 'vitest';
import { HttpStatusCode } from '#source/http-status-code';
import {
  API_ORIGIN,
  fakeDatabase,
  fakeEnvironment,
  getRequest,
  postRequest,
} from '#tests/worker-environment';
import worker from '#worker';
import { SITEMAP_PATH } from '#worker/sitemap';

test('lists the home page, the labels, and the privacy policy in the sitemap', async () => {
  const database = fakeDatabase(() => [{ name: 'school_labels', slug: 'kit-basico' }]);
  const response = await worker.fetch(
    getRequest(SITEMAP_PATH),
    fakeEnvironment({ STORE_DATA_DATABASE: database }),
  );
  expect(response.headers.get('Content-Type')).toContain('application/xml');
  const text = await response.text();
  const locations = [...text.matchAll(/<loc>(?<address>[^<]+)</gu)];
  expect(locations.map(({ groups }) => groups?.address)).toEqual([
    `${API_ORIGIN}/`,
    `${API_ORIGIN}/etiquetas/kit-basico`,
    `${API_ORIGIN}/privacidade`,
  ]);
});

test('answers the sitemap before the table of the labels exists', async () => {
  const response = await worker.fetch(
    getRequest(SITEMAP_PATH),
    fakeEnvironment({ STORE_DATA_DATABASE: fakeDatabase(() => []) }),
  );
  expect(response.status).toBe(HttpStatusCode.OK);
  await expect(response.text()).resolves.toContain(
    `<loc>${API_ORIGIN}/</loc></url><url><loc>${API_ORIGIN}/privacidade</loc></url></urlset>`,
  );
});

test('explains a missing database', async () => {
  const response = await worker.fetch(getRequest(SITEMAP_PATH), fakeEnvironment());
  expect(response.status).toBe(HttpStatusCode.SERVICE_DOWN);
});

test('only answers a request that reads', async () => {
  const response = await worker.fetch(postRequest(SITEMAP_PATH, {}), fakeEnvironment());
  expect(response.status).toBe(HttpStatusCode.WRONG_METHOD);
});
