import type { ProductShippingData } from "#source/product-repository.ts";
import type { DurableObjectState, WorkerEnvironment } from "#worker/shared.ts";
import { HttpStatusCode } from "#source/http-status-code.ts";
import { jsonResponse } from "#worker/shared.ts";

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

export const MAXIMUM_PRODUCTS_PER_QUOTE = 100;
export const MAXIMUM_PRODUCT_QUANTITY = 10_000;
export const MINIMUM_POSITIVE_NUMBER = 0;
export const GRAMS_PER_KILOGRAM = 1000;
export const MILLISECONDS_PER_SECOND = 1000;
export const TOKEN_REFRESH_EARLY_IN_MILLISECONDS = 300_000;
export const OAUTH_STATE_TTL_IN_MILLISECONDS = 600_000;
export const SHIPPING_QUOTE_PATH = "/api/shipping-quotes";
export const SHIPPING_CONNECT_PATH = "/api/shipping/connect";
export const SHIPPING_CALLBACK_PATH = "/api/shipping/callback";
export const TOKEN_STORE_NAME = "melhor-envio";
export const SHIPPING_QUOTE_ENDPOINT = "/api/v2/me/shipment/calculate";
export const OAUTH_AUTHORIZE_ENDPOINT = "/oauth/authorize";
export const OAUTH_TOKEN_ENDPOINT = "/oauth/token";
export const SHIPPING_SCOPE = "shipping-calculate";
export const SUPPORT_EMAIL = "milenefontes2001@icloud.com";
export const APPLICATION_NAME = "Atelie Espaco Criativo";
export const PRODUCTION_BASE_URL = "https://melhorenvio.com.br";
export const TOKEN_STORAGE_KEY = "oauth-token";
export const OAUTH_STATE_STORAGE_KEY = "oauth-state";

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

export async function beginAuthorization(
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

export async function completeAuthorization(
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

export async function calculateShipping(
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
