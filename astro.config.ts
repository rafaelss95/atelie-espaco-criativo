import { defineConfig, fontProviders } from 'astro/config';
import { readFileSync } from 'node:fs';
import postcssCustomMedia from 'postcss-custom-media';
import { LabelFont, labelFontFiles, labelFontVariable } from '#source/label-font';
import { answerWithLocalApi } from '#source/local-api';
import { shop } from '#source/shop';

const CUSTOM_MEDIA_PATTERN = /@custom-media (?<params>[^;]+);/gu;
const LOCAL_ADDRESS = 'http://localhost';
const localAnswers = {
  '/api': { bypass: answerWithLocalApi, target: LOCAL_ADDRESS },
  '/sitemap.xml': { bypass: answerWithLocalApi, target: LOCAL_ADDRESS },
};
const SCREENS = readFileSync(new URL('src/styles/screens.css', import.meta.url), 'utf8');

export default defineConfig({
  build: { format: 'file', inlineStylesheets: 'always' },
  fonts: [
    shopFont({
      cssVariable: '--font-display',
      fallbacks: ['Arial Rounded MT Bold', 'Trebuchet MS', 'sans-serif'],
      file: 'src/assets/fonts/dynapuff.woff2',
      name: 'DynaPuff',
      weight: 600,
    }),
    shopFont({
      cssVariable: '--font-text',
      fallbacks: ['Trebuchet MS', 'sans-serif'],
      file: 'src/assets/fonts/nunito.woff2',
      name: 'Nunito',
      weight: '200 1000',
    }),
    ...Object.values(LabelFont).map((font) =>
      shopFont({
        cssVariable: labelFontVariable(font),
        fallbacks: ['sans-serif'],
        file: labelFontFiles[font],
        hasFallbackSizes: false,
        name: font,
        weight: 400,
      }),
    ),
  ],
  scopedStyleStrategy: 'class',
  site: shop.website,
  trailingSlash: 'never',
  vite: {
    css: {
      postcss: {
        plugins: [
          {
            Once(root, { AtRule }): void {
              for (const { groups } of SCREENS.matchAll(CUSTOM_MEDIA_PATTERN)) {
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

function shopFont({
  cssVariable,
  fallbacks,
  file,
  hasFallbackSizes = true,
  name,
  weight,
}: ShopFont): ShopFontFamily {
  const src = new URL(file, import.meta.url);
  return {
    cssVariable,
    fallbacks,
    name,
    optimizedFallbacks: hasFallbackSizes,
    options: { variants: [{ display: 'block', src: [src], style: 'normal', weight }] },
    provider: fontProviders.local(),
  };
}

type ShopFont = {
  cssVariable: `--${string}`;
  fallbacks: string[];
  file: string;
  hasFallbackSizes?: boolean;
  name: string;
  weight: number | string;
};

type ShopFontFamily = {
  cssVariable: `--${string}`;
  fallbacks: string[];
  name: string;
  optimizedFallbacks: boolean;
  options: ShopFontOptions;
  provider: ReturnType<typeof fontProviders.local>;
};

type ShopFontOptions = { variants: [ShopFontVariant] };

type ShopFontVariant = { display: 'block'; src: [URL]; style: 'normal'; weight: number | string };
