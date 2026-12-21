import { expect, test } from 'vitest';
import type { DatabaseRow } from '#worker/shared.ts';
import { HttpStatusCode } from '#source/http-status-code.ts';
import { fakeDatabase, fakeEnvironment, getRequest } from '#tests/worker-environment.ts';
import worker from '#worker';

const CATEGORY_ROWS = [{ id: 'aniversario', label: 'Birthday' }];
const FEEDBACK_ROWS = [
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
const PROMOTION = { endsAt: null, startsAt: null, type: 'percentage', value: 5 };
const PROMOTION_ROWS = [
  { ...PROMOTION, id: 'all', scopeKind: 'all', scopeValuesJson: '[]' },
  { ...PROMOTION, id: 'only', scopeKind: 'only', scopeValuesJson: '["kit"]' },
  { ...PROMOTION, id: 'party', scopeKind: 'categories', scopeValuesJson: '["aniversario"]' },
  { ...PROMOTION, id: 'broken', scopeKind: 'allExcept', scopeValuesJson: '[' },
];
const PROMOTIONS = [
  { ...PROMOTION, id: 'all', scope: { kind: 'all' } },
  { ...PROMOTION, id: 'only', scope: { kind: 'only', productIds: ['kit'] } },
  { ...PROMOTION, id: 'party', scope: { categoryIds: ['aniversario'], kind: 'categories' } },
  { ...PROMOTION, id: 'broken', scope: { kind: 'allExcept', productIds: [] } },
];
const SHIPPING_REGION_ROWS = [
  { id: 'SP', label: 'São Paulo', maximumPostalCode: 19_999_999, minimumPostalCode: 1_000_000 },
];
const rowsByTable: ReadonlyMap<string, ReadonlyArray<DatabaseRow>> = new Map<
  string,
  ReadonlyArray<DatabaseRow>
>([
  ['categories', CATEGORY_ROWS],
  ['feedbacks', FEEDBACK_ROWS],
  ['promotion_rules', PROMOTION_ROWS],
  ['shipping_regions', SHIPPING_REGION_ROWS],
]);

test.each([
  { expected: CATEGORY_ROWS, path: '/api/categories', property: 'categories' },
  { expected: FEEDBACK_ROWS, path: '/api/feedbacks', property: 'feedbacks' },
  { expected: PROMOTIONS, path: '/api/promotions', property: 'promotions' },
  { expected: SHIPPING_REGION_ROWS, path: '/api/shipping-regions', property: 'regions' },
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
  expect(response.status).toBe(HttpStatusCode.SERVICE_UNAVAILABLE);
});

function rowsOf(query: string): ReadonlyArray<DatabaseRow> {
  const table = /FROM (?<table>\w+)/u.exec(query)?.groups?.table ?? '';
  return rowsByTable.get(table) ?? [];
}
