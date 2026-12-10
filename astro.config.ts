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
    plugins: [
      {
        configureServer(server) {
          server.middlewares.use((request, _response, next) => {
            const requestUrl = new URL(request.url || "/", "http://localhost");
            if (
              requestUrl.pathname.startsWith("/produtos/") &&
              requestUrl.pathname !== "/produtos/_modelo"
            ) {
              const routeSlug = requestUrl.pathname
                .slice("/produtos/".length)
                .replace(/\.html$/u, "");
              requestUrl.pathname = "/produtos/_modelo";
              requestUrl.searchParams.set("product-slug", routeSlug);
              request.url = `${requestUrl.pathname}${requestUrl.search}`;
            }
            next();
          });
          server.middlewares.use("/api/coupons", (request, response) => {
            if (request.method !== "POST") {
              response.statusCode = 405;
              response.setHeader("Allow", "POST");
              response.setHeader("Content-Type", "application/json; charset=utf-8");
              response.end(JSON.stringify({ error: "method_not_allowed" }));
              return;
            }
            response.statusCode = 503;
            response.setHeader("Cache-Control", "no-store");
            response.setHeader("Content-Type", "application/json; charset=utf-8");
            response.end(JSON.stringify({ error: "coupon_database_unavailable" }));
          });
          server.middlewares.use("/api/shipping-quotes", (request, response) => {
            response.setHeader("Cache-Control", "no-store");
            response.setHeader("Content-Type", "application/json; charset=utf-8");
            if (request.method !== "POST") {
              response.statusCode = 405;
              response.setHeader("Allow", "POST");
              response.end(JSON.stringify({ error: "method_not_allowed" }));
              return;
            }
            response.statusCode = 503;
            response.end(JSON.stringify({ error: "shipping_not_configured" }));
          });
        },
        name: "local-coupon-api",
      },
    ],
  },
});
