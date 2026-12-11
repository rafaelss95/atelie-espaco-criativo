import { expect, test } from "vitest";
import { resolvedOfferForProductId } from "#source/product-offer-price.ts";

const SAMPLE_PRODUCT_PRICE_IN_REAIS = 7.5;

test("resolves a product price at a supplied date", () => {
  expect(
    resolvedOfferForProductId(
      "product-created-in-d1",
      SAMPLE_PRODUCT_PRICE_IN_REAIS,
      "aniversario",
      new Date("2026-12-07"),
    ),
  ).toMatchObject({
    finalPriceInReais: expect.any(Number),
  });
});

test("resolves product pricing using the current date by default", () => {
  expect(
    resolvedOfferForProductId(
      "product-created-in-d1",
      SAMPLE_PRODUCT_PRICE_IN_REAIS,
      "aniversario",
    ),
  ).toMatchObject({
    finalPriceInReais: expect.any(Number),
  });
});
