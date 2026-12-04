export type SemanticLiteralOrderBinding = {
  binding: string;
  path: string;
  reason: string;
};

export const SEMANTIC_LITERAL_ORDER_ALLOWLIST = [
  {
    binding: "catalogProductCardDataParts",
    path: "source/catalog-listing-order.ts",
    reason: "catalog cards follow shopper-facing section order with instagram-filters last",
  },
  {
    binding: "commitLogCommand",
    path: "source/checks/commit-range.ts",
    reason: "git argv must stay in execution order",
  },
  {
    binding: "layoutActions",
    path: "source/checks/playwright-rules.ts",
    reason: "layout probe names follow pointer then attribute order",
  },
  {
    binding: "layoutReads",
    path: "source/checks/playwright-rules.ts",
    reason: "readability list is grouped by inspection workflow",
  },
  {
    binding: "textExtensions",
    path: "source/checks/language-rules.ts",
    reason: "extension list mirrors check pass order",
  },
] as const satisfies readonly SemanticLiteralOrderBinding[];

export function isSemanticLiteralOrderBinding(
  relativePath: string,
  binding: string,
): SemanticLiteralOrderBinding | undefined {
  return SEMANTIC_LITERAL_ORDER_ALLOWLIST.find(
    (entry) => entry.binding === binding && entry.path === relativePath,
  );
}
