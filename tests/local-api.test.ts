import type { IncomingMessage, ServerResponse } from 'node:http';
import { once } from 'node:events';
import { createServer } from 'node:http';
import { expect, test } from 'vitest';
import { HttpStatusCode } from '#source/http-status-code.ts';
import { answerWithLocalApi, migratedDatabase } from '#source/local-api.ts';

test('the local server answers the store API from the migrations', async () => {
  const response = await localAnswer('/api/products/tubete');
  expect(response.status).toBe(HttpStatusCode.OK);
  await expect(response.json()).resolves.toMatchObject({ product: { routeSlug: 'tubete' } });
  const missing = await localAnswer('/api/missing');
  expect(missing.status).toBe(HttpStatusCode.NOT_FOUND);
});

test('the local server answers the sitemap from the migrations', async () => {
  const response = await localAnswer('/sitemap.xml');
  expect(response.status).toBe(HttpStatusCode.OK);
  await expect(response.text()).resolves.toContain('/etiquetas/kit-basico</loc>');
});

test('the local server keeps the preview host on the catalog redirect', async () => {
  const response = await localAnswer('/catalogo', { redirect: 'manual' });
  expect(response.status).toBe(HttpStatusCode.TEMPORARY_REDIRECT);
  expect(response.headers.get('Location')).toBe(`${new URL(response.url).origin}/etiquetas`);
});

test('the local server reads the body of a request', async () => {
  const response = await localAnswer('/api/coupons', {
    body: JSON.stringify({ code: 'NO SUCH COUPON' }),
    method: 'POST',
  });
  expect(response.status).toBe(HttpStatusCode.OK);
  await expect(response.json()).resolves.toEqual({ coupon: null });
});

test('the local database holds what the migrations store', async () => {
  const database = migratedDatabase();
  const { results } = await database.prepare('SELECT id FROM products').all();
  expect(results.length).toBeGreaterThan(0);
  const product = await database
    .prepare('SELECT title FROM products WHERE route_slug = ?')
    .bind('tubete')
    .first();
  expect(product).toEqual({ title: 'Tubete' });
  await expect(
    database.prepare('SELECT title FROM products WHERE route_slug = ?').bind('missing').first(),
  ).resolves.toBeNull();
});

test('no product text shows an escaped character', async () => {
  const { results } = await migratedDatabase()
    .prepare("SELECT id FROM products WHERE description LIKE '%&%;%'")
    .all();
  expect(results).toEqual([]);
});

async function answer(message: IncomingMessage, response: ServerResponse): Promise<void> {
  try {
    await answerWithLocalApi(message, response);
  } catch {
    response.destroy();
  }
}

async function localAnswer(path: string, options: RequestInit = {}): Promise<Response> {
  const server = createServer((message, response) => {
    void answer(message, response);
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const address = server.address();
  const portNumber = address == null || typeof address === 'string' ? 0 : address.port;
  try {
    return await fetch(`http://127.0.0.1:${String(portNumber)}${path}`, options);
  } finally {
    server.close();
  }
}
