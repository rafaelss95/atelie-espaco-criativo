import { defineConfig } from "astro/config";
import postcssCustomMedia from "postcss-custom-media";

export default defineConfig({
  build: {
    format: "file",
  },
  prefetch: {
    defaultStrategy: "viewport",
    prefetchAll: true,
  },
  site: "https://atelie.espacocriativo.workers.dev",
  trailingSlash: "never",
  vite: {
    css: {
      postcss: {
        plugins: [postcssCustomMedia()],
      },
    },
  },
});
