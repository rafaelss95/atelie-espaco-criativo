import { afterEach, expect, test, vi } from 'vitest';
import { getCategoriesFromApi } from '#source/category-api-client.ts';

afterEach(() => {
  vi.unstubAllGlobals();
});

test('loads category records from the API and rejects malformed records', async () => {
  const categories = [{ id: 'aniversario', label: 'Aniversário' }];
  const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(Response.json({ categories }));
  vi.stubGlobal('fetch', fetchMock);
  await expect(getCategoriesFromApi()).resolves.toEqual(categories);
  const [[address] = []] = fetchMock.mock.calls;
  expect(address).toBe('/api/categories');
  vi.stubGlobal(
    'fetch',
    vi.fn<typeof fetch>().mockResolvedValue(Response.json({ categories: [{}] })),
  );
  await expect(getCategoriesFromApi()).resolves.toEqual([]);
});
