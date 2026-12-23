import type { WorkerEnvironment } from '#worker/shared.ts';
import { FEEDBACKS_PATH, listFeedbacks } from '#worker/feedbacks.ts';
import { assetOrHome } from '#worker/home-redirect.ts';
import { labelSitemap, SITEMAP_PATH } from '#worker/sitemap.ts';

export type { WorkerEnvironment } from '#worker/shared.ts';
export { ShippingTokenStore } from '#worker/shipping-token.ts';

const handlerByPath: ReadonlyMap<string, Handler> = new Map([
  [FEEDBACKS_PATH, listFeedbacks],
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
