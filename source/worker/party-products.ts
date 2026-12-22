import type { WorkerEnvironment } from '#worker/shared.ts';
import { PRODUCT_PAGES_PATH } from '#worker/product-page.ts';

const CATALOG_PATH = '/catalogo';

export function isPartyPage(pathname: string): boolean {
  return pathname === CATALOG_PATH || pathname.startsWith(PRODUCT_PAGES_PATH);
}

export function partyProductsAreOpen(environment: WorkerEnvironment): boolean {
  return environment.PARTY_PRODUCTS_OPEN === 'true';
}
