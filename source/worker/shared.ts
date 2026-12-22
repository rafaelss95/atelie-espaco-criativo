import { HttpStatusCode } from '#source/http-status-code.ts';

export function decodedPath(path: string): string | null {
  try {
    return decodeURIComponent(path);
  } catch {
    return null;
  }
}

export function jsonResponse(body: unknown, status: number): Response {
  return Response.json(body, { headers: { 'Cache-Control': 'no-store' }, status });
}

export async function postedPayload<T>(
  request: Request,
  isExpected: (value: unknown) => value is T,
  error: string,
): Promise<Response | T> {
  if (request.method !== 'POST') {
    return jsonResponse({ error: 'method_not_allowed' }, HttpStatusCode.WRONG_METHOD);
  }
  let payload: unknown = null;
  try {
    payload = await request.json();
  } catch {
    return jsonResponse({ error: 'invalid_json' }, HttpStatusCode.BAD_REQUEST);
  }
  return isExpected(payload) ? payload : jsonResponse({ error }, HttpStatusCode.BAD_REQUEST);
}

export function productJsonResponse(body: unknown, status: number): Response {
  return Response.json(body, {
    headers: { 'Cache-Control': 'public, max-age=0, s-maxage=300, stale-while-revalidate=3600' },
    status,
  });
}

type AssetFetcher = { fetch: (request: Request) => Promise<Response> };

export type DatabaseRow = Record<string, unknown>;

type DatabaseRows = { results: ReadonlyArray<DatabaseRow> };

type DatabaseStatement = {
  all: () => Promise<DatabaseRows>;
  bind: (...values: ReadonlyArray<number | string>) => DatabaseStatement;
  first: () => Promise<DatabaseRow | null>;
};

type DurableObjectNamespace = {
  get: (id: unknown) => DurableObjectStub;
  idFromName: (name: string) => unknown;
};

export type DurableObjectState = { storage: DurableStorage };

export type DurableObjectStub = { fetch: (request: Request) => Promise<Response> };

type DurableStorage = {
  delete: (key: string) => Promise<boolean>;
  get: (key: string) => Promise<unknown>;
  put: (key: string, value: unknown) => Promise<void>;
};

export type StoreDatabase = { prepare: (query: string) => DatabaseStatement };

export type WorkerEnvironment = {
  ASSETS: AssetFetcher;
  COUPON_DATABASE?: StoreDatabase;
  MELHOR_ENVIO_BASE_URL?: string;
  MELHOR_ENVIO_CLIENT_ID?: string;
  MELHOR_ENVIO_CLIENT_SECRET?: string;
  MELHOR_ENVIO_REDIRECT_URI?: string;
  OWNER_EMAIL?: string;
  PARTY_PRODUCTS_OPEN?: string;
  PRODUCT_DATABASE?: StoreDatabase;
  SHIPPING_MEASURES_CONFIRMED?: string;
  SHIPPING_TOKEN_STORE: DurableObjectNamespace;
  STORE_DATA_DATABASE?: StoreDatabase;
  STORE_ORIGIN_POSTAL_CODE?: string;
};
