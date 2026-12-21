import { expect, test } from 'vitest';
import type { DatabaseRow } from '#worker/shared.ts';
import { HttpStatusCode } from '#source/http-status-code.ts';
import { fakeDatabase, fakeEnvironment, getRequest } from '#tests/worker-environment.ts';
import worker from '#worker';

const categoryRows = [{ id: 'aniversario', label: 'Birthday' }];
const feedbackRows = [
  {
    city: 'Aracaju',
    countryDivision: 'SE',
    name: 'Client',
    productName: 'Box',
    quantity: 12,
    rating: 5,
    text: 'Great.',
  },
];
const promotion = { endsAt: null, startsAt: null, type: 'percentage', value: 5 };
const promotionRows = [
  { ...promotion, id: 'all', scopeKind: 'all', scopeValuesJson: '[]' },
  { ...promotion, id: 'only', scopeKind: 'only', scopeValuesJson: '["kit"]' },
  { ...promotion, id: 'party', scopeKind: 'categories', scopeValuesJson: '["aniversario"]' },
  { ...promotion, id: 'broken', scopeKind: 'allExcept', scopeValuesJson: '[' },
];
const PROMOTIONS = [
  { ...promotion, id: 'all', scope: { kind: 'all' } },
  { ...promotion, id: 'only', scope: { kind: 'only', productIds: ['kit'] } },
  { ...promotion, id: 'party', scope: { categoryIds: ['aniversario'], kind: 'categories' } },
  { ...promotion, id: 'broken', scope: { kind: 'allExcept', productIds: [] } },
];
const shippingRegionRows = [
  { id: 'SP', label: 'São Paulo', maximumPostalCode: 19_999_999, minimumPostalCode: 1_000_000 },
];
const rowsByTable: ReadonlyMap<string, ReadonlyArray<DatabaseRow>> = new Map<
  string,
  ReadonlyArray<DatabaseRow>
>([
  ['categories', categoryRows],
  ['feedbacks', feedbackRows],
  ['promotion_rules', promotionRows],
  ['shipping_regions', shippingRegionRows],
]);

test.each([
  { expected: categoryRows, path: '/api/categories', property: 'categories' },
  { expected: feedbackRows, path: '/api/feedbacks', property: 'feedbacks' },
  { expected: PROMOTIONS, path: '/api/promotions', property: 'promotions' },
  { expected: shippingRegionRows, path: '/api/shipping-regions', property: 'regions' },
])('returns the records of $path from D1', async ({ expected, path, property }) => {
  const database = fakeDatabase((query) => rowsOf(query));
  const response = await worker.fetch(
    getRequest(path),
    fakeEnvironment({ STORE_DATA_DATABASE: database }),
  );
  expect(response.status).toBe(HttpStatusCode.OK);
  await expect(response.json()).resolves.toStrictEqual({ [property]: expected });
});

test('returns a service error when the store data database is unavailable', async () => {
  const response = await worker.fetch(getRequest('/api/feedbacks'), fakeEnvironment());
  expect(response.status).toBe(HttpStatusCode.SERVICE_DOWN);
});

function rowsOf(query: string): ReadonlyArray<DatabaseRow> {
  const table = /FROM (?<table>\w+)/u.exec(query)?.groups?.table ?? '';
  return rowsByTable.get(table) ?? [];
}
