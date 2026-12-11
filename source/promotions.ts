import type { ProductId } from "#source/products.ts";

const CENTS_PER_REAL = 100;

export enum PromotionRuleType {
  FIXED_AMOUNT = "fixedAmount",
  PERCENTAGE = "percentage",
}

export enum PromotionScopeKind {
  ALL = "all",
  ALL_EXCEPT = "allExcept",
  CATEGORIES = "categories",
  ONLY = "only",
}

export type PromotionScopeAll = {
  kind: PromotionScopeKind.ALL;
};

export type PromotionScopeAllExcept = {
  kind: PromotionScopeKind.ALL_EXCEPT;
  productIds: readonly ProductId[];
};

export type PromotionScopeCategories = {
  categoryIds: readonly string[];
  kind: PromotionScopeKind.CATEGORIES;
};

export type PromotionScopeOnly = {
  kind: PromotionScopeKind.ONLY;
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

type PromotionApiPayload = {
  promotions?: unknown;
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

export async function getPromotionRulesFromApi(): Promise<readonly PromotionRule[]> {
  try {
    const response = await fetch("/api/promotions", { headers: { Accept: "application/json" } });
    if (!response.ok) {
      return [];
    }
    const payload = (await response.json()) as PromotionApiPayload;
    if (!Array.isArray(payload.promotions)) {
      return [];
    }
    return payload.promotions.filter(isPromotionRule);
  } catch {
    return [];
  }
}

function isPromotionRule(value: unknown): value is PromotionRule {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const rule = value as Partial<PromotionRule>;
  if (
    typeof rule.id !== "string" ||
    typeof rule.value !== "number" ||
    !Object.values(PromotionRuleType).includes(rule.type as PromotionRuleType) ||
    typeof rule.scope !== "object" ||
    rule.scope === null ||
    !Object.values(PromotionScopeKind).includes(rule.scope.kind)
  ) {
    return false;
  }
  switch (rule.scope.kind) {
    case PromotionScopeKind.ALL: {
      return true;
    }
    case PromotionScopeKind.ALL_EXCEPT: {
      return "productIds" in rule.scope && Array.isArray(rule.scope.productIds);
    }
    case PromotionScopeKind.CATEGORIES: {
      return "categoryIds" in rule.scope && Array.isArray(rule.scope.categoryIds);
    }
    case PromotionScopeKind.ONLY: {
      return "productIds" in rule.scope && Array.isArray(rule.scope.productIds);
    }
  }
}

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
    if (line == null || product == null) {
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
  switch (scope.kind) {
    case PromotionScopeKind.ALL: {
      return true;
    }
    case PromotionScopeKind.ALL_EXCEPT: {
      return !scope.productIds.includes(product.productId);
    }
    case PromotionScopeKind.CATEGORIES: {
      return scope.categoryIds.includes(product.categoryId);
    }
    case PromotionScopeKind.ONLY: {
      return scope.productIds.includes(product.productId);
    }
  }
}

const PERCENTAGE_DIVISOR = 100;

function priceAfterRule(basePriceInReais: number, rule: PromotionRule): number {
  const next =
    rule.type === PromotionRuleType.PERCENTAGE
      ? basePriceInReais * (1 - rule.value / PERCENTAGE_DIVISOR)
      : basePriceInReais - rule.value;
  return roundReais(Math.max(0, next));
}

function roundReais(value: number): number {
  return Math.round(value * CENTS_PER_REAL) / CENTS_PER_REAL;
}
