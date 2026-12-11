import { afterEach, expect, test, vi } from "vitest";
import { getCoupon } from "#source/coupon-repository.ts";
import { getFeedbacks } from "#source/feedback-repository.ts";
import { getShippingEstimate } from "#source/shipping-repository.ts";

const FIRST_SERGIPE_POSTAL_CODE = "49025620";
const FIRST_SAO_PAULO_POSTAL_CODE = "01000000";
const VALID_SHIPPING_PRODUCT = { productId: "product-from-d1", quantity: 2 };
const SAO_PAULO_REGION = {
  id: "SAO_PAULO",
  label: "São Paulo",
  maximumPostalCode: 19_999_999,
  minimumPostalCode: 1_000_000,
};

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

test("returns normalized coupon data and null for an unknown coupon", async () => {
  const fetchMock = vi
    .fn<typeof fetch>()
    .mockResolvedValueOnce(Response.json({ coupon: { code: "BEMVINDO", discountPercentage: 5 } }))
    .mockResolvedValueOnce(Response.json({ coupon: null }));
  vi.stubGlobal("fetch", fetchMock);
  await expect(getCoupon(" bem-vindo ")).resolves.toEqual({
    code: "BEMVINDO",
    discountPercentage: 5,
  });
  expect(fetchMock.mock.calls[0]?.[0]).toBe("/api/coupons");
  expect(fetchMock.mock.calls[0]?.[1]?.body).toBe(JSON.stringify({ code: "BEMVINDO" }));
  await expect(getCoupon("DESCONHECIDO")).resolves.toBeNull();
});

test("handles blank coupon codes, invalid API responses, and request failures", async () => {
  const fetchMock = vi
    .fn<typeof fetch>()
    .mockResolvedValueOnce(Response.json({ coupon: { code: "BAD", discountPercentage: 101 } }))
    .mockResolvedValueOnce(new Response("{}", { status: 503 }))
    .mockRejectedValueOnce(new Error("offline"));
  vi.stubGlobal("fetch", fetchMock);
  await expect(getCoupon("---")).resolves.toBeNull();
  expect(fetchMock).not.toHaveBeenCalled();
  await expect(getCoupon("BAD")).resolves.toBeNull();
  await expect(getCoupon("OFFLINE")).resolves.toBeNull();
  await expect(getCoupon("FAILED")).resolves.toBeNull();
});

test("loads feedback records from the API", async () => {
  const feedbacks = [
    {
      city: "Aracaju",
      countryDivision: "SE",
      name: "Customer",
      productName: "Box",
      quantity: 12,
      rating: 5,
      text: "Excellent experience.",
    },
  ];
  const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(Response.json({ feedbacks }));
  vi.stubGlobal("fetch", fetchMock);
  await expect(getFeedbacks()).resolves.toEqual(feedbacks);
  expect(fetchMock.mock.calls[0]?.[0]).toBe("/api/feedbacks");
});

test("returns no shipping estimate when the API route is unavailable", async () => {
  vi.useFakeTimers();
  vi.stubGlobal(
    "fetch",
    vi.fn<typeof fetch>().mockResolvedValue(new Response("{}", { status: 404 })),
  );
  const estimateRequest = getShippingEstimate({
    destinationPostalCode: FIRST_SERGIPE_POSTAL_CODE,
    products: [VALID_SHIPPING_PRODUCT],
  });
  await expect(estimateRequest).resolves.toBeNull();
});

test("rejects invalid product, quantity, postal code, and empty shipping requests", async () => {
  vi.useFakeTimers();
  vi.stubGlobal(
    "fetch",
    vi.fn<typeof fetch>().mockResolvedValue(new Response("{}", { status: 404 })),
  );
  const invalidRequests = [
    { destinationPostalCode: FIRST_SERGIPE_POSTAL_CODE, products: [] },
    {
      destinationPostalCode: FIRST_SERGIPE_POSTAL_CODE,
      products: [{ productId: "unknown", quantity: 1 }],
    },
    {
      destinationPostalCode: FIRST_SERGIPE_POSTAL_CODE,
      products: [{ ...VALID_SHIPPING_PRODUCT, quantity: 0 }],
    },
    { destinationPostalCode: "00000000", products: [VALID_SHIPPING_PRODUCT] },
  ] as const;
  for (const request of invalidRequests) {
    const estimateRequest = getShippingEstimate(request);
    await expect(estimateRequest).resolves.toBeNull();
  }
});

test("uses valid provider quotes and ignores malformed or zero prices", async () => {
  vi.stubGlobal(
    "fetch",
    vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        Response.json([
          null,
          { custom_price: "18.5", price: "90" },
          { price: 26 },
          { price: 0 },
          { price: "invalid" },
        ]),
      )
      .mockResolvedValueOnce(Response.json({ regions: [SAO_PAULO_REGION] })),
  );
  await expect(
    getShippingEstimate({
      destinationPostalCode: FIRST_SAO_PAULO_POSTAL_CODE,
      products: [VALID_SHIPPING_PRODUCT],
    }),
  ).resolves.toEqual({
    highInReais: 26,
    lowInReais: 18.5,
    region: "São Paulo",
  });
});

test("rejects provider quotes when the destination has no supported region", async () => {
  vi.stubGlobal(
    "fetch",
    vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(Response.json([{ price: 26 }]))
      .mockResolvedValueOnce(Response.json({ regions: [SAO_PAULO_REGION] })),
  );
  await expect(
    getShippingEstimate({
      destinationPostalCode: "00000000",
      products: [VALID_SHIPPING_PRODUCT],
    }),
  ).resolves.toBeNull();
});

test("keeps a provider estimate for a valid region with nonnumeric quotes filtered out", async () => {
  vi.stubGlobal(
    "fetch",
    vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(Response.json([{ custom_price: "invalid", price: 0 }]))
      .mockResolvedValueOnce(Response.json({ regions: [SAO_PAULO_REGION] })),
  );
  await expect(
    getShippingEstimate({
      destinationPostalCode: FIRST_SAO_PAULO_POSTAL_CODE,
      products: [VALID_SHIPPING_PRODUCT],
    }),
  ).resolves.toBeNull();
});

test("returns null for unusable provider results and an unconfigured provider", async () => {
  const fetchMock = vi
    .fn<typeof fetch>()
    .mockResolvedValueOnce(Response.json([]))
    .mockResolvedValueOnce(Response.json({ regions: [SAO_PAULO_REGION] }))
    .mockResolvedValueOnce(Response.json([{ price: 10 }], { status: 502 }))
    .mockResolvedValueOnce(Response.json({ error: "shipping_not_configured" }, { status: 503 }));
  vi.stubGlobal("fetch", fetchMock);
  await expect(
    getShippingEstimate({
      destinationPostalCode: FIRST_SERGIPE_POSTAL_CODE,
      products: [VALID_SHIPPING_PRODUCT],
    }),
  ).resolves.toBeNull();
  await expect(
    getShippingEstimate({
      destinationPostalCode: FIRST_SERGIPE_POSTAL_CODE,
      products: [VALID_SHIPPING_PRODUCT],
    }),
  ).resolves.toBeNull();
  const unconfiguredRequest = getShippingEstimate({
    destinationPostalCode: FIRST_SERGIPE_POSTAL_CODE,
    products: [VALID_SHIPPING_PRODUCT],
  });
  await expect(unconfiguredRequest).resolves.toBeNull();
});

test("rejects a non-array quote payload and network failures", async () => {
  vi.useFakeTimers();
  const fetchMock = vi
    .fn<typeof fetch>()
    .mockResolvedValueOnce(Response.json({ price: 12 }))
    .mockRejectedValueOnce(new Error("offline"));
  vi.stubGlobal("fetch", fetchMock);
  await expect(
    getShippingEstimate({
      destinationPostalCode: FIRST_SERGIPE_POSTAL_CODE,
      products: [VALID_SHIPPING_PRODUCT],
    }),
  ).resolves.toBeNull();
  const failedRequest = getShippingEstimate({
    destinationPostalCode: FIRST_SERGIPE_POSTAL_CODE,
    products: [VALID_SHIPPING_PRODUCT],
  });
  await expect(failedRequest).resolves.toBeNull();
});
