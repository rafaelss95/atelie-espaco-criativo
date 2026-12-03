import { defineConfig } from "astro/config";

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
});
