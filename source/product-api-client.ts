import type { ProductApiRecord } from "#source/product-repository.ts";

function isProductImage(value: unknown): boolean {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const image = value as Partial<ProductApiRecord["images"][number]>;
  return (
    typeof image.alt === "string" &&
    image.alt.trim().length > 0 &&
    typeof image.src === "string" &&
    image.src.trim().length > 0
  );
}

function isProductDimensions(value: unknown): boolean {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const dimensions = value as Partial<ProductApiRecord["dimensionsInCentimeters"]>;
  return [dimensions.height, dimensions.length, dimensions.width].every(
    (dimension) => typeof dimension === "number" && Number.isFinite(dimension) && dimension > 0,
  );
}

function isProductRecord(value: unknown): value is ProductApiRecord {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const product = value as Partial<ProductApiRecord>;
  return (
    typeof product.categoryId === "string" &&
    typeof product.description === "string" &&
    isProductDimensions(product.dimensionsInCentimeters) &&
    typeof product.differential === "string" &&
    typeof product.finishing === "string" &&
    typeof product.id === "string" &&
    typeof product.isFeatured === "boolean" &&
    typeof product.includes === "string" &&
    Array.isArray(product.images) &&
    product.images.length > 0 &&
    product.images.every(isProductImage) &&
    typeof product.pagePath === "string" &&
    (product.pieceMix === null || typeof product.pieceMix === "object") &&
    typeof product.piecePriceInReais === "number" &&
    Number.isFinite(product.piecePriceInReais) &&
    product.piecePriceInReais > 0 &&
    typeof product.routeSlug === "string" &&
    typeof product.title === "string" &&
    typeof product.weightInGramsPerPiece === "number" &&
    Number.isFinite(product.weightInGramsPerPiece) &&
    product.weightInGramsPerPiece > 0
  );
}

async function productApiPayload<T>(path: string, property: string): Promise<T | null> {
  try {
    const response = await fetch(path, { headers: { Accept: "application/json" } });
    if (!response.ok) {
      return null;
    }
    const payload = (await response.json()) as Record<string, unknown>;
    return payload[property] as T;
  } catch {
    return null;
  }
}

export async function getProductFromApi(routeSlug: string): Promise<ProductApiRecord | null> {
  const product = await productApiPayload<unknown>(
    `/api/products/${encodeURIComponent(routeSlug)}`,
    "product",
  );
  return isProductRecord(product) ? product : null;
}

export async function getProductsFromApi(): Promise<readonly ProductApiRecord[] | null> {
  const products = await productApiPayload<unknown>("/api/products", "products");
  if (!Array.isArray(products) || !products.every(isProductRecord)) {
    return null;
  }
  return products as ProductApiRecord[];
}
