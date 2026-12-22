import { expect, test } from 'vitest';
import { HttpStatusCode } from '#source/http-status-code.ts';
import {
  API_ORIGIN,
  fakeDatabase,
  fakeEnvironment,
  getRequest,
} from '#tests/worker-environment.ts';
import worker from '#worker';

test.each(['/catalogo', '/produtos/tubete', '/produtos/_modelo'])(
  'sends %s to the school labels while the party products are closed',
  async (path) => {
    const response = await worker.fetch(getRequest(path), fakeEnvironment());
    expect(response.status).toBe(HttpStatusCode.TEMPORARY_REDIRECT);
    expect(response.headers.get('Location')).toBe(`${API_ORIGIN}/etiquetas`);
  },
);

test('opens the catalog again with the setting of the Worker', async () => {
  const response = await worker.fetch(
    getRequest('/catalogo'),
    fakeEnvironment({ PARTY_PRODUCTS_OPEN: 'true' }),
  );
  await expect(response.text()).resolves.toBe('asset');
});

test('lists only the school labels in the sitemap while the party products are closed', async () => {
  const response = await worker.fetch(
    getRequest('/sitemap.xml'),
    fakeEnvironment({ PRODUCT_DATABASE: fakeDatabase(() => [{ slug: 'kit-basico' }]) }),
  );
  const sitemap = await response.text();
  expect(response.status).toBe(HttpStatusCode.OK);
  expect(sitemap).toContain(`${API_ORIGIN}/etiquetas</loc>`);
  expect(sitemap).toContain(`${API_ORIGIN}/etiquetas/kit-basico</loc>`);
  expect(sitemap).not.toContain('/catalogo');
  expect(sitemap).not.toContain('/produtos/');
});

test('answers the sitemap before the database has the school labels', async () => {
  const response = await worker.fetch(
    getRequest('/sitemap.xml'),
    fakeEnvironment({ PRODUCT_DATABASE: fakeDatabase(rowsWithoutLabelsTable) }),
  );
  const sitemap = await response.text();
  expect(response.status).toBe(HttpStatusCode.OK);
  expect(sitemap).toContain(`${API_ORIGIN}/etiquetas</loc>`);
  expect(sitemap).not.toContain('/etiquetas/');
});

function rowsWithoutLabelsTable(query: string): ReadonlyArray<Record<string, unknown>> {
  if (query.includes('sqlite_master')) {
    return [];
  }
  throw new MissingTableError('no such table: school_labels');
}

class MissingTableError extends Error {
  public override readonly name = 'MissingTableError';
}
