import type { WorkerEnvironment } from '#worker/shared';
import { FEEDBACKS_PATH, listFeedbacks } from '#worker/feedbacks';
import { assetOrHome } from '#worker/home-redirect';
import { QUOTE_PATH, quoteOnWhatsapp } from '#worker/quote-redirect';
import { labelSitemap, SITEMAP_PATH } from '#worker/sitemap';

export { ShippingTokenStore } from '#worker/shipping-token';

const handlerByPath: ReadonlyMap<string, Handler> = new Map([
  [FEEDBACKS_PATH, listFeedbacks],
  [QUOTE_PATH, quoteOnWhatsapp],
  [SITEMAP_PATH, labelSitemap],
]);
const worker = {
  fetch(request: Request, environment: WorkerEnvironment): Promise<Response> {
    const { pathname } = new URL(request.url);
    const handler = handlerByPath.get(pathname) ?? assetOrHome;
    return handler(request, environment);
  },
};

export default worker;

type Handler = (request: Request, environment: WorkerEnvironment) => Promise<Response>;
