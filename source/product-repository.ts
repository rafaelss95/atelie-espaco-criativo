export function productCanonicalPagePath(routeSlug: ProductRouteSlug): string {
  return `/produtos/${routeSlug}`;
}

export function productPagePath(routeSlug: ProductRouteSlug): string {
  return productCanonicalPagePath(routeSlug);
}

type ProductApiFields = {
  description: string;
  differential: string;
  finishing: string;
  includes: string;
  title: string;
};

export type ProductApiRecord = ProductRecord & ProductApiFields;

export type ProductDimensions = { height: number; length: number; width: number };

export type ProductId = string;

export type ProductImage = { alt: string; src: string };

export type ProductPieceMix = {
  assemblyText?: string;
  kind?: 'easy-assembly';
  parts?: ReadonlyArray<ProductPieceMixPart>;
  referenceTotal?: number;
};

type ProductPieceMixPart = { pluralName: string; singularName: string; weight: number };

export type ProductRecord = {
  categoryId: string;
  dimensionsInCentimeters: ProductDimensions;
  id: ProductId;
  images: ReadonlyArray<ProductImage>;
  isFeatured: boolean;
  pagePath: string;
  pieceMix: ProductPieceMix | null;
  piecePriceInReais: number;
  routeSlug: ProductRouteSlug;
  weightInGramsPerPiece: number;
};

export type ProductRouteSlug = string;

export type ProductShippingData = {
  dimensionsInCentimeters: ProductDimensions;
  insuranceValueInReais: number;
  weightInGrams: number;
};
