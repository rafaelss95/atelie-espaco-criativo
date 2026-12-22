import type { WorkerEnvironment } from '#worker/shared.ts';
import { HttpStatusCode } from '#source/http-status-code.ts';
import { SCHOOL_LABELS_PATH } from '#source/school-label-path.ts';
import { PRODUCT_PAGES_PATH } from '#worker/product-page.ts';

const CATALOG_PATH = '/catalogo';

export function isPartyPage(pathname: string): boolean {
  return pathname === CATALOG_PATH || pathname.startsWith(PRODUCT_PAGES_PATH);
}

export function partyProductsAreOpen(environment: WorkerEnvironment): boolean {
  return environment.PARTY_PRODUCTS_OPEN === 'true';
}

export function redirectToSchoolLabels(request: Request): Response {
  return Response.redirect(
    new URL(SCHOOL_LABELS_PATH, request.url).href,
    HttpStatusCode.TEMPORARY_REDIRECT,
  );
}
