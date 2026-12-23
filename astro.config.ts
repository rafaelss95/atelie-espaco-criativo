import type { IncomingMessage } from 'node:http';
import { defineConfig, fontProviders } from 'astro/config';
import { readFileSync } from 'node:fs';
import postcssCustomMedia from 'postcss-custom-media';
import { addresses } from '#source/addresses.ts';
import { answerWithLocalApi } from '#source/local-api.ts';

const CATALOG_PATTERN = String.raw`^/catalogo(?:\?.*)?$`;
const CUSTOM_MEDIA_PATTERN = /@custom-media (?<params>[^;]+);/gu;
const LOCAL_ADDRESS = 'http://localhost';
const PRODUCT_PAGES_PATH = '/produtos/';
const TEMPLATE_PATH = '/produtos/_modelo';
const localAnswers = {
  '/api': { bypass: answerWithLocalApi, target: LOCAL_ADDRESS },
  '/sitemap.xml': { bypass: answerWithLocalApi, target: LOCAL_ADDRESS },
  [CATALOG_PATTERN]: { bypass: answerWithLocalApi, target: LOCAL_ADDRESS },
  [PRODUCT_PAGES_PATH]: {
    bypass: ({ url = '/' }: IncomingMessage) => templateAddress(url),
    target: LOCAL_ADDRESS,
  },
};
const screens = readFileSync(new URL('src/styles/screens.css', import.meta.url), 'utf8');

export default defineConfig({
  build: { format: 'file' },
  fonts: [
    {
      cssVariable: '--font-display',
      fallbacks: ['Arial Rounded MT Bold', 'Trebuchet MS', 'sans-serif'],
      name: 'DynaPuff',
      options: {
        variants: [
          {
            display: 'block',
            src: [
              new URL(
                import.meta.resolve('@fontsource/dynapuff/files/dynapuff-latin-600-normal.woff2'),
              ),
            ],
            style: 'normal',
            weight: 600,
          },
        ],
      },
      provider: fontProviders.local(),
    },
    {
      cssVariable: '--font-text',
      fallbacks: ['Trebuchet MS', 'sans-serif'],
      name: 'Nunito',
      options: {
        variants: [
          {
            display: 'block',
            src: [
              new URL(
                import.meta
                  .resolve('@fontsource-variable/nunito/files/nunito-latin-wght-normal.woff2'),
              ),
            ],
            style: 'normal',
            weight: '200 1000',
          },
        ],
      },
      provider: fontProviders.local(),
    },
  ],
  prefetch: { defaultStrategy: 'viewport', prefetchAll: true },
  site: addresses.site,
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
    preview: { proxy: localAnswers },
    server: { proxy: localAnswers },
  },
});

function templateAddress(address: string): string {
  const url = new URL(address, LOCAL_ADDRESS);
  if (!url.pathname.startsWith(PRODUCT_PAGES_PATH) || url.pathname === TEMPLATE_PATH) {
    return address;
  }
  url.searchParams.set(
    'product-slug',
    url.pathname.slice(PRODUCT_PAGES_PATH.length).replace(/\.html$/u, ''),
  );
  return `${TEMPLATE_PATH}${url.search}`;
}
