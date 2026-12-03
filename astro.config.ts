import { defineConfig } from "astro/config";

export default defineConfig({
  build: {
    format: "file",
  },
  site: "https://atelie.espacocriativo.workers.dev",
  trailingSlash: "never",
});
