type DurableStorage = {
  delete: (key: string) => Promise<boolean>;
  get: <Value>(key: string) => Promise<Value | undefined>;
  put: <Value>(key: string, value: Value) => Promise<void>;
};

export type DurableObjectState = { storage: DurableStorage };

type DurableObjectStub = {
  fetch: (request: Request) => Promise<Response>;
};

type DurableObjectNamespace = {
  get: (id: unknown) => DurableObjectStub;
  idFromName: (name: string) => unknown;
};

type AssetFetcher = {
  fetch: (request: Request) => Promise<Response>;
};

type CouponDatabaseStatement = {
  first: <Value>() => Promise<Value | null>;
};

type CouponDatabaseBoundStatement = {
  bind: (...values: (number | string)[]) => CouponDatabaseStatement;
};

type CouponDatabase = {
  prepare: (query: string) => CouponDatabaseBoundStatement;
};

type StoreDataDatabase = {
  prepare: (query: string) => ProductDatabaseBoundStatement;
};

type ProductDatabaseBoundStatement = {
  all: <Value>() => Promise<ProductDatabaseRows<Value>>;
  bind: (...values: (number | string)[]) => ProductDatabaseBoundStatement;
  first: <Value>() => Promise<Value | null>;
};

type ProductDatabaseRows<Value> = {
  results: Value[];
};

export type ProductDatabase = {
  prepare: (query: string) => ProductDatabaseBoundStatement;
};

export type WorkerEnvironment = {
  ASSETS: AssetFetcher;
  COUPON_DATABASE?: CouponDatabase;
  MELHOR_ENVIO_BASE_URL?: string;
  MELHOR_ENVIO_CLIENT_ID?: string;
  MELHOR_ENVIO_CLIENT_SECRET?: string;
  MELHOR_ENVIO_REDIRECT_URI?: string;
  OWNER_EMAIL?: string;
  PRODUCT_DATABASE?: ProductDatabase;
  SHIPPING_MEASURES_CONFIRMED?: string;
  SHIPPING_TOKEN_STORE: DurableObjectNamespace;
  STORE_DATA_DATABASE?: StoreDataDatabase;
  STORE_ORIGIN_POSTAL_CODE?: string;
};

export function jsonResponse(body: unknown, status: number): Response {
  return Response.json(body, { headers: { "Cache-Control": "no-store" }, status });
}

export function productJsonResponse(body: unknown, status: number): Response {
  return Response.json(body, {
    headers: { "Cache-Control": "public, max-age=0, s-maxage=300, stale-while-revalidate=3600" },
    status,
  });
}
