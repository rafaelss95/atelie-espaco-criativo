import type { DatabaseRow, WorkerEnvironment } from '#worker/shared.ts';
import { HttpStatusCode } from '#source/http-status-code.ts';
import { PromotionScopeKind } from '#source/promotions.ts';
import { parsedJson } from '#worker/product-row.ts';
import { productJsonResponse } from '#worker/shared.ts';

const storeRecordsByPath: ReadonlyMap<string, StoreRecords> = new Map([
  [
    '/api/categories',
    {
      property: 'categories',
      statement: 'SELECT id, label FROM categories WHERE is_active = 1 ORDER BY sort_order, id',
    },
  ],
  [
    '/api/feedbacks',
    {
      property: 'feedbacks',
      statement:
        'SELECT city, country_division AS countryDivision, name, product_name AS productName, quantity, rating, text FROM feedbacks WHERE is_active = 1 ORDER BY sort_order, id',
    },
  ],
  [
    '/api/promotions',
    {
      property: 'promotions',
      statement:
        'SELECT id, ends_at AS endsAt, scope_kind AS scopeKind, scope_values_json AS scopeValuesJson, starts_at AS startsAt, type, value FROM promotion_rules WHERE is_active = 1 ORDER BY id',
    },
  ],
  [
    '/api/shipping-regions',
    {
      property: 'regions',
      statement:
        'SELECT id, label, minimum_postal_code AS minimumPostalCode, maximum_postal_code AS maximumPostalCode FROM shipping_regions WHERE is_active = 1 ORDER BY sort_order, id',
    },
  ],
]);

export function storeRecordsAt(path: string): StoreRecords | null {
  return storeRecordsByPath.get(path) ?? null;
}

export async function listStoreRecords(
  request: Request,
  environment: WorkerEnvironment,
  records: StoreRecords,
): Promise<Response> {
  if (request.method !== 'GET') {
    return productJsonResponse({ error: 'method_not_allowed' }, HttpStatusCode.WRONG_METHOD);
  }
  if (environment.STORE_DATA_DATABASE == null) {
    return productJsonResponse(
      { error: 'store_data_database_unavailable' },
      HttpStatusCode.SERVICE_DOWN,
    );
  }
  const { results } = await environment.STORE_DATA_DATABASE.prepare(records.statement).all();
  const isPromotions = records.property === 'promotions';
  return productJsonResponse(
    { [records.property]: isPromotions ? results.map((row) => promotionFrom(row)) : results },
    HttpStatusCode.OK,
  );
}

function promotionFrom(row: DatabaseRow): DatabaseRow {
  const { endsAt, id, scopeKind, scopeValuesJson, startsAt, type, value } = row;
  return { endsAt, id, scope: promotionScope(scopeKind, scopeValuesJson), startsAt, type, value };
}

function promotionScope(kind: unknown, valuesJson: unknown): DatabaseRow {
  const parsed = parsedJson(valuesJson);
  const values: ReadonlyArray<unknown> = Array.isArray(parsed) ? parsed : [];
  switch (kind) {
    case PromotionScopeKind.ALL_EXCEPT:
      return { kind, productIds: values };
    case PromotionScopeKind.CATEGORIES:
      return { categoryIds: values, kind };
    case PromotionScopeKind.ONLY:
      return { kind, productIds: values };
  }
  return { kind };
}

export type StoreRecords = { property: string; statement: string };
