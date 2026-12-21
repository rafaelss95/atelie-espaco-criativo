import { afterEach, expect, test, vi } from 'vitest';
import { getShippingEstimate } from '#source/shipping-repository.ts';
import { OfflineError } from '#tests/errors/offline-error.ts';

const FIRST_SERGIPE_POSTAL_CODE = '49025620';
const FIRST_SAO_PAULO_POSTAL_CODE = '01000000';
const validShippingProduct = { productId: 'product-from-d1', quantity: 2 };
const saoPauloRegion = {
  id: 'SAO_PAULO',
  label: 'São Paulo',
  maximumPostalCode: 19_999_999,
  minimumPostalCode: 1_000_000,
};

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

test('returns no shipping estimate when the API route is unavailable', async () => {
  vi.useFakeTimers();
  vi.stubGlobal(
    'fetch',
    vi.fn<typeof fetch>().mockResolvedValue(new Response('{}', { status: 404 })),
  );
  const estimateRequest = getShippingEstimate({
    destinationPostalCode: FIRST_SERGIPE_POSTAL_CODE,
    products: [validShippingProduct],
  });
  await expect(estimateRequest).resolves.toBeNull();
});

test('rejects invalid product, quantity, postal code, and empty shipping requests', async () => {
  vi.useFakeTimers();
  vi.stubGlobal(
    'fetch',
    vi.fn<typeof fetch>().mockResolvedValue(new Response('{}', { status: 404 })),
  );
  const invalidRequests = [
    { destinationPostalCode: FIRST_SERGIPE_POSTAL_CODE, products: [] },
    {
      destinationPostalCode: FIRST_SERGIPE_POSTAL_CODE,
      products: [{ productId: 'unknown', quantity: 1 }],
    },
    {
      destinationPostalCode: FIRST_SERGIPE_POSTAL_CODE,
      products: [{ ...validShippingProduct, quantity: 0 }],
    },
    { destinationPostalCode: '00000000', products: [validShippingProduct] },
  ] as const;
  for (const request of invalidRequests) {
    const estimateRequest = getShippingEstimate(request);
    await expect(estimateRequest).resolves.toBeNull();
  }
});

test('uses valid provider quotes and ignores malformed or zero prices', async () => {
  vi.stubGlobal(
    'fetch',
    vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        Response.json([
          null,
          { custom_price: '18.5', price: '90' },
          { price: 26 },
          { price: 0 },
          { price: 'invalid' },
        ]),
      )
      .mockResolvedValueOnce(Response.json({ regions: [saoPauloRegion] })),
  );
  await expect(
    getShippingEstimate({
      destinationPostalCode: FIRST_SAO_PAULO_POSTAL_CODE,
      products: [validShippingProduct],
    }),
  ).resolves.toEqual({ highInReais: 26, lowInReais: 18.5, region: 'São Paulo' });
});

test('rejects provider quotes when the destination has no supported region', async () => {
  vi.stubGlobal(
    'fetch',
    vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(Response.json([{ price: 26 }]))
      .mockResolvedValueOnce(Response.json({ regions: [saoPauloRegion] })),
  );
  await expect(
    getShippingEstimate({ destinationPostalCode: '00000000', products: [validShippingProduct] }),
  ).resolves.toBeNull();
});

test('keeps a provider estimate for a valid region with nonnumeric quotes filtered out', async () => {
  vi.stubGlobal(
    'fetch',
    vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(Response.json([{ custom_price: 'invalid', price: 0 }]))
      .mockResolvedValueOnce(Response.json({ regions: [saoPauloRegion] })),
  );
  await expect(
    getShippingEstimate({
      destinationPostalCode: FIRST_SAO_PAULO_POSTAL_CODE,
      products: [validShippingProduct],
    }),
  ).resolves.toBeNull();
});

test('returns null for unusable provider results and an unconfigured provider', async () => {
  const fetchMock = vi
    .fn<typeof fetch>()
    .mockResolvedValueOnce(Response.json([]))
    .mockResolvedValueOnce(Response.json({ regions: [saoPauloRegion] }))
    .mockResolvedValueOnce(Response.json([{ price: 10 }], { status: 502 }))
    .mockResolvedValueOnce(Response.json({ error: 'shipping_not_configured' }, { status: 503 }));
  vi.stubGlobal('fetch', fetchMock);
  await expect(
    getShippingEstimate({
      destinationPostalCode: FIRST_SERGIPE_POSTAL_CODE,
      products: [validShippingProduct],
    }),
  ).resolves.toBeNull();
  await expect(
    getShippingEstimate({
      destinationPostalCode: FIRST_SERGIPE_POSTAL_CODE,
      products: [validShippingProduct],
    }),
  ).resolves.toBeNull();
  const unconfiguredRequest = getShippingEstimate({
    destinationPostalCode: FIRST_SERGIPE_POSTAL_CODE,
    products: [validShippingProduct],
  });
  await expect(unconfiguredRequest).resolves.toBeNull();
});

test('rejects a non-array quote payload and network failures', async () => {
  vi.useFakeTimers();
  const fetchMock = vi
    .fn<typeof fetch>()
    .mockResolvedValueOnce(Response.json({ price: 12 }))
    .mockRejectedValueOnce(new OfflineError());
  vi.stubGlobal('fetch', fetchMock);
  await expect(
    getShippingEstimate({
      destinationPostalCode: FIRST_SERGIPE_POSTAL_CODE,
      products: [validShippingProduct],
    }),
  ).resolves.toBeNull();
  const failedRequest = getShippingEstimate({
    destinationPostalCode: FIRST_SERGIPE_POSTAL_CODE,
    products: [validShippingProduct],
  });
  await expect(failedRequest).resolves.toBeNull();
});
