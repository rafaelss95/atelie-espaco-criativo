import { expect, test } from "vitest";
import {
  PromotionRuleType,
  PromotionScopeKind,
  cartTotalInReais,
  promotionRules,
  resolveProductPrice,
} from "#source/promotions.ts";
import type { PromotionProduct, PromotionRule } from "#source/promotions.ts";

const SAMPLE_DATE = new Date("2026-06-15T12:00:00.000Z");
const BEFORE_WINDOW = new Date("2026-05-01T12:00:00.000Z");
const AFTER_WINDOW = new Date("2026-07-01T12:00:00.000Z");
const TEN_PERCENT = 10;
const TWENTY_REAIS = 20;
const FIVE_AND_HALF_IN_REAIS = 5.5;
const FIVE_IN_REAIS = 5;
const NINE_AND_HALF_IN_REAIS = 9.5;
const ONE_LINE_QUANTITY = 1;
const TWO_LINES = 2;
const TEN_PIECES = 10;
const piggy: PromotionProduct = {
  basePriceInReais: FIVE_AND_HALF_IN_REAIS,
  categoryId: "mais",
  productId: "piggyBank",
};
const cinema: PromotionProduct = {
  basePriceInReais: 19.9,
  categoryId: "mais",
  productId: "miniCinemaKit",
};

const SITE_WIDE_DISCOUNT_PERCENT = 5;
const PIGGY_DISCOUNTED_PRICE_IN_REAIS = 5.23;

test("applies the site-wide five percent promotion", () => {
  expect(promotionRules).toHaveLength(1);
  const resolved = resolveProductPrice(piggy, promotionRules, SAMPLE_DATE);
  expect(resolved.appliedRule?.id).toBe("site-wide-5");
  expect(resolved.appliedRule?.value).toBe(SITE_WIDE_DISCOUNT_PERCENT);
  expect(resolved.finalPriceInReais).toBe(PIGGY_DISCOUNTED_PRICE_IN_REAIS);
});

test("applies an all-scope percentage rule", () => {
  const rules: PromotionRule[] = [
    {
      id: "ten-all",
      scope: { kind: PromotionScopeKind.All },
      type: PromotionRuleType.Percentage,
      value: TEN_PERCENT,
    },
  ];
  const resolved = resolveProductPrice(piggy, rules, SAMPLE_DATE);
  expect(resolved.finalPriceInReais).toBe(4.95);
  expect(resolved.appliedRule?.id).toBe("ten-all");
});

test("applies an only-scope rule", () => {
  const rules: PromotionRule[] = [
    {
      id: "only-piggy",
      scope: { kind: PromotionScopeKind.Only, productIds: ["piggyBank"] },
      type: PromotionRuleType.FixedAmount,
      value: 1,
    },
  ];
  expect(resolveProductPrice(piggy, rules, SAMPLE_DATE).finalPriceInReais).toBe(4.5);
  expect(resolveProductPrice(cinema, rules, SAMPLE_DATE).finalPriceInReais).toBe(19.9);
});

test("applies an allExcept-scope rule", () => {
  const rules: PromotionRule[] = [
    {
      id: "except-cinema",
      scope: { kind: PromotionScopeKind.AllExcept, productIds: ["miniCinemaKit"] },
      type: PromotionRuleType.FixedAmount,
      value: 0.5,
    },
  ];
  expect(resolveProductPrice(piggy, rules, SAMPLE_DATE).finalPriceInReais).toBe(5);
  expect(resolveProductPrice(cinema, rules, SAMPLE_DATE).finalPriceInReais).toBe(19.9);
});

test("applies a categories scope rule", () => {
  const rules: PromotionRule[] = [
    {
      id: "mais-percent",
      scope: { kind: PromotionScopeKind.Categories, categoryIds: ["mais"] },
      type: PromotionRuleType.Percentage,
      value: TEN_PERCENT,
    },
  ];
  expect(resolveProductPrice(piggy, rules, SAMPLE_DATE).finalPriceInReais).toBe(4.95);
  expect(
    resolveProductPrice(
      {
        basePriceInReais: FIVE_AND_HALF_IN_REAIS,
        categoryId: "aniversario",
        productId: "boysAdventureKit",
      },
      rules,
      SAMPLE_DATE,
    ).finalPriceInReais,
  ).toBe(FIVE_AND_HALF_IN_REAIS);
});

test("respects startsAt and endsAt windows", () => {
  const rules: PromotionRule[] = [
    {
      endsAt: "2026-06-30T23:59:59.000Z",
      id: "window",
      scope: { kind: PromotionScopeKind.All },
      startsAt: "2026-06-01T00:00:00.000Z",
      type: PromotionRuleType.Percentage,
      value: TEN_PERCENT,
    },
  ];
  expect(resolveProductPrice(piggy, rules, BEFORE_WINDOW).appliedRule).toBeNull();
  expect(resolveProductPrice(piggy, rules, SAMPLE_DATE).appliedRule?.id).toBe("window");
  expect(resolveProductPrice(piggy, rules, AFTER_WINDOW).appliedRule).toBeNull();
});

test("picks the best rule without stacking", () => {
  const rules: PromotionRule[] = [
    {
      id: "small-percent",
      scope: { kind: PromotionScopeKind.All },
      type: PromotionRuleType.Percentage,
      value: 5,
    },
    {
      id: "better-fixed",
      scope: { kind: PromotionScopeKind.All },
      type: PromotionRuleType.FixedAmount,
      value: 1,
    },
  ];
  expect(resolveProductPrice(piggy, rules, SAMPLE_DATE).appliedRule?.id).toBe("better-fixed");
  expect(resolveProductPrice(piggy, rules, SAMPLE_DATE).finalPriceInReais).toBe(4.5);
});

test("never prices below zero and rounds to cents", () => {
  const rules: PromotionRule[] = [
    {
      id: "huge-fixed",
      scope: { kind: PromotionScopeKind.All },
      type: PromotionRuleType.FixedAmount,
      value: TWENTY_REAIS,
    },
  ];
  expect(resolveProductPrice(piggy, rules, SAMPLE_DATE).finalPriceInReais).toBe(0);
  const fractional: PromotionProduct = {
    basePriceInReais: NINE_AND_HALF_IN_REAIS,
    categoryId: "mais",
    productId: "coloringKit",
  };
  const percentRules: PromotionRule[] = [
    {
      id: "third-off",
      scope: { kind: PromotionScopeKind.All },
      type: PromotionRuleType.Percentage,
      value: 33.33,
    },
  ];
  expect(resolveProductPrice(fractional, percentRules, SAMPLE_DATE).finalPriceInReais).toBe(6.33);
});

test("sums cart totals with promotion per line", () => {
  const rules: PromotionRule[] = [
    {
      id: "ten-all",
      scope: { kind: PromotionScopeKind.All },
      type: PromotionRuleType.Percentage,
      value: TEN_PERCENT,
    },
  ];
  const total = cartTotalInReais(
    [
      { baseUnitPriceInReais: FIVE_IN_REAIS, lineQuantity: ONE_LINE_QUANTITY, pieces: TEN_PIECES },
      { baseUnitPriceInReais: FIVE_AND_HALF_IN_REAIS, lineQuantity: TWO_LINES, pieces: TEN_PIECES },
    ],
    rules,
    [
      {
        basePriceInReais: FIVE_IN_REAIS,
        categoryId: "mais",
        productId: "partyTube",
      },
      piggy,
    ],
    SAMPLE_DATE,
  );
  expect(total).toBe(144);
});