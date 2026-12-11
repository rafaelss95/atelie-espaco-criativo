import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

export function productImageSourceProblems(root: string): readonly string[] {
  const problems: string[] = [];
  const repositoryPath = join(root, "source", "product-repository.ts");
  const migrationPath = join(root, "migrations", "0002_create_products.sql");
  if (
    existsSync(repositoryPath) &&
    readFileSync(repositoryPath, "utf8").includes("productImageAssetById")
  ) {
    problems.push("product images must come from the product API, not a local product registry");
  }
  if (
    existsSync(migrationPath) &&
    !readFileSync(migrationPath, "utf8").includes("images_json TEXT")
  ) {
    problems.push("product database migration must store product images");
  }
  const catalogPath = join(root, "src", "pages", "catalogo.astro");
  if (existsSync(catalogPath)) {
    const catalogText = readFileSync(catalogPath, "utf8");
    if (!catalogText.includes('class="product-art"')) {
      problems.push("src/pages/catalogo.astro must include a product image slot");
    }
    if (
      catalogText.includes('src="assets/products/') ||
      catalogText.includes('src="../assets/products/')
    ) {
      problems.push("src/pages/catalogo.astro must not contain product-specific images");
    }
  }
  return problems;
}

export function productImageBuildProblems(_distRoot?: string): readonly string[] {
  return [];
}
