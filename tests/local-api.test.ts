import type { IncomingMessage, ServerResponse } from 'node:http';
import { once } from 'node:events';
import { createServer } from 'node:http';
import { expect, test } from 'vitest';
import { HttpStatusCode } from '#source/http-status-code.ts';
import { answerWithLocalApi, migratedDatabase } from '#source/local-api.ts';

test('the local server answers the store API from the migrations', async () => {
  const response = await localAnswer('/api/feedbacks');
  expect(response.status).toBe(HttpStatusCode.OK);
  await expect(response.text()).resolves.toContain('"name":"Caio"');
  const missing = await localAnswer('/api/missing');
  expect(missing.status).toBe(HttpStatusCode.NOT_FOUND);
});

test('the local server answers the sitemap from the migrations', async () => {
  const response = await localAnswer('/sitemap.xml');
  expect(response.status).toBe(HttpStatusCode.OK);
  await expect(response.text()).resolves.toContain('/etiquetas/kit-basico</loc>');
});

test('the local server keeps the preview host on the way home', async () => {
  const response = await localAnswer('/etiquetas', { redirect: 'manual' });
  expect(response.status).toBe(HttpStatusCode.TEMPORARY_REDIRECT);
  expect(response.headers.get('Location')).toBe(`${new URL(response.url).origin}/`);
});

test('the local database holds what the migrations store', async () => {
  const database = migratedDatabase();
  const { results } = await database.prepare('SELECT slug FROM school_labels').all();
  expect(results.length).toBeGreaterThan(0);
  await expect(
    database.prepare("SELECT slug FROM school_labels WHERE slug = 'missing'").first(),
  ).resolves.toBeNull();
});

test('the migrations delete the party products and keep the feedbacks', async () => {
  const database = migratedDatabase();
  await expect(database.prepare('SELECT id FROM products').first()).resolves.toBeNull();
  await expect(database.prepare('SELECT id FROM categories').first()).resolves.toBeNull();
  await expect(database.prepare('SELECT id FROM feedbacks').first()).resolves.not.toBeNull();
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
