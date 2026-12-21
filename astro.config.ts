import { defineConfig } from 'astro/config';
import { readFileSync } from 'node:fs';
import postcssCustomMedia from 'postcss-custom-media';
import { HttpStatusCode } from '#source/http-status-code.ts';

const CUSTOM_MEDIA_PATTERN = /@custom-media (?<params>[^;]+);/gu;
const PRODUCT_PAGES_PATH = '/produtos/';
const TEMPLATE_PATH = '/produtos/_modelo';
const errorByApiPath = new Map([
  ['/api/coupons', 'coupon_database_unavailable'],
  ['/api/shipping-quotes', 'shipping_not_configured'],
]);
const screens = readFileSync(new URL('src/styles/screens.css', import.meta.url), 'utf8');

export default defineConfig({
  build: { format: 'file' },
  prefetch: { defaultStrategy: 'viewport', prefetchAll: true },
  site: 'https://atelie.espacocriativo.workers.dev',
  trailingSlash: 'never',
  vite: {
    css: {
      postcss: {
        plugins: [
          {
            Once(root, { AtRule }) {
              for (const { groups } of screens.matchAll(CUSTOM_MEDIA_PATTERN)) {
                root.prepend(new AtRule({ name: 'custom-media', params: groups?.params ?? '' }));
              }
            },
            postcssPlugin: 'shared-screens',
          },
          postcssCustomMedia(),
        ],
      },
    },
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
                isPost ? HttpStatusCode.SERVICE_DOWN : HttpStatusCode.WRONG_METHOD,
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
