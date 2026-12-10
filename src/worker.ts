import type { CouponRecord } from "#source/coupon.ts";
import type {
  ProductApiRecord,
  ProductRecord,
  ProductShippingData,
} from "#source/product-repository.ts";
import { HttpStatusCode } from "#source/http-status-code.ts";

type DurableStorage = {
  delete: (key: string) => Promise<boolean>;
  get: <Value>(key: string) => Promise<Value | undefined>;
  put: <Value>(key: string, value: Value) => Promise<void>;
};

type DurableObjectState = { storage: DurableStorage };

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

type SitemapProductRow = {
  route_slug: string;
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

type ShippingQuoteProduct = {
  productId: string;
  quantity: number;
};

type ShippingQuoteRequest = {
  destinationPostalCode: string;
  products: ShippingQuoteProduct[];
};

type MelhorEnvioToken = {
  accessToken: string;
  expiresAt: number;
  refreshToken: string;
};

type MelhorEnvioTokenPayload = {
  access_token?: string;
  expires_in?: number;
  refresh_token?: string;
};

type MelhorEnvioAddress = {
  postal_code: string;
};

type MelhorEnvioOptions = {
  own_hand: boolean;
  receipt: boolean;
};

type OAuthState = {
  expiresAt: number;
  state: string;
};

type CouponLookupRequest = {
  code: string;
};

const MAXIMUM_PRODUCTS_PER_QUOTE = 100;
const MAXIMUM_PRODUCT_QUANTITY = 10_000;
const MINIMUM_POSITIVE_NUMBER = 0;
const GRAMS_PER_KILOGRAM = 1000;
const MILLISECONDS_PER_SECOND = 1000;
const TOKEN_REFRESH_EARLY_IN_MILLISECONDS = 300_000;
const OAUTH_STATE_TTL_IN_MILLISECONDS = 600_000;
const SHIPPING_QUOTE_PATH = "/api/shipping-quotes";
const COUPON_LOOKUP_PATH = "/api/coupons";
const PRODUCTS_API_PATH = "/api/products";
const CATEGORIES_API_PATH = "/api/categories";
const FEEDBACKS_API_PATH = "/api/feedbacks";
const PROMOTIONS_API_PATH = "/api/promotions";
const SHIPPING_REGIONS_API_PATH = "/api/shipping-regions";
const PRODUCT_PAGE_TEMPLATE_PATH = "/produtos/_modelo.html";
const SITEMAP_PATH = "/sitemap.xml";
const SHIPPING_CONNECT_PATH = "/api/shipping/connect";
const SHIPPING_CALLBACK_PATH = "/api/shipping/callback";
const TOKEN_STORE_NAME = "melhor-envio";
const SHIPPING_QUOTE_ENDPOINT = "/api/v2/me/shipment/calculate";
const OAUTH_AUTHORIZE_ENDPOINT = "/oauth/authorize";
const OAUTH_TOKEN_ENDPOINT = "/oauth/token";
const SHIPPING_SCOPE = "shipping-calculate";
const SUPPORT_EMAIL = "milenefontes2001@icloud.com";
const APPLICATION_NAME = "Atelie Espaco Criativo";
const PRODUCTION_BASE_URL = "https://melhorenvio.com.br";
const TOKEN_STORAGE_KEY = "oauth-token";
const OAUTH_STATE_STORAGE_KEY = "oauth-state";
const MAXIMUM_COUPON_CODE_LENGTH = 64;

function jsonResponse(body: unknown, status: number): Response {
  return Response.json(body, {
    headers: { "Cache-Control": "no-store" },
    status,
  });
}

function productJsonResponse(body: unknown, status: number): Response {
  return Response.json(body, {
    headers: {
      "Cache-Control": "public, max-age=0, s-maxage=300, stale-while-revalidate=3600",
    },
    status,
  });
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/gu, (character) => {
    switch (character) {
      case "&": {
        return "&amp;";
      }
      case "<": {
        return "&lt;";
      }
      case ">": {
        return "&gt;";
      }
      case '"': {
        return "&quot;";
      }
      default: {
        return "&#39;";
      }
    }
  });
}

function productDatabaseRecord(row: Record<string, unknown>): ProductApiRecord | null {
  try {
    const dimensions = JSON.parse(
      String(row.dimensions_json),
    ) as ProductRecord["dimensionsInCentimeters"];
    const images = JSON.parse(String(row.images_json)) as ProductRecord["images"];
    const pieceMix = row.piece_mix_json
      ? (JSON.parse(String(row.piece_mix_json)) as ProductRecord["pieceMix"])
      : null;
    if (
      !Array.isArray(images) ||
      typeof row.id !== "string" ||
      typeof row.route_slug !== "string"
    ) {
      return null;
    }
    return {
      categoryId: String(row.category_id),
      description: String(row.description),
      differential: String(row.differential),
      dimensionsInCentimeters: dimensions,
      finishing: String(row.finishing),
      id: row.id as ProductRecord["id"],
      images,
      includes: String(row.includes),
      isFeatured: Number(row.is_featured) === 1,
      pagePath: String(row.page_path),
      pieceMix,
      piecePriceInReais: Number(row.piece_price_in_reais),
      routeSlug: row.route_slug,
      title: String(row.title),
      weightInGramsPerPiece: Number(row.weight_in_grams_per_piece),
    };
  } catch {
    return null;
  }
}

async function listProducts(request: Request, environment: WorkerEnvironment): Promise<Response> {
  if (request.method !== "GET") {
    return productJsonResponse({ error: "method_not_allowed" }, HttpStatusCode.METHOD_NOT_ALLOWED);
  }
  if (!environment.PRODUCT_DATABASE) {
    return productJsonResponse(
      { error: "product_database_unavailable" },
      HttpStatusCode.SERVICE_UNAVAILABLE,
    );
  }
  const result = await environment.PRODUCT_DATABASE.prepare(
    "SELECT id, route_slug, category_id, page_path, title, description, includes, finishing, differential, piece_price_in_reais, weight_in_grams_per_piece, dimensions_json, images_json, piece_mix_json, is_featured FROM products WHERE is_active = 1 ORDER BY sort_order, title",
  ).all<Record<string, unknown>>();
  const products = result.results.map(productDatabaseRecord).filter((product) => product !== null);
  return productJsonResponse({ products }, HttpStatusCode.OK);
}

async function listStoreRecords(
  request: Request,
  environment: WorkerEnvironment,
  path: string,
): Promise<Response> {
  if (request.method !== "GET") {
    return productJsonResponse({ error: "method_not_allowed" }, HttpStatusCode.METHOD_NOT_ALLOWED);
  }
  if (!environment.STORE_DATA_DATABASE) {
    return productJsonResponse(
      { error: "store_data_database_unavailable" },
      HttpStatusCode.SERVICE_UNAVAILABLE,
    );
  }
  const statements = {
    [CATEGORIES_API_PATH]:
      "SELECT id, label FROM categories WHERE is_active = 1 ORDER BY sort_order, id",
    [FEEDBACKS_API_PATH]:
      "SELECT city, country_division AS countryDivision, name, product_name AS productName, quantity, rating, text FROM feedbacks WHERE is_active = 1 ORDER BY sort_order, id",
    [PROMOTIONS_API_PATH]:
      "SELECT id, ends_at AS endsAt, scope_kind AS scopeKind, scope_values_json AS scopeValuesJson, starts_at AS startsAt, type, value FROM promotion_rules WHERE is_active = 1 ORDER BY id",
    [SHIPPING_REGIONS_API_PATH]:
      "SELECT id, label, minimum_postal_code AS minimumPostalCode, maximum_postal_code AS maximumPostalCode FROM shipping_regions WHERE is_active = 1 ORDER BY sort_order, id",
  };
  const statement = statements[path as keyof typeof statements];
  const result =
    await environment.STORE_DATA_DATABASE.prepare(statement).all<Record<string, unknown>>();
  if (path === CATEGORIES_API_PATH) {
    return productJsonResponse({ categories: result.results }, HttpStatusCode.OK);
  }
  if (path === FEEDBACKS_API_PATH) {
    return productJsonResponse({ feedbacks: result.results }, HttpStatusCode.OK);
  }
  if (path === SHIPPING_REGIONS_API_PATH) {
    return productJsonResponse({ regions: result.results }, HttpStatusCode.OK);
  }
  const promotions = result.results.map((row) => {
    let values: string[] = [];
    try {
      const parsedValues: unknown = JSON.parse(String(row.scopeValuesJson ?? "[]"));
      if (Array.isArray(parsedValues) && parsedValues.every((value) => typeof value === "string")) {
        values = parsedValues;
      }
    } catch {
      values = [];
    }
    let scope: Record<string, unknown> = { kind: row.scopeKind };
    if (row.scopeKind === "allExcept" || row.scopeKind === "only") {
      scope = { kind: row.scopeKind, productIds: values };
    } else if (row.scopeKind === "categories") {
      scope = { categoryIds: values, kind: row.scopeKind };
    }
    return {
      endsAt: row.endsAt,
      id: row.id,
      scope,
      startsAt: row.startsAt,
      type: row.type,
      value: row.value,
    };
  });
  return productJsonResponse({ promotions }, HttpStatusCode.OK);
}

async function productSitemap(request: Request, environment: WorkerEnvironment): Promise<Response> {
  if (request.method !== "GET") {
    return new Response(null, { status: HttpStatusCode.METHOD_NOT_ALLOWED });
  }
  if (!environment.PRODUCT_DATABASE) {
    return new Response("Product database unavailable", {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
      status: HttpStatusCode.SERVICE_UNAVAILABLE,
    });
  }
  const products = await environment.PRODUCT_DATABASE.prepare(
    "SELECT route_slug FROM products WHERE is_active = 1 ORDER BY sort_order, title",
  ).all<SitemapProductRow>();
  const origin = new URL(request.url).origin;
  const locations = products.results.map(
    (product) =>
      `<url><loc>${origin}/produtos/${encodeURIComponent(product.route_slug)}</loc></url>`,
  );
  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    `<url><loc>${origin}/</loc></url>`,
    `<url><loc>${origin}/catalogo</loc></url>`,
    ...locations,
    "</urlset>",
  ].join("");
  return new Response(body, {
    headers: {
      "Cache-Control": "public, max-age=0, s-maxage=300, stale-while-revalidate=3600",
      "Content-Type": "application/xml; charset=utf-8",
    },
    status: HttpStatusCode.OK,
  });
}

async function productBySlug(
  request: Request,
  pathname: string,
  environment: WorkerEnvironment,
): Promise<Response> {
  if (request.method !== "GET") {
    return productJsonResponse({ error: "method_not_allowed" }, HttpStatusCode.METHOD_NOT_ALLOWED);
  }
  let routeSlug: string;
  try {
    routeSlug = decodeURIComponent(pathname.slice(PRODUCTS_API_PATH.length + 1));
  } catch {
    return productJsonResponse({ error: "invalid_product_path" }, HttpStatusCode.BAD_REQUEST);
  }
  if (!environment.PRODUCT_DATABASE) {
    return productJsonResponse(
      { error: "product_database_unavailable" },
      HttpStatusCode.SERVICE_UNAVAILABLE,
    );
  }
  const row = await environment.PRODUCT_DATABASE.prepare(
    "SELECT id, route_slug, category_id, page_path, title, description, includes, finishing, differential, piece_price_in_reais, weight_in_grams_per_piece, dimensions_json, images_json, piece_mix_json, is_featured FROM products WHERE route_slug = ? AND is_active = 1",
  )
    .bind(routeSlug)
    .first<Record<string, unknown>>();
  const product = row ? productDatabaseRecord(row) : null;
  if (!product) {
    return productJsonResponse({ error: "product_not_found" }, HttpStatusCode.NOT_FOUND);
  }
  return productJsonResponse({ product }, HttpStatusCode.OK);
}

async function productPage(
  request: Request,
  pathname: string,
  environment: WorkerEnvironment,
): Promise<Response> {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return environment.ASSETS.fetch(request);
  }
  let routeSlug: string;
  try {
    routeSlug = decodeURIComponent(pathname.slice("/produtos/".length));
  } catch {
    return unmatchedProductPageResponse(request, environment);
  }
  if (!routeSlug || routeSlug === "_modelo") {
    return environment.ASSETS.fetch(request);
  }
  if (!environment.PRODUCT_DATABASE) {
    return jsonResponse(
      { error: "product_database_unavailable" },
      HttpStatusCode.SERVICE_UNAVAILABLE,
    );
  }
  const row = await environment.PRODUCT_DATABASE.prepare(
    "SELECT id, route_slug, category_id, page_path, title, description, includes, finishing, differential, piece_price_in_reais, weight_in_grams_per_piece, dimensions_json, images_json, piece_mix_json, is_featured FROM products WHERE route_slug = ? AND is_active = 1",
  )
    .bind(routeSlug)
    .first<Record<string, unknown>>();
  if (!row) {
    return unmatchedProductPageResponse(request, environment);
  }
  const templateUrl = new URL(PRODUCT_PAGE_TEMPLATE_PATH, request.url);
  const templateResponse = await environment.ASSETS.fetch(new Request(templateUrl, request));
  if (!templateResponse.ok) {
    return templateResponse;
  }
  const product = productDatabaseRecord(row);
  if (!product) {
    return unmatchedProductPageResponse(request, environment);
  }
  const html = await templateResponse.text();
  const safeTitle = escapeHtml(product.title);
  const safeDescription = escapeHtml(product.description);
  const safeCanonical = escapeHtml(new URL(product.pagePath, request.url).href);
  const safeImage = escapeHtml(
    new URL(product.images[0]?.src || "/assets/open-graph.png", request.url).href,
  );
  const renderedHtml = html
    .replace('data-product-route-slug=""', `data-product-route-slug="${escapeHtml(routeSlug)}"`)
    .replace(/<title>[^<]*<\/title>/u, `<title>${safeTitle} | Ateliê Espaço Criativo</title>`)
    .replace(/(<meta content=")[^"]*(" name="description"\s*\/?>)/u, `$1${safeDescription}$2`)
    .replace(/(<link href=")[^"]*(" rel="canonical"\s*\/?>)/u, `$1${safeCanonical}$2`)
    .replace(/(<meta content=")[^"]*(" property="og:title"\s*\/?>)/u, `$1${safeTitle}$2`)
    .replace(
      /(<meta content=")[^"]*(" property="og:description"\s*\/?>)/u,
      `$1${safeDescription}$2`,
    )
    .replace(/(<meta content=")[^"]*(" property="og:url"\s*\/?>)/u, `$1${safeCanonical}$2`)
    .replace(/(<meta content=")[^"]*(" property="og:image"\s*\/?>)/u, `$1${safeImage}$2`)
    .replace(/(<meta content=")[^"]*(" name="twitter:title"\s*\/?>)/u, `$1${safeTitle}$2`)
    .replace(
      /(<meta content=")[^"]*(" name="twitter:description"\s*\/?>)/u,
      `$1${safeDescription}$2`,
    )
    .replace(/(<meta content=")[^"]*(" name="twitter:image"\s*\/?>)/u, `$1${safeImage}$2`);
  const indexedHtml = renderedHtml.replace(/<meta content="noindex" name="robots"\s*\/?>/u, "");
  const responseHeaders = new Headers(templateResponse.headers);
  responseHeaders.delete("Content-Encoding");
  responseHeaders.delete("Content-Length");
  responseHeaders.delete("ETag");
  responseHeaders.set(
    "Cache-Control",
    "public, max-age=0, s-maxage=300, stale-while-revalidate=3600",
  );
  return new Response(indexedHtml, { headers: responseHeaders, status: templateResponse.status });
}

async function unmatchedProductPageResponse(
  request: Request,
  environment: WorkerEnvironment,
): Promise<Response> {
  const assetResponse = await environment.ASSETS.fetch(
    new Request(new URL("/404.html", request.url)),
  );
  return new Response(assetResponse.body, {
    headers: assetResponse.headers,
    status: HttpStatusCode.NOT_FOUND,
  });
}

function isCouponLookupRequest(value: unknown): value is CouponLookupRequest {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const request = value as Partial<CouponLookupRequest>;
  return (
    typeof request.code === "string" &&
    request.code.length > MINIMUM_POSITIVE_NUMBER &&
    request.code.length <= MAXIMUM_COUPON_CODE_LENGTH
  );
}

async function couponByCode(
  code: string,
  environment: WorkerEnvironment,
): Promise<CouponRecord | null> {
  if (environment.COUPON_DATABASE) {
    const databaseCoupon = await environment.COUPON_DATABASE.prepare(
      "SELECT code, discount_percentage AS discountPercentage FROM coupons WHERE code = ? AND is_active = 1",
    )
      .bind(code)
      .first<CouponRecord>();
    return databaseCoupon;
  }
  return null;
}

async function lookupCoupon(request: Request, environment: WorkerEnvironment): Promise<Response> {
  if (request.method !== "POST") {
    return jsonResponse({ error: "method_not_allowed" }, HttpStatusCode.METHOD_NOT_ALLOWED);
  }
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return jsonResponse({ error: "invalid_json" }, HttpStatusCode.BAD_REQUEST);
  }
  if (!isCouponLookupRequest(payload)) {
    return jsonResponse({ error: "invalid_coupon_request" }, HttpStatusCode.BAD_REQUEST);
  }
  const normalizedCode = payload.code.toUpperCase().replace(/[^A-Z0-9]/g, "");
  const coupon = await couponByCode(normalizedCode, environment);
  return jsonResponse({ coupon }, HttpStatusCode.OK);
}

function isPostalCode(value: unknown): value is string {
  return typeof value === "string" && /^\d{8}$/u.test(value);
}

function isShippingProduct(value: unknown): value is ShippingQuoteProduct {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const product = value as Partial<ShippingQuoteProduct>;
  return (
    typeof product.productId === "string" &&
    product.productId.length > MINIMUM_POSITIVE_NUMBER &&
    typeof product.quantity === "number" &&
    Number.isInteger(product.quantity) &&
    product.quantity > MINIMUM_POSITIVE_NUMBER &&
    product.quantity <= MAXIMUM_PRODUCT_QUANTITY
  );
}

function isShippingQuoteRequest(value: unknown): value is ShippingQuoteRequest {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const request = value as Partial<ShippingQuoteRequest>;
  return (
    isPostalCode(request.destinationPostalCode) &&
    Array.isArray(request.products) &&
    request.products.length > MINIMUM_POSITIVE_NUMBER &&
    request.products.length <= MAXIMUM_PRODUCTS_PER_QUOTE &&
    request.products.every(isShippingProduct)
  );
}

function melhorEnvioUrl(path: string, environment: WorkerEnvironment): URL {
  return new URL(path, environment.MELHOR_ENVIO_BASE_URL || PRODUCTION_BASE_URL);
}

function tokenStore(environment: WorkerEnvironment) {
  return environment.SHIPPING_TOKEN_STORE.get(
    environment.SHIPPING_TOKEN_STORE.idFromName(TOKEN_STORE_NAME),
  );
}

async function refreshToken(environment: WorkerEnvironment): Promise<MelhorEnvioToken | null> {
  const response = await tokenStore(environment).fetch(
    new Request("https://token-store/token/valid", { method: "POST" }),
  );
  if (!response.ok) {
    return null;
  }
  return (await response.json()) as MelhorEnvioToken;
}

async function exchangeAuthorizationCode(
  code: string,
  environment: WorkerEnvironment,
): Promise<MelhorEnvioToken | null> {
  if (
    !environment.MELHOR_ENVIO_CLIENT_ID ||
    !environment.MELHOR_ENVIO_CLIENT_SECRET ||
    !environment.MELHOR_ENVIO_REDIRECT_URI
  ) {
    return null;
  }
  const response = await fetch(melhorEnvioUrl(OAUTH_TOKEN_ENDPOINT, environment), {
    body: new URLSearchParams({
      client_id: environment.MELHOR_ENVIO_CLIENT_ID,
      client_secret: environment.MELHOR_ENVIO_CLIENT_SECRET,
      code,
      grant_type: "authorization_code",
      redirect_uri: environment.MELHOR_ENVIO_REDIRECT_URI,
    }),
    headers: {
      Accept: "application/json",
      "Content-Type": "application/x-www-form-urlencoded",
      "User-Agent": `${APPLICATION_NAME} (${SUPPORT_EMAIL})`,
    },
    method: "POST",
  });
  if (!response.ok) {
    return null;
  }
  const payload = (await response.json()) as MelhorEnvioTokenPayload;
  if (!payload.access_token || !payload.refresh_token || !payload.expires_in) {
    return null;
  }
  return {
    accessToken: payload.access_token,
    expiresAt: Date.now() + payload.expires_in * MILLISECONDS_PER_SECOND,
    refreshToken: payload.refresh_token,
  };
}

async function writeToken(token: MelhorEnvioToken, environment: WorkerEnvironment): Promise<void> {
  await tokenStore(environment).fetch(
    new Request("https://token-store/token", {
      body: JSON.stringify(token),
      headers: { "Content-Type": "application/json" },
      method: "PUT",
    }),
  );
}

function melhorEnvioPayload(
  request: ShippingQuoteRequest,
  productDataById: Record<string, ProductShippingData>,
  originPostalCode: string,
) {
  return {
    from: { postal_code: originPostalCode } satisfies MelhorEnvioAddress,
    options: { own_hand: false, receipt: false } satisfies MelhorEnvioOptions,
    products: request.products.map((product) => {
      const productData = productDataById[product.productId];
      if (!productData) {
        throw new Error("Shipping product data was not loaded");
      }
      return {
        height: productData.dimensionsInCentimeters.height,
        id: product.productId,
        insurance_value: productData.insuranceValueInReais,
        length: productData.dimensionsInCentimeters.length,
        quantity: product.quantity,
        weight: productData.weightInGrams / GRAMS_PER_KILOGRAM,
        width: productData.dimensionsInCentimeters.width,
      };
    }),
    to: { postal_code: request.destinationPostalCode } satisfies MelhorEnvioAddress,
  };
}

async function beginAuthorization(
  request: Request,
  environment: WorkerEnvironment,
): Promise<Response> {
  if (request.method !== "GET") {
    return jsonResponse({ error: "method_not_allowed" }, HttpStatusCode.METHOD_NOT_ALLOWED);
  }
  const ownerEmail = request.headers.get("cf-access-authenticated-user-email");
  if (!environment.OWNER_EMAIL || ownerEmail !== environment.OWNER_EMAIL) {
    return jsonResponse({ error: "forbidden" }, HttpStatusCode.FORBIDDEN);
  }
  if (!environment.MELHOR_ENVIO_CLIENT_ID || !environment.MELHOR_ENVIO_REDIRECT_URI) {
    return jsonResponse({ error: "oauth_not_configured" }, HttpStatusCode.SERVICE_UNAVAILABLE);
  }
  const state = crypto.randomUUID();
  await tokenStore(environment).fetch(
    new Request("https://token-store/oauth-state", {
      body: JSON.stringify({
        expiresAt: Date.now() + OAUTH_STATE_TTL_IN_MILLISECONDS,
        state,
      }),
      headers: { "Content-Type": "application/json" },
      method: "PUT",
    }),
  );
  const authorizationUrl = melhorEnvioUrl(OAUTH_AUTHORIZE_ENDPOINT, environment);
  authorizationUrl.searchParams.set("client_id", environment.MELHOR_ENVIO_CLIENT_ID);
  authorizationUrl.searchParams.set("redirect_uri", environment.MELHOR_ENVIO_REDIRECT_URI);
  authorizationUrl.searchParams.set("response_type", "code");
  authorizationUrl.searchParams.set("scope", SHIPPING_SCOPE);
  authorizationUrl.searchParams.set("state", state);
  return Response.redirect(authorizationUrl, HttpStatusCode.TEMPORARY_REDIRECT);
}

async function completeAuthorization(
  request: Request,
  environment: WorkerEnvironment,
): Promise<Response> {
  if (request.method !== "GET") {
    return jsonResponse({ error: "method_not_allowed" }, HttpStatusCode.METHOD_NOT_ALLOWED);
  }
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  if (!code || !state) {
    return jsonResponse({ error: "authorization_code_missing" }, HttpStatusCode.BAD_REQUEST);
  }
  const stateResponse = await tokenStore(environment).fetch(
    new Request(`https://token-store/oauth-state?state=${encodeURIComponent(state)}`, {
      method: "DELETE",
    }),
  );
  if (!stateResponse.ok) {
    return jsonResponse({ error: "invalid_oauth_state" }, HttpStatusCode.BAD_REQUEST);
  }
  const token = await exchangeAuthorizationCode(code, environment);
  if (!token) {
    return jsonResponse({ error: "oauth_token_exchange_failed" }, HttpStatusCode.BAD_GATEWAY);
  }
  await writeToken(token, environment);
  return Response.redirect(new URL("/", request.url), HttpStatusCode.TEMPORARY_REDIRECT);
}

async function calculateShipping(
  request: Request,
  environment: WorkerEnvironment,
): Promise<Response> {
  if (request.method !== "POST") {
    return jsonResponse({ error: "method_not_allowed" }, HttpStatusCode.METHOD_NOT_ALLOWED);
  }
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return jsonResponse({ error: "invalid_json" }, HttpStatusCode.BAD_REQUEST);
  }
  if (!isShippingQuoteRequest(payload)) {
    return jsonResponse({ error: "invalid_shipping_request" }, HttpStatusCode.BAD_REQUEST);
  }
  if (
    environment.SHIPPING_MEASURES_CONFIRMED !== "true" ||
    !isPostalCode(environment.STORE_ORIGIN_POSTAL_CODE)
  ) {
    return jsonResponse({ error: "shipping_not_configured" }, HttpStatusCode.SERVICE_UNAVAILABLE);
  }
  if (!environment.PRODUCT_DATABASE) {
    return jsonResponse(
      { error: "product_database_unavailable" },
      HttpStatusCode.SERVICE_UNAVAILABLE,
    );
  }
  const productDataById: Record<string, ProductShippingData> = {};
  for (const product of payload.products) {
    const row = await environment.PRODUCT_DATABASE.prepare(
      "SELECT dimensions_json, piece_price_in_reais, weight_in_grams_per_piece FROM products WHERE id = ? AND is_active = 1",
    )
      .bind(product.productId)
      .first<Record<string, unknown>>();
    if (!row) {
      return jsonResponse({ error: "product_not_found" }, HttpStatusCode.BAD_REQUEST);
    }
    productDataById[product.productId] = {
      dimensionsInCentimeters: JSON.parse(
        String(row.dimensions_json),
      ) as ProductShippingData["dimensionsInCentimeters"],
      insuranceValueInReais: Number(row.piece_price_in_reais),
      weightInGrams: Number(row.weight_in_grams_per_piece),
    };
  }
  const originPostalCode = environment.STORE_ORIGIN_POSTAL_CODE;
  let token = await refreshToken(environment);
  if (!token) {
    return jsonResponse({ error: "shipping_not_configured" }, HttpStatusCode.SERVICE_UNAVAILABLE);
  }
  let response = await fetch(melhorEnvioUrl(SHIPPING_QUOTE_ENDPOINT, environment), {
    body: JSON.stringify(melhorEnvioPayload(payload, productDataById, originPostalCode)),
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token.accessToken}`,
      "Content-Type": "application/json",
      "User-Agent": `${APPLICATION_NAME} (${SUPPORT_EMAIL})`,
    },
    method: "POST",
  });
  if (response.status === HttpStatusCode.UNAUTHORIZED) {
    token = await refreshToken(environment);
    if (token) {
      response = await fetch(melhorEnvioUrl(SHIPPING_QUOTE_ENDPOINT, environment), {
        body: JSON.stringify(melhorEnvioPayload(payload, productDataById, originPostalCode)),
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token.accessToken}`,
          "Content-Type": "application/json",
          "User-Agent": `${APPLICATION_NAME} (${SUPPORT_EMAIL})`,
        },
        method: "POST",
      });
    }
  }
  return new Response(response.body, {
    headers: {
      "Cache-Control": "no-store",
      "Content-Type": response.headers.get("Content-Type") || "application/json",
    },
    status: response.status,
  });
}

export class ShippingTokenStore {
  private refreshPromise: Promise<MelhorEnvioToken | null> | null = null;
  private readonly state: DurableObjectState;
  private readonly environment: WorkerEnvironment;

  constructor(state: DurableObjectState, environment: WorkerEnvironment) {
    this.state = state;
    this.environment = environment;
  }

  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === "/token" && request.method === "PUT") {
      return this.storeToken(request);
    }
    if (url.pathname === "/token/valid" && request.method === "POST") {
      return this.readValidToken();
    }
    if (url.pathname === "/oauth-state" && request.method === "PUT") {
      return this.storeOAuthState(request);
    }
    if (url.pathname === "/oauth-state" && request.method === "DELETE") {
      return this.consumeOAuthState(url.searchParams.get("state"));
    }
    return jsonResponse({ error: "not_found" }, HttpStatusCode.NOT_FOUND);
  }

  private async storeToken(request: Request): Promise<Response> {
    const token = (await request.json()) as MelhorEnvioToken;
    await this.state.storage.put(TOKEN_STORAGE_KEY, token);
    return jsonResponse({ stored: true }, HttpStatusCode.OK);
  }

  private async readValidToken(): Promise<Response> {
    const token = await this.state.storage.get<MelhorEnvioToken>(TOKEN_STORAGE_KEY);
    if (!token) {
      return jsonResponse({ error: "token_missing" }, HttpStatusCode.NOT_FOUND);
    }
    if (token.expiresAt > Date.now() + TOKEN_REFRESH_EARLY_IN_MILLISECONDS) {
      return jsonResponse(token, HttpStatusCode.OK);
    }
    if (!this.refreshPromise) {
      this.refreshPromise = this.performTokenRefresh();
    }
    const refreshedToken = await this.refreshPromise;
    this.refreshPromise = null;
    return refreshedToken
      ? jsonResponse(refreshedToken, HttpStatusCode.OK)
      : jsonResponse({ error: "token_refresh_failed" }, HttpStatusCode.UNAUTHORIZED);
  }

  private async performTokenRefresh(): Promise<MelhorEnvioToken | null> {
    const token = await this.state.storage.get<MelhorEnvioToken>(TOKEN_STORAGE_KEY);
    if (
      !token ||
      !this.environment.MELHOR_ENVIO_CLIENT_ID ||
      !this.environment.MELHOR_ENVIO_CLIENT_SECRET ||
      !this.environment.MELHOR_ENVIO_REDIRECT_URI
    ) {
      return null;
    }
    const response = await fetch(melhorEnvioUrl(OAUTH_TOKEN_ENDPOINT, this.environment), {
      body: new URLSearchParams({
        client_id: this.environment.MELHOR_ENVIO_CLIENT_ID,
        client_secret: this.environment.MELHOR_ENVIO_CLIENT_SECRET,
        grant_type: "refresh_token",
        redirect_uri: this.environment.MELHOR_ENVIO_REDIRECT_URI,
        refresh_token: token.refreshToken,
      }),
      headers: {
        Accept: "application/json",
        "Content-Type": "application/x-www-form-urlencoded",
        "User-Agent": `${APPLICATION_NAME} (${SUPPORT_EMAIL})`,
      },
      method: "POST",
    });
    if (!response.ok) {
      return null;
    }
    const payload = (await response.json()) as MelhorEnvioTokenPayload;
    if (!payload.access_token || !payload.refresh_token || !payload.expires_in) {
      return null;
    }
    const refreshedToken = {
      accessToken: payload.access_token,
      expiresAt: Date.now() + payload.expires_in * MILLISECONDS_PER_SECOND,
      refreshToken: payload.refresh_token,
    };
    await this.state.storage.put(TOKEN_STORAGE_KEY, refreshedToken);
    return refreshedToken;
  }

  private async storeOAuthState(request: Request): Promise<Response> {
    const state = (await request.json()) as OAuthState;
    await this.state.storage.put(OAUTH_STATE_STORAGE_KEY, state);
    return jsonResponse({ stored: true }, HttpStatusCode.OK);
  }

  private async consumeOAuthState(state: string | null): Promise<Response> {
    const storedState = await this.state.storage.get<OAuthState>(OAUTH_STATE_STORAGE_KEY);
    await this.state.storage.delete(OAUTH_STATE_STORAGE_KEY);
    return storedState && storedState.state === state && storedState.expiresAt > Date.now()
      ? jsonResponse({ valid: true }, HttpStatusCode.OK)
      : jsonResponse({ error: "invalid_oauth_state" }, HttpStatusCode.BAD_REQUEST);
  }
}

const worker = {
  async fetch(request: Request, environment: WorkerEnvironment): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === SHIPPING_CONNECT_PATH) {
      return beginAuthorization(request, environment);
    }
    if (url.pathname === SHIPPING_CALLBACK_PATH) {
      return completeAuthorization(request, environment);
    }
    if (url.pathname === SHIPPING_QUOTE_PATH) {
      return calculateShipping(request, environment);
    }
    if (url.pathname === COUPON_LOOKUP_PATH) {
      return lookupCoupon(request, environment);
    }
    if (url.pathname === PRODUCTS_API_PATH) {
      return listProducts(request, environment);
    }
    if (
      [
        CATEGORIES_API_PATH,
        FEEDBACKS_API_PATH,
        PROMOTIONS_API_PATH,
        SHIPPING_REGIONS_API_PATH,
      ].includes(url.pathname)
    ) {
      return listStoreRecords(request, environment, url.pathname);
    }
    if (url.pathname === SITEMAP_PATH) {
      return productSitemap(request, environment);
    }
    if (url.pathname.startsWith(`${PRODUCTS_API_PATH}/`)) {
      return productBySlug(request, url.pathname, environment);
    }
    if (url.pathname.startsWith("/produtos/")) {
      return productPage(request, url.pathname, environment);
    }
    return environment.ASSETS.fetch(request);
  },
};

export default worker;
