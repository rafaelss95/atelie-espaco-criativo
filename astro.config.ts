import { defineConfig } from 'astro/config';
import postcssCustomMedia from 'postcss-custom-media';
import { HttpStatusCode } from './source/http-status-code.ts';

const PRODUCT_PAGES_PATH = '/produtos/';
const TEMPLATE_PATH = '/produtos/_modelo';
const errorByApiPath = new Map([
  ['/api/coupons', 'coupon_database_unavailable'],
  ['/api/shipping-quotes', 'shipping_not_configured'],
]);

export default defineConfig({
  build: { format: 'file' },
  prefetch: { defaultStrategy: 'viewport', prefetchAll: true },
  site: 'https://atelie.espacocriativo.workers.dev',
  trailingSlash: 'never',
  vite: {
    css: { postcss: { plugins: [postcssCustomMedia()] } },
    plugins: [
      {
        configureServer(server) {
          server.middlewares.use((request, _response, next) => {
            Object.assign(request, { url: templateAddress(request.url ?? '/') });
            next();
          });
          for (const [path, error] of errorByApiPath) {
            server.middlewares.use(path, (request, response) => {
              const isPost = request.method === 'POST';
              response.writeHead(
                isPost ? HttpStatusCode.SERVICE_UNAVAILABLE : HttpStatusCode.METHOD_NOT_ALLOWED,
                {
                  'Cache-Control': 'no-store',
                  'Content-Type': 'application/json; charset=utf-8',
                  ...(isPost ? {} : { Allow: 'POST' }),
                },
              );
              response.end(JSON.stringify({ error: isPost ? error : 'method_not_allowed' }));
            });
          }
        },
        name: 'local-api',
      },
    ],
  },
});

function templateAddress(address: string): string {
  const url = new URL(address, 'http://localhost');
  if (!url.pathname.startsWith(PRODUCT_PAGES_PATH) || url.pathname === TEMPLATE_PATH) {
    return address;
  }
  url.searchParams.set(
    'product-slug',
    url.pathname.slice(PRODUCT_PAGES_PATH.length).replace(/\.html$/u, ''),
  );
  return `${TEMPLATE_PATH}${url.search}`;
}
