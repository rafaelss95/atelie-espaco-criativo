import type { ProductId } from "#source/products.ts";

const CENTS_PER_REAL = 100;

export enum PromotionRuleType {
  FixedAmount = "fixedAmount",
  Percentage = "percentage",
}

export enum PromotionScopeKind {
  All = "all",
  AllExcept = "allExcept",
  Categories = "categories",
  Only = "only",
}

export type PromotionScopeAll = {
  kind: PromotionScopeKind.All;
};

export type PromotionScopeAllExcept = {
  kind: PromotionScopeKind.AllExcept;
  productIds: readonly ProductId[];
};

export type PromotionScopeCategories = {
  categoryIds: readonly string[];
  kind: PromotionScopeKind.Categories;
};

export type PromotionScopeOnly = {
  kind: PromotionScopeKind.Only;
  productIds: readonly ProductId[];
};

export type PromotionScope =
  | PromotionScopeAll
  | PromotionScopeAllExcept
  | PromotionScopeCategories
  | PromotionScopeOnly;

export type PromotionRule = {
  badgeLabel?: string;
  endsAt?: string;
  id: string;
  scope: PromotionScope;
  startsAt?: string;
  type: PromotionRuleType;
  value: number;
};

export type PromotionProduct = {
  basePriceInReais: number;
  categoryId: string;
  productId: ProductId;
};

export type PromotionCartLine = {
  baseUnitPriceInReais: number;
  lineQuantity: number;
  pieces: number;
};

export type ResolvedProductPrice = {
  appliedRule: PromotionRule | null;
  basePriceInReais: number;
  finalPriceInReais: number;
};

const SITE_WIDE_DISCOUNT_PERCENT = 5;
export const promotionRules: readonly PromotionRule[] = [
  {
    id: "site-wide-5",
    scope: { kind: PromotionScopeKind.All },
    type: PromotionRuleType.Percentage,
    value: SITE_WIDE_DISCOUNT_PERCENT,
  },
];

export function resolveProductPrice(
  product: PromotionProduct,
  rules: readonly PromotionRule[],
  at: Date,
): ResolvedProductPrice {
  const basePriceInReais = product.basePriceInReais;
  let best: ResolvedProductPrice = {
    appliedRule: null,
    basePriceInReais,
    finalPriceInReais: basePriceInReais,
  };
  for (const rule of rules) {
    if (!ruleMatchesProduct(rule, product, at)) {
      continue;
    }
    const finalPriceInReais = priceAfterRule(basePriceInReais, rule);
    if (finalPriceInReais >= best.finalPriceInReais) {
      continue;
    }
    best = {
      appliedRule: rule,
      basePriceInReais,
      finalPriceInReais,
    };
  }
  return best;
}

export function cartTotalInReais(
  lines: readonly PromotionCartLine[],
  rules: readonly PromotionRule[],
  products: readonly PromotionProduct[],
  at: Date,
): number {
  let sum = 0;
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    const product = products[index];
    if (line === undefined || product === undefined) {
      continue;
    }
    const resolved = resolveProductPrice(product, rules, at);
    sum += resolved.finalPriceInReais * line.pieces * line.lineQuantity;
  }
  return roundReais(sum);
}

function ruleMatchesProduct(rule: PromotionRule, product: PromotionProduct, at: Date): boolean {
  if (!ruleIsActive(rule, at)) {
    return false;
  }
  return scopeMatches(rule.scope, product);
}

function ruleIsActive(rule: PromotionRule, at: Date): boolean {
  if (rule.startsAt) {
    const starts = Date.parse(rule.startsAt);
    if (Number.isFinite(starts) && at.getTime() < starts) {
      return false;
    }
  }
  if (rule.endsAt) {
    const ends = Date.parse(rule.endsAt);
    if (Number.isFinite(ends) && at.getTime() > ends) {
      return false;
    }
  }
  return true;
}

function scopeMatches(scope: PromotionScope, product: PromotionProduct): boolean {
  if (scope.kind === PromotionScopeKind.All) {
    return true;
  }
  if (scope.kind === PromotionScopeKind.Only) {
    return scope.productIds.includes(product.productId);
  }
  if (scope.kind === PromotionScopeKind.AllExcept) {
    return !scope.productIds.includes(product.productId);
  }
  return scope.categoryIds.includes(product.categoryId);
}

const PERCENTAGE_DIVISOR = 100;

function priceAfterRule(basePriceInReais: number, rule: PromotionRule): number {
  const next =
    rule.type === PromotionRuleType.Percentage
      ? basePriceInReais * (1 - rule.value / PERCENTAGE_DIVISOR)
      : basePriceInReais - rule.value;
  return roundReais(Math.max(0, next));
}

function roundReais(value: number): number {
  return Math.round(value * CENTS_PER_REAL) / CENTS_PER_REAL;
}
