import { expect, test } from '@playwright/test';

test('the local server answers with the records of the migrations', async ({ request }) => {
  const records = [
    { list: 'categories', path: '/api/categories', record: { id: 'batizado', label: 'Batizado' } },
    {
      list: 'feedbacks',
      path: '/api/feedbacks',
      record: { city: 'Itabaiana', name: 'Caio', rating: 5 },
    },
    { list: 'promotions', path: '/api/promotions', record: { id: 'site-wide-5', value: 5 } },
    {
      list: 'regions',
      path: '/api/shipping-regions',
      record: { id: 'SAO_PAULO', label: 'São Paulo' },
    },
  ];
  for (const { list, path, record } of records) {
    const response = await request.get(path);
    expect(response.ok(), path).toBe(true);
    await expect(response.json(), path).resolves.toMatchObject({
      [list]: expect.arrayContaining([expect.objectContaining(record)]),
    });
  }
});
