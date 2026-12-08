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
          server.middlewares.use("/api/coupons", (request, response, next) => {
            if (request.method !== "POST") {
              response.statusCode = 405;
              response.setHeader("Allow", "POST");
              response.setHeader("Content-Type", "application/json; charset=utf-8");
              response.end(JSON.stringify({ error: "method_not_allowed" }));
              return;
            }
            let body = "";
            request.on("data", (chunk) => {
              body += chunk;
            });
            request.on("end", () => {
              let payload;
              try {
                payload = JSON.parse(body);
              } catch {
                response.statusCode = 400;
                response.setHeader("Content-Type", "application/json; charset=utf-8");
                response.end(JSON.stringify({ error: "invalid_json" }));
                return;
              }
              if (typeof payload?.code !== "string" || payload.code.length === 0) {
                response.statusCode = 400;
                response.setHeader("Content-Type", "application/json; charset=utf-8");
                response.end(JSON.stringify({ error: "invalid_coupon_request" }));
                return;
              }
              const normalizedCode = payload.code.toUpperCase().replace(/[^A-Z0-9]/gu, "");
              const coupon =
                normalizedCode === "BEMVINDO" ? { code: "BEMVINDO", discountPercentage: 5 } : null;
              response.statusCode = 200;
              response.setHeader("Cache-Control", "no-store");
              response.setHeader("Content-Type", "application/json; charset=utf-8");
              response.end(JSON.stringify({ coupon }));
            });
            request.on("error", next);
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
