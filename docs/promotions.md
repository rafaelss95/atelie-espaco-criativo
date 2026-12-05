# Promotion price rules

Store-wide discounts live in `source/promotions.ts` as a list of `PromotionRule` values exported from `promotionRules`.

The list ships empty, so every product uses its base price from `piecePriceByProductId` until you add a rule.

## Rule shape

Each rule includes:

- `id`: stable identifier
- `type`: `percentage` or `fixedAmount`
- `value`: percent off (for example `10`) or reais to subtract
- `scope`: `all`, `only` with product ids, `allExcept` with product ids, or `categories` with catalog category ids from `catalogCategoryByProductId`
- optional `startsAt` and `endsAt` ISO timestamps
- optional `badgeLabel` for a shelf badge

## Turning a promotion on

1. Open `source/promotions.ts`.
2. Append one or more rules to `promotionRules`.
3. Run `npm run check` and the tests in `tests/promotions.test.ts`.

Example ten percent off every product:

```typescript
export const promotionRules: readonly PromotionRule[] = [
  {
    id: "launch-ten",
    scope: { kind: PromotionScopeKind.All },
    type: PromotionRuleType.Percentage,
    value: 10,
  },
];
```

`resolveProductPrice` picks the single best active rule per product. Rules do not stack. Final prices never drop below zero and round to centavos.

Catalog cards, product pages, piece totals, and cart lines all read the same resolver through `resolvedOfferForProductId` and the cart helpers in `shop.ts`.
