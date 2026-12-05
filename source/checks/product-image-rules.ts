import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { catalogProductCardCount } from "#source/catalog.ts";
import { productImageAssetById } from "#source/product-images.ts";
import { productRouteSlugById } from "#source/products.ts";

export function productImageSourceProblems(root: string): readonly string[] {
  const problems: string[] = [];
  const productIds = Object.keys(productRouteSlugById);
  const imageIds = Object.keys(productImageAssetById);
  for (const productId of productIds) {
    if (!imageIds.includes(productId)) {
      problems.push(`source/product-images.ts is missing artwork for product ${productId}`);
    }
  }
  for (const productId of imageIds) {
    if (!productIds.includes(productId)) {
      problems.push(`source/product-images.ts has unknown product id ${productId}`);
    }
  }
  if (imageIds.length !== catalogProductCardCount) {
    problems.push(
      `source/product-images.ts lists ${imageIds.length} images but catalogProductCardCount is ${catalogProductCardCount}`,
    );
  }
  for (const assetPath of Object.values(productImageAssetById)) {
    if (!assetPath.startsWith("/assets/")) {
      problems.push(`product image path ${assetPath} must be root-absolute`);
    }
    if (assetPath.includes("..")) {
      problems.push(`product image path ${assetPath} must not use parent segments`);
    }
  }
  const catalogPath = join(root, "src/pages/catalogo.astro");
  if (existsSync(catalogPath)) {
    const catalogText = readFileSync(catalogPath);
    for (const assetPath of Object.values(productImageAssetById)) {
      if (!catalogText.includes(`src="${assetPath}"`)) {
        problems.push(`src/pages/catalogo.astro must reference ${assetPath}`);
      }
    }
    if (
      catalogText.includes('src="assets/products/') ||
      catalogText.includes('src="../assets/products/')
    ) {
      problems.push("src/pages/catalogo.astro must use root-absolute /assets/products paths");
    }
  }
  return problems;
}

export function productImageBuildProblems(distRoot: string): readonly string[] {
  const problems: string[] = [];
  for (const [productId, assetPath] of Object.entries(productImageAssetById)) {
    const filePath = join(distRoot, assetPath.replace(/^\//, ""));
    if (!existsSync(filePath)) {
      problems.push(`build output is missing ${assetPath} required by product ${productId}`);
    }
  }
  return problems;
}
