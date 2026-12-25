import { expect, test } from 'vitest';
import { HttpStatusCode } from '#source/http-status-code';
import { API_ORIGIN, fakeEnvironment, getRequest, postRequest } from '#tests/worker-environment';
import worker from '#worker';

const emptySite = fakeEnvironment({
  ASSETS: {
    fetch: () => Promise.resolve(new Response(null, { status: HttpStatusCode.NOT_FOUND })),
  },
});

test.each([
  '/404',
  '/catalogo',
  '/etiquetas',
  '/produtos',
  '/produtos/kit-que-nao-existe',
  '/produtos/tubete',
  '/qualquer/pagina.html',
])('sends the missing page %s to the home page', async (path) => {
  const response = await worker.fetch(getRequest(path), emptySite);
  expect(response.status).toBe(HttpStatusCode.TEMPORARY_REDIRECT);
  expect(response.headers.get('Location')).toBe(`${API_ORIGIN}/`);
});

test('sends the former address of a label to the new one', async () => {
  const response = await worker.fetch(getRequest('/etiquetas/kit-basico?origem=teste'), emptySite);
  expect(response.status).toBe(HttpStatusCode.PERMANENT_REDIRECT);
  expect(response.headers.get('Location')).toBe(`${API_ORIGIN}/produtos/kit-basico?origem=teste`);
});

test.each(['/api/products', '/api/unknown', '/assets/missing.png', '/_astro/missing.js'])(
  'keeps %s as missing',
  async (path) => {
    const response = await worker.fetch(getRequest(path), emptySite);
    expect(response.status).toBe(HttpStatusCode.NOT_FOUND);
  },
);

test('lets no browser keep the answer of a missing file', async () => {
  const headers = { 'Cache-Control': 'public, max-age=31536000, immutable' };
  const site = fakeEnvironment({
    ASSETS: {
      fetch: () =>
        Promise.resolve(new Response(null, { headers, status: HttpStatusCode.NOT_FOUND })),
    },
  });
  const response = await worker.fetch(getRequest('/_astro/missing.js'), site);
  expect(response.status).toBe(HttpStatusCode.NOT_FOUND);
  expect(response.headers.get('Cache-Control')).toBe('no-store');
});

test('keeps a missing address of a form as missing', async () => {
  const response = await worker.fetch(postRequest('/produtos'), emptySite);
  expect(response.status).toBe(HttpStatusCode.NOT_FOUND);
});

test('serves a page that exists', async () => {
  const response = await worker.fetch(getRequest('/produtos/kit-basico'), fakeEnvironment());
  await expect(response.text()).resolves.toBe('asset');
});
