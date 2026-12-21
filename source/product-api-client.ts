import type { Payload } from '#source/api-payload.ts';
import type { ProductApiRecord } from '#source/product-repository.ts';
import {
  getApiList,
  getApiValue,
  hasPositiveNumbers,
  hasTexts,
  isPayload,
} from '#source/api-payload.ts';

const dimensionNames = ['height', 'length', 'width'];
const productNumberNames = ['piecePriceInReais', 'weightInGramsPerPiece'];
const productTextNames = [
  'categoryId',
  'description',
  'differential',
  'finishing',
  'id',
  'includes',
  'pagePath',
  'routeSlug',
  'title',
];

export async function getProductFromApi(routeSlug: string): Promise<ProductApiRecord | null> {
  const product = await getApiValue(`/api/products/${encodeURIComponent(routeSlug)}`, 'product');
  return isProductRecord(product) ? product : null;
}

export function getProductsFromApi(): Promise<ReadonlyArray<ProductApiRecord> | null> {
  return getApiList('/api/products', 'products', isProductRecord);
}

function areProductImages(images: unknown): boolean {
  return Array.isArray(images) && images.length > 0 && images.every((image) => isImage(image));
}

function isImage(image: unknown): boolean {
  return isPayload(image) && [image.alt, image.src].every((text) => isFilledText(text));
}

function isFilledText(text: unknown): boolean {
  return typeof text === 'string' && text.trim().length > 0;
}

function isProductRecord(value: unknown): value is ProductApiRecord {
  if (!isPayload(value) || !isPayload(value.dimensionsInCentimeters)) {
    return false;
  }
  return (
    hasTexts(value, productTextNames) &&
    hasPositiveNumbers(value, productNumberNames) &&
    hasPositiveNumbers(value.dimensionsInCentimeters, dimensionNames) &&
    hasProductShape(value)
  );
}

function hasProductShape(value: Payload): boolean {
  return (
    typeof value.isFeatured === 'boolean' &&
    typeof value.pieceMix === 'object' &&
    areProductImages(value.images)
  );
}
