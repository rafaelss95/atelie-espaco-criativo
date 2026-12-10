import { afterEach, expect, test, vi } from "vitest";
import type { ProductApiRecord } from "#source/product-repository.ts";
import { getProductFromApi, getProductsFromApi } from "#source/product-api-client.ts";

const PRODUCT: ProductApiRecord = {
  categoryId: "aniversario",
  description: "Product description",
  differential: "Product differential",
  dimensionsInCentimeters: { height: 15, length: 10, width: 2 },
  finishing: "Product finish",
  id: "girlsLuxuryKit",
  images: [{ alt: "Product image", src: "/assets/products/example.svg" }],
  includes: "Product contents",
  isFeatured: true,
  pagePath: "/produtos/kit-festa-luxo-meninas",
  pieceMix: null,
  piecePriceInReais: 5.5,
  routeSlug: "kit-festa-luxo-meninas",
  title: "Product title",
  weightInGramsPerPiece: 55,
};

afterEach(() => {
  vi.unstubAllGlobals();
});

test("loads one product from the Worker API by its route slug", async () => {
  const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(Response.json({ product: PRODUCT }));
  vi.stubGlobal("fetch", fetchMock);
  await expect(getProductFromApi("kit-festa-luxo-meninas")).resolves.toEqual(PRODUCT);
  expect(fetchMock.mock.calls[0]?.[0]).toBe("/api/products/kit-festa-luxo-meninas");
});

test("loads the catalog and rejects malformed product API data", async () => {
  const products = [PRODUCT];
  vi.stubGlobal("fetch", vi.fn<typeof fetch>().mockResolvedValue(Response.json({ products })));
  await expect(getProductsFromApi()).resolves.toEqual(products);
  vi.stubGlobal(
    "fetch",
    vi.fn<typeof fetch>().mockResolvedValue(Response.json({ products: [{ id: "invalid" }] })),
  );
  await expect(getProductsFromApi()).resolves.toBeNull();
});

test("returns null when a product endpoint fails or returns an invalid record", async () => {
  const fetchMock = vi
    .fn<typeof fetch>()
    .mockResolvedValueOnce(new Response("{}", { status: 503 }))
    .mockResolvedValueOnce(Response.json({ product: null }))
    .mockRejectedValueOnce(new Error("offline"));
  vi.stubGlobal("fetch", fetchMock);
  await expect(getProductFromApi("unavailable")).resolves.toBeNull();
  await expect(getProductFromApi("invalid")).resolves.toBeNull();
  await expect(getProductsFromApi()).resolves.toBeNull();
});
