import { defineConfig } from "astro/config";

export default defineConfig({
  build: {
    format: "file",
  },
  site: "https://atelie-espaco-criativo.pages.dev",
  trailingSlash: "never",
});
