import type { ProductApiRecord } from '#source/product-repository';

export const LUXURY_KIT_PATH = '/produtos/kit-festa-luxo-meninas';
export const LUXURY_KIT_TITLE = 'Kit Festa Luxo 3D';

export function productRecord(changes: Partial<ProductApiRecord> = {}): ProductApiRecord {
  return {
    categoryId: 'aniversario',
    description: 'Description of the product database.',
    differential: 'Differential of the product database.',
    dimensionsInCentimeters: { height: 15, length: 10, width: 2 },
    finishing: 'Finish of the product database.',
    id: 'girlsLuxuryKit',
    images: [{ alt: 'First image', src: '/assets/products/01-girls-luxury-kit.svg' }],
    includes: 'Contents of the product database.',
    isFeatured: false,
    pagePath: LUXURY_KIT_PATH,
    pieceMix: null,
    piecePriceInReais: 12,
    routeSlug: 'kit-festa-luxo-meninas',
    title: 'Product of the database',
    weightInGramsPerPiece: 55,
    ...changes,
  };
}
