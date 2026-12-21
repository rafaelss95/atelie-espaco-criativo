import type { Payload } from '#source/api-payload.ts';
import type { ProductApiRecord } from '#source/product-repository.ts';
import {
  getApiList,
  getApiValue,
  hasPositiveNumbers,
  hasTexts,
  isPayload,
} from '#source/api-payload.ts';

const DIMENSION_NAMES = ['height', 'length', 'width'];
const PRODUCT_NUMBER_NAMES = ['piecePriceInReais', 'weightInGramsPerPiece'];
const PRODUCT_TEXT_NAMES = [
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

export async function getProductsFromApi(): Promise<ReadonlyArray<ProductApiRecord> | null> {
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
    hasTexts(value, PRODUCT_TEXT_NAMES) &&
    hasPositiveNumbers(value, PRODUCT_NUMBER_NAMES) &&
    hasPositiveNumbers(value.dimensionsInCentimeters, DIMENSION_NAMES) &&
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
