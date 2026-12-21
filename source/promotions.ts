import type { Payload } from '#source/api-payload.ts';
import type { ProductId } from '#source/products.ts';
import { getApiValue, isPayload } from '#source/api-payload.ts';

const CENTS_PER_REAL = 100;

export enum PromotionRuleType {
  FIXED_AMOUNT = 'fixedAmount',
  PERCENTAGE = 'percentage',
}

export enum PromotionScopeKind {
  ALL = 'all',
  ALL_EXCEPT = 'allExcept',
  CATEGORIES = 'categories',
  ONLY = 'only',
}

const listNameByScope: ReadonlyMap<unknown, string | null> = new Map([
  [PromotionScopeKind.ALL, null],
  [PromotionScopeKind.ALL_EXCEPT, 'productIds'],
  [PromotionScopeKind.CATEGORIES, 'categoryIds'],
  [PromotionScopeKind.ONLY, 'productIds'],
]);
const ruleTypes: ReadonlySet<unknown> = new Set(Object.values(PromotionRuleType));

export type PromotionScopeAll = { kind: PromotionScopeKind.ALL };

export type PromotionScopeAllExcept = {
  kind: PromotionScopeKind.ALL_EXCEPT;
  productIds: ReadonlyArray<ProductId>;
};

export type PromotionScopeCategories = {
  categoryIds: ReadonlyArray<string>;
  kind: PromotionScopeKind.CATEGORIES;
};

export type PromotionScopeOnly = {
  kind: PromotionScopeKind.ONLY;
  productIds: ReadonlyArray<ProductId>;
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

export async function getPromotionRulesFromApi(): Promise<ReadonlyArray<PromotionRule>> {
  const promotions = await getApiValue('/api/promotions', 'promotions');
  return Array.isArray(promotions) ? promotions.filter((rule) => isPromotionRule(rule)) : [];
}

function isPromotionRule(value: unknown): value is PromotionRule {
  return (
    isPayload(value) &&
    typeof value.id === 'string' &&
    typeof value.value === 'number' &&
    ruleTypes.has(value.type) &&
    isPromotionScope(value.scope)
  );
}

function isPromotionScope(scope: unknown): boolean {
  if (!isPayload(scope)) {
    return false;
  }
  const listName = listNameByScope.get(scope.kind);
  return listName !== undefined && hasScopeList(scope, listName);
}

function hasScopeList(scope: Payload, listName: string | null): boolean {
  return listName == null || Array.isArray(scope[listName]);
}

export function resolveProductPrice(
  product: PromotionProduct,
  rules: ReadonlyArray<PromotionRule>,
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
    best = { appliedRule: rule, basePriceInReais, finalPriceInReais };
  }
  return best;
}

export function cartTotalInReais(
  lines: ReadonlyArray<PromotionCartLine>,
  rules: ReadonlyArray<PromotionRule>,
  products: ReadonlyArray<PromotionProduct>,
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
  if (rule.startsAt != null) {
    const starts = Date.parse(rule.startsAt);
    if (Number.isFinite(starts) && at.getTime() < starts) {
      return false;
    }
  }
  if (rule.endsAt != null) {
    const ends = Date.parse(rule.endsAt);
    if (Number.isFinite(ends) && at.getTime() > ends) {
      return false;
    }
  }
  return true;
}

function scopeMatches(scope: PromotionScope, product: PromotionProduct): boolean {
  switch (scope.kind) {
    case PromotionScopeKind.ALL:
      return true;
    case PromotionScopeKind.ALL_EXCEPT:
      return !scope.productIds.includes(product.productId);
    case PromotionScopeKind.CATEGORIES:
      return scope.categoryIds.includes(product.categoryId);
    case PromotionScopeKind.ONLY:
      return scope.productIds.includes(product.productId);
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
