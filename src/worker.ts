import type { WorkerEnvironment } from '#worker/shared.ts';
import { COUPON_LOOKUP_PATH, lookupCoupon } from '#worker/coupon.ts';
import { assetOrHome, redirectToHome } from '#worker/home-redirect.ts';
import { isPartyPage, partyProductsAreOpen } from '#worker/party-products.ts';
import { PRODUCT_PAGES_PATH, productPage } from '#worker/product-page.ts';
import { listProducts, productBySlug, PRODUCTS_API_PATH } from '#worker/products.ts';
import { beginAuthorization, completeAuthorization } from '#worker/shipping-authorization.ts';
import { calculateShipping } from '#worker/shipping.ts';
import { productSitemap, SITEMAP_PATH } from '#worker/sitemap.ts';
import { listStoreRecords, storeRecordsAt } from '#worker/store-records.ts';

export type { WorkerEnvironment } from '#worker/shared.ts';
export { ShippingTokenStore } from '#worker/shipping-token.ts';

const handlerByPath: ReadonlyMap<string, Handler> = new Map([
  ['/api/shipping-quotes', calculateShipping],
  ['/api/shipping/callback', completeAuthorization],
  ['/api/shipping/connect', beginAuthorization],
  [COUPON_LOOKUP_PATH, lookupCoupon],
  [PRODUCTS_API_PATH, listProducts],
  [SITEMAP_PATH, productSitemap],
]);

const worker = {
  fetch(request: Request, environment: WorkerEnvironment): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (isPartyPage(pathname) && !partyProductsAreOpen(environment)) {
      return Promise.resolve(redirectToHome(request));
    }
    const handler = handlerByPath.get(pathname);
    if (handler != null) {
      return handler(request, environment);
    }
    const storeRecords = storeRecordsAt(pathname);
    if (storeRecords != null) {
      return listStoreRecords(request, environment, storeRecords);
    }
    if (pathname.startsWith(`${PRODUCTS_API_PATH}/`)) {
      return productBySlug(request, pathname, environment);
    }
    if (pathname.startsWith(PRODUCT_PAGES_PATH)) {
      return productPage(request, pathname, environment);
    }
    return assetOrHome(request, environment);
  },
};

export default worker;

type Handler = (request: Request, environment: WorkerEnvironment) => Promise<Response>;
