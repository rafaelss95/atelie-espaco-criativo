import type { Payload } from '#source/api-payload.ts';
import type { ProductId } from '#source/products.ts';
import { getApiValue, hasNumbers, hasTexts, isPayload } from '#source/api-payload.ts';

const CENTS_PER_REAL = 100;
const PERCENTAGE_DIVISOR = 100;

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

export async function getPromotionRulesFromApi(): Promise<ReadonlyArray<PromotionRule>> {
  const promotions = await getApiValue('/api/promotions', 'promotions');
  return Array.isArray(promotions) ? promotions.filter((rule) => isPromotionRule(rule)) : [];
}

function hasKnownTerms(rule: Payload): boolean {
  return ruleTypes.has(rule.type) && isPromotionScope(rule.scope);
}

function isPromotionRule(value: unknown): value is PromotionRule {
  return (
    isPayload(value) &&
    hasTexts(value, ['id']) &&
    hasNumbers(value, ['value']) &&
    hasKnownTerms(value)
  );
}

function isPromotionScope(scope: unknown): boolean {
  if (!isPayload(scope)) {
    return false;
  }
  const listName = listNameByScope.get(scope.kind);
  return listNameByScope.has(scope.kind) && hasScopeList(scope, listName ?? null);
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
    sum += resolved.finalPriceInReais * line.pieceCount * line.lineQuantity;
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

function priceAfterRule(basePriceInReais: number, rule: PromotionRule): number {
  switch (rule.type) {
    case PromotionRuleType.FIXED_AMOUNT:
      return roundReais(Math.max(0, basePriceInReais - rule.value));
    case PromotionRuleType.PERCENTAGE:
      return roundReais(Math.max(0, basePriceInReais * (1 - rule.value / PERCENTAGE_DIVISOR)));
  }
}

function roundReais(value: number): number {
  return Math.round(value * CENTS_PER_REAL) / CENTS_PER_REAL;
}

export type PromotionCartLine = {
  baseUnitPriceInReais: number;
  lineQuantity: number;
  pieceCount: number;
};

export type PromotionProduct = {
  basePriceInReais: number;
  categoryId: string;
  productId: ProductId;
};

export type PromotionRule = {
  badgeLabel?: string;
  endsAt?: string;
  id: string;
  scope: PromotionScope;
  startsAt?: string;
  type: PromotionRuleType;
  value: number;
};

type PromotionScope =
  | PromotionScopeAll
  | PromotionScopeAllExcept
  | PromotionScopeCategories
  | PromotionScopeOnly;

type PromotionScopeAll = { kind: PromotionScopeKind.ALL };

type PromotionScopeAllExcept = {
  kind: PromotionScopeKind.ALL_EXCEPT;
  productIds: ReadonlyArray<ProductId>;
};

type PromotionScopeCategories = {
  categoryIds: ReadonlyArray<string>;
  kind: PromotionScopeKind.CATEGORIES;
};

type PromotionScopeOnly = { kind: PromotionScopeKind.ONLY; productIds: ReadonlyArray<ProductId> };

export type ResolvedProductPrice = {
  appliedRule: PromotionRule | null;
  basePriceInReais: number;
  finalPriceInReais: number;
};
