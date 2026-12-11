export type ProductId = string;

export type ProductRouteSlug = string;

export type ProductImage = {
  alt: string;
  src: string;
};

export type ProductDimensions = {
  height: number;
  length: number;
  width: number;
};

export type ProductPieceMix = {
  assemblyText?: string;
  kind?: "easy-assembly";
  parts?: readonly ProductPieceMixPart[];
  referenceTotal?: number;
};

export type ProductPieceMixPart = {
  pluralName: string;
  singularName: string;
  weight: number;
};

export type ProductRecord = {
  categoryId: string;
  dimensionsInCentimeters: ProductDimensions;
  id: ProductId;
  images: readonly ProductImage[];
  isFeatured: boolean;
  pagePath: string;
  pieceMix: ProductPieceMix | null;
  piecePriceInReais: number;
  routeSlug: ProductRouteSlug;
  weightInGramsPerPiece: number;
};

export type ProductApiFields = {
  description: string;
  differential: string;
  finishing: string;
  includes: string;
  title: string;
};

export type ProductApiRecord = ProductRecord & ProductApiFields;

export type ProductShippingData = {
  dimensionsInCentimeters: ProductDimensions;
  insuranceValueInReais: number;
  weightInGrams: number;
};

export function productCanonicalPagePath(routeSlug: ProductRouteSlug): string {
  return `/produtos/${routeSlug}`;
}

export function productPagePath(routeSlug: ProductRouteSlug): string {
  return productCanonicalPagePath(routeSlug);
}
