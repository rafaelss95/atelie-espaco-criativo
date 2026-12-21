import type { ProductShippingData } from '#source/product-repository.ts';
import type { StoreDatabase, WorkerEnvironment } from '#worker/shared.ts';
import type { MelhorEnvioToken } from '#worker/shipping-token.ts';
import { isListOf, isPayload } from '#source/api-payload.ts';
import { HttpStatusCode } from '#source/http-status-code.ts';
import { MELHOR_ENVIO_USER_AGENT, melhorEnvioUrl, tokenStore } from '#worker/melhor-envio.ts';
import { productDimensions } from '#worker/product-row.ts';
import { jsonResponse } from '#worker/shared.ts';
import { isMelhorEnvioToken } from '#worker/shipping-token.ts';

const GRAMS_PER_KILOGRAM = 1000;
const MAXIMUM_PRODUCTS_PER_QUOTE = 100;
const MAXIMUM_PRODUCT_QUANTITY = 10_000;
const POSTAL_CODE_PATTERN = /^\d{8}$/u;
const SHIPPING_QUOTE_ENDPOINT = '/api/v2/me/shipment/calculate';

export async function calculateShipping(
  request: Request,
  environment: WorkerEnvironment,
): Promise<Response> {
  if (request.method !== 'POST') {
    return jsonResponse({ error: 'method_not_allowed' }, HttpStatusCode.WRONG_METHOD);
  }
  let payload: unknown = null;
  try {
    payload = await request.json();
  } catch {
    return jsonResponse({ error: 'invalid_json' }, HttpStatusCode.BAD_REQUEST);
  }
  if (!isShippingQuoteRequest(payload)) {
    return jsonResponse({ error: 'invalid_shipping_request' }, HttpStatusCode.BAD_REQUEST);
  }
  const { PRODUCT_DATABASE: database, STORE_ORIGIN_POSTAL_CODE: origin } = environment;
  if (environment.SHIPPING_MEASURES_CONFIRMED !== 'true' || !isPostalCode(origin)) {
    return jsonResponse({ error: 'shipping_not_configured' }, HttpStatusCode.SERVICE_DOWN);
  }
  if (database == null) {
    return jsonResponse({ error: 'product_database_unavailable' }, HttpStatusCode.SERVICE_DOWN);
  }
  const products = await quotedProducts(database, payload.products);
  if (products == null) {
    return jsonResponse({ error: 'product_not_found' }, HttpStatusCode.BAD_REQUEST);
  }
  return quoteResponse(environment, {
    from: { postal_code: origin },
    options: { own_hand: false, receipt: false },
    products,
    to: { postal_code: payload.destinationPostalCode },
  });
}

async function quoteResponse(environment: WorkerEnvironment, quote: unknown): Promise<Response> {
  const token = await validToken(environment);
  if (token == null) {
    return jsonResponse({ error: 'shipping_not_configured' }, HttpStatusCode.SERVICE_DOWN);
  }
  const response = await requestQuote(environment, token, quote);
  const unauthorized: number = HttpStatusCode.UNAUTHORIZED;
  const newToken = response.status === unauthorized ? await validToken(environment) : null;
  const answer = newToken == null ? response : await requestQuote(environment, newToken, quote);
  return new Response(answer.body, {
    headers: {
      'Cache-Control': 'no-store',
      'Content-Type': answer.headers.get('Content-Type') ?? 'application/json',
    },
    status: answer.status,
  });
}

function isPostalCode(value: unknown): value is string {
  return typeof value === 'string' && POSTAL_CODE_PATTERN.test(value);
}

function isShippingProduct(value: unknown): value is ShippingQuoteProduct {
  if (!isPayload(value)) {
    return false;
  }
  const { productId, quantity } = value;
  return (
    typeof productId === 'string' &&
    productId.length > 0 &&
    typeof quantity === 'number' &&
    isWithin(quantity, MAXIMUM_PRODUCT_QUANTITY)
  );
}

function isShippingQuoteRequest(value: unknown): value is ShippingQuoteRequest {
  return (
    isPayload(value) &&
    isPostalCode(value.destinationPostalCode) &&
    isListOf(value.products, isShippingProduct) &&
    isWithin(value.products.length, MAXIMUM_PRODUCTS_PER_QUOTE)
  );
}

function isWithin(count: number, maximum: number): boolean {
  return Number.isInteger(count) && count > 0 && count <= maximum;
}

function melhorEnvioProduct(product: ShippingQuoteProduct, data: ProductShippingData): unknown {
  return {
    ...data.dimensionsInCentimeters,
    id: product.productId,
    insurance_value: data.insuranceValueInReais,
    quantity: product.quantity,
    weight: data.weightInGrams / GRAMS_PER_KILOGRAM,
  };
}

async function quotedProducts(
  database: StoreDatabase,
  products: ReadonlyArray<ShippingQuoteProduct>,
): Promise<ReadonlyArray<unknown> | null> {
  const rows = await Promise.all(
    products.map(async (product) => {
      const data = await shippingData(database, product.productId);
      return data == null ? null : melhorEnvioProduct(product, data);
    }),
  );
  return rows.includes(null) ? null : rows;
}

function requestQuote(
  environment: WorkerEnvironment,
  token: MelhorEnvioToken,
  quote: unknown,
): Promise<Response> {
  return fetch(melhorEnvioUrl(SHIPPING_QUOTE_ENDPOINT, environment), {
    body: JSON.stringify(quote),
    headers: {
      Accept: 'application/json',
      Authorization: `Bearer ${token.accessToken}`,
      'Content-Type': 'application/json',
      'User-Agent': MELHOR_ENVIO_USER_AGENT,
    },
    method: 'POST',
  });
}

async function shippingData(
  database: StoreDatabase,
  productId: string,
): Promise<ProductShippingData | null> {
  const row = await database
    .prepare(
      'SELECT dimensions_json, piece_price_in_reais, weight_in_grams_per_piece FROM products WHERE id = ? AND is_active = 1',
    )
    .bind(productId)
    .first();
  const dimensionsInCentimeters = row == null ? null : productDimensions(row.dimensions_json);
  if (row == null || dimensionsInCentimeters == null) {
    return null;
  }
  return {
    dimensionsInCentimeters,
    insuranceValueInReais: Number(row.piece_price_in_reais),
    weightInGrams: Number(row.weight_in_grams_per_piece),
  };
}

async function validToken(environment: WorkerEnvironment): Promise<MelhorEnvioToken | null> {
  const response = await tokenStore(environment).fetch(
    new Request('https://token-store/token/valid', { method: 'POST' }),
  );
  const token: unknown = response.ok ? await response.json() : null;
  return isMelhorEnvioToken(token) ? token : null;
}

type ShippingQuoteProduct = { productId: string; quantity: number };

type ShippingQuoteRequest = {
  destinationPostalCode: string;
  products: ReadonlyArray<ShippingQuoteProduct>;
};
