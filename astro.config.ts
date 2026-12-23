import { defineConfig, fontProviders } from 'astro/config';
import { readFileSync } from 'node:fs';
import postcssCustomMedia from 'postcss-custom-media';
import { answerWithLocalApi } from '#source/local-api.ts';
import { SITE_ADDRESS } from '#source/store.ts';

const CUSTOM_MEDIA_PATTERN = /@custom-media (?<params>[^;]+);/gu;
const LOCAL_ADDRESS = 'http://localhost';
const localAnswers = {
  '/api': { bypass: answerWithLocalApi, target: LOCAL_ADDRESS },
  '/sitemap.xml': { bypass: answerWithLocalApi, target: LOCAL_ADDRESS },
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
            src: [new URL('src/assets/fonts/dynapuff.woff2', import.meta.url)],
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
            src: [new URL('src/assets/fonts/nunito.woff2', import.meta.url)],
            style: 'normal',
            weight: '200 1000',
          },
        ],
      },
      provider: fontProviders.local(),
    },
  ],
  prefetch: { defaultStrategy: 'hover', prefetchAll: true },
  scopedStyleStrategy: 'class',
  site: SITE_ADDRESS,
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
