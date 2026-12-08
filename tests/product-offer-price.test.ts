import { expect, test } from "vitest";
import { resolvedOfferForProductId } from "#source/product-offer-price.ts";
import { ProductIdValue } from "#source/product-repository.ts";

const SAMPLE_PRODUCT_PRICE_IN_REAIS = 7.5;

test("resolves a product price at a supplied date", () => {
  expect(
    resolvedOfferForProductId(
      ProductIdValue.GIRLS_BAGS_KIT,
      SAMPLE_PRODUCT_PRICE_IN_REAIS,
      new Date("2026-12-07"),
    ),
  ).toMatchObject({
    finalPriceInReais: expect.any(Number),
  });
});

test("resolves product pricing using the current date by default", () => {
  expect(
    resolvedOfferForProductId(ProductIdValue.GIRLS_BAGS_KIT, SAMPLE_PRODUCT_PRICE_IN_REAIS),
  ).toMatchObject({
    finalPriceInReais: expect.any(Number),
  });
});
