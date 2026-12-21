import type { DatabaseRow, StoreDatabase, WorkerEnvironment } from '#worker/shared.ts';
import { HttpStatusCode } from '#source/http-status-code.ts';
import { productDatabaseRecord } from '#worker/product-row.ts';
import { decodedPath, productJsonResponse } from '#worker/shared.ts';

export const PRODUCTS_API_PATH = '/api/products';

const PRODUCT_COLUMNS =
  'id, route_slug, category_id, page_path, title, description, includes, finishing, differential, piece_price_in_reais, weight_in_grams_per_piece, dimensions_json, images_json, piece_mix_json, is_featured';

export function findProductRow(
  database: StoreDatabase,
  routeSlug: string,
): Promise<DatabaseRow | null> {
  return database
    .prepare(`SELECT ${PRODUCT_COLUMNS} FROM products WHERE route_slug = ? AND is_active = 1`)
    .bind(routeSlug)
    .first();
}

export async function listProducts(
  request: Request,
  environment: WorkerEnvironment,
): Promise<Response> {
  if (request.method !== 'GET') {
    return productJsonResponse({ error: 'method_not_allowed' }, HttpStatusCode.METHOD_NOT_ALLOWED);
  }
  if (environment.PRODUCT_DATABASE == null) {
    return missingDatabaseResponse();
  }
  const { results } = await environment.PRODUCT_DATABASE.prepare(
    `SELECT ${PRODUCT_COLUMNS} FROM products WHERE is_active = 1 ORDER BY sort_order, title`,
  ).all();
  const products = results
    .map((row) => productDatabaseRecord(row))
    .filter((product) => product != null);
  return productJsonResponse({ products }, HttpStatusCode.OK);
}

export async function productBySlug(
  request: Request,
  pathname: string,
  environment: WorkerEnvironment,
): Promise<Response> {
  if (request.method !== 'GET') {
    return productJsonResponse({ error: 'method_not_allowed' }, HttpStatusCode.METHOD_NOT_ALLOWED);
  }
  const routeSlug = decodedPath(pathname.slice(PRODUCTS_API_PATH.length + 1));
  if (routeSlug == null) {
    return productJsonResponse({ error: 'invalid_product_path' }, HttpStatusCode.BAD_REQUEST);
  }
  if (environment.PRODUCT_DATABASE == null) {
    return missingDatabaseResponse();
  }
  const row = await findProductRow(environment.PRODUCT_DATABASE, routeSlug);
  const product = row == null ? null : productDatabaseRecord(row);
  return product == null
    ? productJsonResponse({ error: 'product_not_found' }, HttpStatusCode.NOT_FOUND)
    : productJsonResponse({ product }, HttpStatusCode.OK);
}

function missingDatabaseResponse(): Response {
  return productJsonResponse(
    { error: 'product_database_unavailable' },
    HttpStatusCode.SERVICE_UNAVAILABLE,
  );
}
