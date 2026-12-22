import { afterEach, expect, test, vi } from 'vitest';
import type { WorkerEnvironment } from '#worker';
import { HttpStatusCode } from '#source/http-status-code.ts';
import {
  API_ORIGIN,
  fakeDatabase,
  fakeEnvironment,
  getRequest,
  postRequest,
} from '#tests/worker-environment.ts';
import worker from '#worker';

const OWNER_EMAIL = 'owner@atelie.test';
const productRow = {
  dimensions_json: '{"height":15,"length":10,"width":2}',
  piece_price_in_reais: 5.5,
  weight_in_grams_per_piece: 55,
};
const quoteRequest = {
  destinationPostalCode: '49010000',
  products: [{ productId: 'kit', quantity: 10 }],
};
const quotes = [{ price: '20.00' }];
const tokenPayload = { access_token: 'access', expires_in: 3600, refresh_token: 'refresh' };

afterEach(() => {
  vi.unstubAllGlobals();
});

test('connects the store account and then quotes the shipping', async () => {
  const environment = shippingEnvironment();
  const provider = stubProvider();
  await connect(environment);
  const response = await worker.fetch(
    postRequest('/api/shipping-quotes', quoteRequest),
    environment,
  );
  expect(response.status).toBe(HttpStatusCode.OK);
  await expect(response.json()).resolves.toStrictEqual(quotes);
  expect(sentQuote(provider)).toStrictEqual({
    from: { postal_code: '49000000' },
    options: { own_hand: false, receipt: false },
    products: [
      {
        height: 15,
        id: 'kit',
        insurance_value: 5.5,
        length: 10,
        quantity: 10,
        weight: 0.055,
        width: 2,
      },
    ],
    to: { postal_code: '49010000' },
  });
});

test('refuses a quote before the database or the origin is ready', async () => {
  const { PRODUCT_DATABASE: database, ...withoutDatabase } = shippingEnvironment();
  const { STORE_ORIGIN_POSTAL_CODE: origin, ...withoutOrigin } = shippingEnvironment();
  expect([database, origin]).not.toContain(undefined);
  for (const [environment, error] of [
    [withoutDatabase, 'product_database_unavailable'],
    [withoutOrigin, 'shipping_not_configured'],
  ] as const) {
    const response = await worker.fetch(
      postRequest('/api/shipping-quotes', quoteRequest),
      environment,
    );
    expect(response.status).toBe(HttpStatusCode.SERVICE_DOWN);
    await expect(response.json()).resolves.toStrictEqual({ error });
  }
});

test('lets only the owner connect the store account', async () => {
  const response = await worker.fetch(getRequest('/api/shipping/connect'), shippingEnvironment());
  expect(response.status).toBe(HttpStatusCode.FORBIDDEN);
});

test('refuses a connection whose state was not created by the store', async () => {
  const response = await worker.fetch(
    getRequest('/api/shipping/callback?code=code&state=unknown'),
    shippingEnvironment(),
  );
  expect(response.status).toBe(HttpStatusCode.BAD_REQUEST);
});

test('says that the shipping is not configured before the account is connected', async () => {
  const response = await worker.fetch(
    postRequest('/api/shipping-quotes', quoteRequest),
    shippingEnvironment(),
  );
  expect(response.status).toBe(HttpStatusCode.SERVICE_DOWN);
});

test('refuses a quote for an unknown product or without a postal code', async () => {
  const environment = shippingEnvironment({ PRODUCT_DATABASE: fakeDatabase(() => []) });
  const unknown = await worker.fetch(
    postRequest('/api/shipping-quotes', quoteRequest),
    environment,
  );
  const invalid = await worker.fetch(postRequest('/api/shipping-quotes', {}), environment);
  expect(unknown.status).toBe(HttpStatusCode.BAD_REQUEST);
  await expect(unknown.json()).resolves.toStrictEqual({ error: 'product_not_found' });
  await expect(invalid.json()).resolves.toStrictEqual({ error: 'invalid_shipping_request' });
});

async function connect(environment: WorkerEnvironment): Promise<void> {
  const begin = await worker.fetch(
    new Request(`${API_ORIGIN}/api/shipping/connect`, {
      headers: { 'cf-access-authenticated-user-email': OWNER_EMAIL },
    }),
    environment,
  );
  const { searchParams } = new URL(begin.headers.get('Location') ?? '');
  const state = searchParams.get('state') ?? '';
  await worker.fetch(getRequest(`/api/shipping/callback?code=code&state=${state}`), environment);
}

function sentQuote(provider: ReturnType<typeof stubProvider>): unknown {
  const [, options] = provider.mock.lastCall ?? [];
  const body = options?.body;
  return typeof body === 'string' ? JSON.parse(body) : null;
}

function shippingEnvironment(bindings: Partial<WorkerEnvironment> = {}): WorkerEnvironment {
  return fakeEnvironment({
    MELHOR_ENVIO_CLIENT_ID: 'client',
    MELHOR_ENVIO_CLIENT_SECRET: 'test-value',
    MELHOR_ENVIO_REDIRECT_URI: `${API_ORIGIN}/api/shipping/callback`,
    OWNER_EMAIL,
    PRODUCT_DATABASE: fakeDatabase(() => [productRow]),
    SHIPPING_MEASURES_CONFIRMED: 'true',
    STORE_ORIGIN_POSTAL_CODE: '49000000',
    ...bindings,
  });
}

function stubProvider(): ReturnType<typeof vi.fn<Provider>> {
  const provider = vi.fn<Provider>((address) => {
    const isToken = address.pathname === '/oauth/token';
    return Promise.resolve(Response.json(isToken ? tokenPayload : quotes));
  });
  vi.stubGlobal('fetch', provider);
  return provider;
}

type Provider = (address: URL, options: RequestInit) => Promise<Response>;
