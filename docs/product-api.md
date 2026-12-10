# Product API

The Cloudflare Worker exposes a read-only product API on the same origin as the storefront.

## Endpoints

`GET /api/products` returns all catalog products as `{ "products": [...] }`.

`GET /api/products/:routeSlug` returns one product as `{ "product": ... }`. An unknown slug returns `404`.

Both endpoints return JSON and use a five-minute shared cache with stale-while-revalidate. Only `GET` is supported.

Each product record includes its identifier, route slug, catalog category, page path, title, description, included items, finish, differentiator, unit price, per-piece weight, shipping dimensions, and an ordered `images` list. Each image contains an `alt` description and a storefront asset `src`.

## Source data

The Worker reads product records from the `products` table in Cloudflare D1. Migration `0002_create_products.sql` creates the table and seeds the initial catalog. The storefront catalog builds its cards from `/api/products`, and product pages hydrate their copy, price, and image gallery from `/api/products/:routeSlug`.

Product detail URLs are routed by the Worker using the active `route_slug` values in D1. The Worker serves one generic Astro product template for any active record, so adding or editing product records does not require an application code change or a new build. The initial catalog seed is in migration `0002_create_products.sql`; subsequent changes should be made in D1.

The API is read-only. Product changes are made through D1 migrations or the Cloudflare dashboard. There is no public product editing endpoint. Piece mix details and assembly wording are stored on each product record.

## Local requests

Use a Worker-aware local preview to access these routes. The static Astro preview serves the built pages, but it does not execute `src/worker.ts`. Apply migrations to the local D1 database before opening the preview.

```sh
npx wrangler dev
```

```sh
npx wrangler d1 migrations apply atelie-espaco-criativo --local
```

```sh
curl http://localhost:8787/api/products
curl http://localhost:8787/api/products/kit-festa-luxo-meninas
```
