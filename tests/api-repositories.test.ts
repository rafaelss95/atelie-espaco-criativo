import { afterEach, expect, test, vi } from "vitest";
import { API_REQUEST_DELAY_IN_MILLISECONDS } from "#source/api.ts";
import { getCoupon } from "#source/coupon-repository.ts";
import { getFeedbacks } from "#source/feedback-repository.ts";
import { getProducts, ProductIdValue } from "#source/product-repository.ts";
import { getShippingEstimate, ShippingRegion } from "#source/shipping-repository.ts";

const FIRST_SERGIPE_POSTAL_CODE = "49025620";
const FIRST_SAO_PAULO_POSTAL_CODE = "01000000";
const VALID_SHIPPING_PRODUCT = { productId: ProductIdValue.GIRLS_BAGS_KIT, quantity: 2 };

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

test("returns products with image, price, and shipping information", async () => {
  vi.useFakeTimers();
  const productsRequest = getProducts();
  await vi.advanceTimersByTimeAsync(API_REQUEST_DELAY_IN_MILLISECONDS);
  const products = await productsRequest;
  const product = products.find((entry) => entry.id === ProductIdValue.GIRLS_BAGS_KIT);
  expect(product).toMatchObject({
    dimensionsInCentimeters: { height: 18, length: 12, width: 1 },
    images: [{ alt: expect.any(String), src: expect.stringContaining("/assets/products/") }],
    piecePriceInReais: 7.5,
    weightInGramsPerPiece: 30,
  });
});

test("returns feedback records from the feedback repository", async () => {
  vi.useFakeTimers();
  const feedbackRequest = getFeedbacks();
  await vi.advanceTimersByTimeAsync(API_REQUEST_DELAY_IN_MILLISECONDS);
  const feedbacks = await feedbackRequest;
  expect(feedbacks.length).toBeGreaterThan(0);
  expect(feedbacks[0]).toMatchObject({
    city: expect.any(String),
    countryDivision: expect.any(String),
    name: expect.any(String),
    productName: expect.any(String),
    quantity: expect.any(Number),
    rating: expect.any(Number),
    text: expect.any(String),
  });
});

test("uses an inline shipping estimate when the API route is unavailable", async () => {
  vi.useFakeTimers();
  vi.stubGlobal(
    "fetch",
    vi.fn<typeof fetch>().mockResolvedValue(new Response("{}", { status: 404 })),
  );
  const estimateRequest = getShippingEstimate({
    destinationPostalCode: FIRST_SERGIPE_POSTAL_CODE,
    products: [VALID_SHIPPING_PRODUCT],
  });
  await vi.advanceTimersByTimeAsync(API_REQUEST_DELAY_IN_MILLISECONDS);
  await expect(estimateRequest).resolves.toEqual({
    highInReais: 36,
    lowInReais: 20,
    region: ShippingRegion.SERGIPE,
  });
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
    await vi.advanceTimersByTimeAsync(API_REQUEST_DELAY_IN_MILLISECONDS);
    await expect(estimateRequest).resolves.toBeNull();
  }
});

test("uses valid provider quotes and ignores malformed or zero prices", async () => {
  vi.stubGlobal(
    "fetch",
    vi
      .fn<typeof fetch>()
      .mockResolvedValue(
        Response.json([
          null,
          { custom_price: "18.5", price: "90" },
          { price: 26 },
          { price: 0 },
          { price: "invalid" },
        ]),
      ),
  );
  await expect(
    getShippingEstimate({
      destinationPostalCode: FIRST_SAO_PAULO_POSTAL_CODE,
      products: [VALID_SHIPPING_PRODUCT],
    }),
  ).resolves.toEqual({
    highInReais: 26,
    lowInReais: 18.5,
    region: ShippingRegion.SAO_PAULO,
  });
});

test("rejects provider quotes when the destination has no supported region", async () => {
  vi.stubGlobal("fetch", vi.fn<typeof fetch>().mockResolvedValue(Response.json([{ price: 26 }])));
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
    vi.fn<typeof fetch>().mockResolvedValue(Response.json([{ custom_price: "invalid", price: 0 }])),
  );
  await expect(
    getShippingEstimate({
      destinationPostalCode: FIRST_SAO_PAULO_POSTAL_CODE,
      products: [VALID_SHIPPING_PRODUCT],
    }),
  ).resolves.toBeNull();
});

test("returns null for unusable provider results and falls back when provider is unconfigured", async () => {
  vi.useFakeTimers();
  const fetchMock = vi
    .fn<typeof fetch>()
    .mockResolvedValueOnce(Response.json([]))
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
  const fallbackRequest = getShippingEstimate({
    destinationPostalCode: FIRST_SERGIPE_POSTAL_CODE,
    products: [VALID_SHIPPING_PRODUCT],
  });
  await vi.advanceTimersByTimeAsync(API_REQUEST_DELAY_IN_MILLISECONDS);
  await expect(fallbackRequest).resolves.toMatchObject({ region: ShippingRegion.SERGIPE });
});

test("rejects a non-array quote payload and falls back when the request throws", async () => {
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
  const fallbackRequest = getShippingEstimate({
    destinationPostalCode: FIRST_SERGIPE_POSTAL_CODE,
    products: [VALID_SHIPPING_PRODUCT],
  });
  await vi.advanceTimersByTimeAsync(API_REQUEST_DELAY_IN_MILLISECONDS);
  await expect(fallbackRequest).resolves.toMatchObject({ region: ShippingRegion.SERGIPE });
});
