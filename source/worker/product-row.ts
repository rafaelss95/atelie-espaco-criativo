import type {
  ProductApiRecord,
  ProductDimensions,
  ProductImage,
  ProductPieceMix,
} from '#source/product-repository.ts';
import type { DatabaseRow } from '#worker/shared.ts';
import { hasNumbers, hasTexts, isListOf, isPayload } from '#source/api-payload.ts';

export function parsedJson(value: unknown): unknown {
  if (typeof value !== 'string') {
    return null;
  }
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

export function productDatabaseRecord(row: DatabaseRow): ProductApiRecord | null {
  const dimensionsInCentimeters = productDimensions(row.dimensions_json);
  const images = parsedJson(row.images_json);
  if (
    dimensionsInCentimeters == null ||
    !isListOf(images, isProductImage) ||
    typeof row.id !== 'string' ||
    typeof row.route_slug !== 'string'
  ) {
    return null;
  }
  const pieceMix = parsedJson(row.piece_mix_json);
  return {
    categoryId: String(row.category_id),
    description: String(row.description),
    differential: String(row.differential),
    dimensionsInCentimeters,
    finishing: String(row.finishing),
    id: row.id,
    images,
    includes: String(row.includes),
    isFeatured: Number(row.is_featured) === 1,
    pagePath: String(row.page_path),
    pieceMix: isPieceMix(pieceMix) ? pieceMix : null,
    piecePriceInReais: Number(row.piece_price_in_reais),
    routeSlug: row.route_slug,
    title: String(row.title),
    weightInGramsPerPiece: Number(row.weight_in_grams_per_piece),
  };
}

export function productDimensions(value: unknown): ProductDimensions | null {
  const dimensions = parsedJson(value);
  return isProductDimensions(dimensions) ? dimensions : null;
}

function isPieceMix(value: unknown): value is ProductPieceMix {
  return isPayload(value) && !Array.isArray(value);
}

function isProductDimensions(value: unknown): value is ProductDimensions {
  return isPayload(value) && hasNumbers(value, ['height', 'length', 'width']);
}

function isProductImage(value: unknown): value is ProductImage {
  return isPayload(value) && hasTexts(value, ['alt', 'src']);
}
