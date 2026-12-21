import { afterEach, expect, test, vi } from "vitest";
import type { PromotionProduct, PromotionRule } from "#source/promotions.ts";
import {
  PromotionRuleType,
  PromotionScopeKind,
  cartTotalInReais,
  getPromotionRulesFromApi,
  resolveProductPrice,
} from "#source/promotions.ts";

const SAMPLE_DATE = new Date("2026-06-15T12:00:00.000Z");
const BEFORE_WINDOW = new Date("2026-05-01T12:00:00.000Z");
const AFTER_WINDOW = new Date("2026-07-01T12:00:00.000Z");
const TEN_PERCENT = 10;
const TWENTY_REAIS = 20;
const FIVE_AND_HALF_IN_REAIS = 5.5;
const FIVE_IN_REAIS = 5;
const NINE_AND_HALF_IN_REAIS = 9.5;
const CINEMA_BASE_PRICE_IN_REAIS = 19.9;
const PIGGY_AFTER_TEN_PERCENT_IN_REAIS = 4.95;
const PIGGY_AFTER_ONE_REAL_OFF_IN_REAIS = 4.5;
const HALF_REAL_OFF_IN_REAIS = 0.5;
const SMALL_SITE_PERCENT = 5;
const THIRD_OFF_PERCENT = 33.33;
const COLORING_KIT_DISCOUNTED_IN_REAIS = 6.33;
const CART_PROMO_TOTAL_IN_REAIS = 144;
const ONE_LINE_QUANTITY = 1;
const TWO_LINES = 2;
const TEN_PIECES = 10;
const piggy: PromotionProduct = {
  basePriceInReais: FIVE_AND_HALF_IN_REAIS,
  categoryId: "keepsakes",
  productId: "piggyBank",
};
const cinema: PromotionProduct = {
  basePriceInReais: CINEMA_BASE_PRICE_IN_REAIS,
  categoryId: "keepsakes",
  productId: "miniCinemaKit",
};

const PIGGY_DISCOUNTED_PRICE_IN_REAIS = 5.23;

afterEach(() => {
  vi.unstubAllGlobals();
});

test("loads promotion rules from the API and rejects invalid records", async () => {
  const rule: PromotionRule = {
    id: "database-rule",
    scope: { kind: PromotionScopeKind.ALL },
    type: PromotionRuleType.PERCENTAGE,
    value: 5,
  };
  const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(Response.json({ promotions: [rule] }));
  vi.stubGlobal("fetch", fetchMock);
  await expect(getPromotionRulesFromApi()).resolves.toEqual([rule]);
  expect(fetchMock.mock.calls[0]?.[0]).toBe("/api/promotions");
  vi.stubGlobal(
    "fetch",
    vi.fn<typeof fetch>().mockResolvedValue(Response.json({ promotions: [{}] })),
  );
  await expect(getPromotionRulesFromApi()).resolves.toEqual([]);
});

test("ignores an answer of the API that is not a list of valid rules", async () => {
  const scopes = [
    { kind: PromotionScopeKind.ALL_EXCEPT },
    { kind: PromotionScopeKind.CATEGORIES },
    { kind: PromotionScopeKind.ONLY },
    { kind: "everything" },
    null,
  ];
  const records = [
    null,
    "rule",
    ...scopes.map((scope) => ({ id: "rule", scope, type: PromotionRuleType.PERCENTAGE, value: 5 })),
  ];
  vi.stubGlobal("fetch", vi.fn<typeof fetch>().mockResolvedValue(Response.json({ promotions: records })));
  await expect(getPromotionRulesFromApi()).resolves.toEqual([]);
  vi.stubGlobal("fetch", vi.fn<typeof fetch>().mockResolvedValue(Response.json({ promotions: {} })));
  await expect(getPromotionRulesFromApi()).resolves.toEqual([]);
  vi.stubGlobal(
    "fetch",
    vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 500 })),
  );
  await expect(getPromotionRulesFromApi()).resolves.toEqual([]);
  vi.stubGlobal("fetch", vi.fn<typeof fetch>().mockRejectedValue(new TypeError("Offline.")));
  await expect(getPromotionRulesFromApi()).resolves.toEqual([]);
});

test("keeps a rule whose window dates cannot be read", () => {
  const rule: PromotionRule = {
    endsAt: "someday",
    id: "unreadable-window",
    scope: { kind: PromotionScopeKind.ALL },
    startsAt: "soon",
    type: PromotionRuleType.PERCENTAGE,
    value: TEN_PERCENT,
  };
  expect(resolveProductPrice(piggy, [rule], SAMPLE_DATE).appliedRule).toBe(rule);
});

test("skips a cart line without its product", () => {
  const line = { baseUnitPriceInReais: FIVE_AND_HALF_IN_REAIS, lineQuantity: ONE_LINE_QUANTITY, pieces: 1 };
  expect(cartTotalInReais([line, line], [], [piggy], SAMPLE_DATE)).toBe(FIVE_AND_HALF_IN_REAIS);
});

test("applies a promotion record supplied by the data source", () => {
  const rules: PromotionRule[] = [
    {
      id: "database-rule",
      scope: { kind: PromotionScopeKind.ALL },
      type: PromotionRuleType.PERCENTAGE,
      value: 5,
    },
  ];
  const resolved = resolveProductPrice(piggy, rules, SAMPLE_DATE);
  expect(resolved.appliedRule?.id).toBe("database-rule");
  expect(resolved.finalPriceInReais).toBe(PIGGY_DISCOUNTED_PRICE_IN_REAIS);
});

test("applies an all-scope percentage rule", () => {
  const rules: PromotionRule[] = [
    {
      id: "ten-all",
      scope: { kind: PromotionScopeKind.ALL },
      type: PromotionRuleType.PERCENTAGE,
      value: TEN_PERCENT,
    },
  ];
  const resolved = resolveProductPrice(piggy, rules, SAMPLE_DATE);
  expect(resolved.finalPriceInReais).toBe(PIGGY_AFTER_TEN_PERCENT_IN_REAIS);
  expect(resolved.appliedRule?.id).toBe("ten-all");
});

test("applies an only-scope rule", () => {
  const rules: PromotionRule[] = [
    {
      id: "only-piggy",
      scope: { kind: PromotionScopeKind.ONLY, productIds: ["piggyBank"] },
      type: PromotionRuleType.FIXED_AMOUNT,
      value: 1,
    },
  ];
  expect(resolveProductPrice(piggy, rules, SAMPLE_DATE).finalPriceInReais).toBe(
    PIGGY_AFTER_ONE_REAL_OFF_IN_REAIS,
  );
  expect(resolveProductPrice(cinema, rules, SAMPLE_DATE).finalPriceInReais).toBe(
    CINEMA_BASE_PRICE_IN_REAIS,
  );
});

test("applies an allExcept-scope rule", () => {
  const rules: PromotionRule[] = [
    {
      id: "except-cinema",
      scope: { kind: PromotionScopeKind.ALL_EXCEPT, productIds: ["miniCinemaKit"] },
      type: PromotionRuleType.FIXED_AMOUNT,
      value: HALF_REAL_OFF_IN_REAIS,
    },
  ];
  expect(resolveProductPrice(piggy, rules, SAMPLE_DATE).finalPriceInReais).toBe(FIVE_IN_REAIS);
  expect(resolveProductPrice(cinema, rules, SAMPLE_DATE).finalPriceInReais).toBe(
    CINEMA_BASE_PRICE_IN_REAIS,
  );
});

test("applies a categories scope rule", () => {
  const rules: PromotionRule[] = [
    {
      id: "keepsakes-percent",
      scope: { categoryIds: ["keepsakes"], kind: PromotionScopeKind.CATEGORIES },
      type: PromotionRuleType.PERCENTAGE,
      value: TEN_PERCENT,
    },
  ];
  expect(resolveProductPrice(piggy, rules, SAMPLE_DATE).finalPriceInReais).toBe(
    PIGGY_AFTER_TEN_PERCENT_IN_REAIS,
  );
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
      scope: { kind: PromotionScopeKind.ALL },
      startsAt: "2026-06-01T00:00:00.000Z",
      type: PromotionRuleType.PERCENTAGE,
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
      scope: { kind: PromotionScopeKind.ALL },
      type: PromotionRuleType.PERCENTAGE,
      value: SMALL_SITE_PERCENT,
    },
    {
      id: "better-fixed",
      scope: { kind: PromotionScopeKind.ALL },
      type: PromotionRuleType.FIXED_AMOUNT,
      value: 1,
    },
  ];
  expect(resolveProductPrice(piggy, rules, SAMPLE_DATE).appliedRule?.id).toBe("better-fixed");
  expect(resolveProductPrice(piggy, rules, SAMPLE_DATE).finalPriceInReais).toBe(
    PIGGY_AFTER_ONE_REAL_OFF_IN_REAIS,
  );
});

test("never prices below zero and rounds to cents", () => {
  const rules: PromotionRule[] = [
    {
      id: "huge-fixed",
      scope: { kind: PromotionScopeKind.ALL },
      type: PromotionRuleType.FIXED_AMOUNT,
      value: TWENTY_REAIS,
    },
  ];
  expect(resolveProductPrice(piggy, rules, SAMPLE_DATE).finalPriceInReais).toBe(0);
  const fractional: PromotionProduct = {
    basePriceInReais: NINE_AND_HALF_IN_REAIS,
    categoryId: "keepsakes",
    productId: "coloringKit",
  };
  const percentRules: PromotionRule[] = [
    {
      id: "third-off",
      scope: { kind: PromotionScopeKind.ALL },
      type: PromotionRuleType.PERCENTAGE,
      value: THIRD_OFF_PERCENT,
    },
  ];
  expect(resolveProductPrice(fractional, percentRules, SAMPLE_DATE).finalPriceInReais).toBe(
    COLORING_KIT_DISCOUNTED_IN_REAIS,
  );
});

test("sums cart totals with promotion per line", () => {
  const rules: PromotionRule[] = [
    {
      id: "ten-all",
      scope: { kind: PromotionScopeKind.ALL },
      type: PromotionRuleType.PERCENTAGE,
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
        categoryId: "keepsakes",
        productId: "partyTube",
      },
      piggy,
    ],
    SAMPLE_DATE,
  );
  expect(total).toBe(CART_PROMO_TOTAL_IN_REAIS);
});
