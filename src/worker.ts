import type { WorkerEnvironment } from "#worker/shared.ts";
import { lookupCoupon, COUPON_LOOKUP_PATH } from "#worker/coupon.ts";
import {
  CATEGORIES_API_PATH,
  FEEDBACKS_API_PATH,
  listProducts,
  listStoreRecords,
  productBySlug,
  productPage,
  productSitemap,
  PRODUCTS_API_PATH,
  PROMOTIONS_API_PATH,
  SHIPPING_REGIONS_API_PATH,
  SITEMAP_PATH,
} from "#worker/products.ts";
import {
  beginAuthorization,
  calculateShipping,
  completeAuthorization,
  SHIPPING_CALLBACK_PATH,
  SHIPPING_CONNECT_PATH,
  SHIPPING_QUOTE_PATH,
} from "#worker/shipping.ts";

export type { ProductDatabase, WorkerEnvironment } from "#worker/shared.ts";
export { ShippingTokenStore } from "#worker/shipping.ts";

const worker = {
  async fetch(request: Request, environment: WorkerEnvironment): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === SHIPPING_CONNECT_PATH) {
      return beginAuthorization(request, environment);
    }
    if (url.pathname === SHIPPING_CALLBACK_PATH) {
      return completeAuthorization(request, environment);
    }
    if (url.pathname === SHIPPING_QUOTE_PATH) {
      return calculateShipping(request, environment);
    }
    if (url.pathname === COUPON_LOOKUP_PATH) {
      return lookupCoupon(request, environment);
    }
    if (url.pathname === PRODUCTS_API_PATH) {
      return listProducts(request, environment);
    }
    if (
      [
        CATEGORIES_API_PATH,
        FEEDBACKS_API_PATH,
        PROMOTIONS_API_PATH,
        SHIPPING_REGIONS_API_PATH,
      ].includes(url.pathname)
    ) {
      return listStoreRecords(request, environment, url.pathname);
    }
    if (url.pathname === SITEMAP_PATH) {
      return productSitemap(request, environment);
    }
    if (url.pathname.startsWith(`${PRODUCTS_API_PATH}/`)) {
      return productBySlug(request, url.pathname, environment);
    }
    if (url.pathname.startsWith("/produtos/")) {
      return productPage(request, url.pathname, environment);
    }
    return environment.ASSETS.fetch(request);
  },
};

export default worker;
