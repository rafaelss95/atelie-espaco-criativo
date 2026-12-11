import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test } from "vitest";
import { pricingProblems } from "#source/checks/pricing-rules.ts";

test("pricing guardrails pass for this repository", () => {
  expect(pricingProblems(process.cwd())).toEqual([]);
});

test("flags incomplete product pricing pages in a scratch tree", () => {
  const root = mkdtempSync(join(tmpdir(), "pricing-rules-"));
  const productFolder = join(root, "src", "pages", "produtos");
  const componentFolder = join(root, "src", "components");
  const scriptFolder = join(root, "src", "scripts");
  mkdirSync(productFolder, { recursive: true });
  mkdirSync(componentFolder, { recursive: true });
  mkdirSync(scriptFolder, { recursive: true });
  writeFileSync(
    join(componentFolder, "ProductDetailSection.astro"),
    "<!-- missing pricing blocks -->\n",
  );
  writeFileSync(join(root, "src", "pages", "catalogo.astro"), "copy.text.priceFromWord\n");
  writeFileSync(join(scriptFolder, "shop.ts"), "export {};\n");
  writeFileSync(join(scriptFolder, "shop-products.ts"), "export {};\n");
  writeFileSync(join(scriptFolder, "shop-pricing.ts"), "export {};\n");
  const problems = pricingProblems(root);
  expect(problems).toEqual(
    expect.arrayContaining([
      "ProductDetailSection.astro must render ProductPriceOffer for per-piece pricing",
      "ProductDetailSection.astro must render ProductUnitsFieldset for piece packs",
      "catalogo.astro must not keep de/por price markup",
      "shop pricing must sync per-piece totals on product pages and catalog cards",
      "shop products must hydrate catalog prices from the product API",
      "shop pricing must multiply per-piece price by piece count",
    ]),
  );
});
