import { expect, test } from 'vitest';
import type { ProductApiRecord } from '#source/product-repository.ts';
import type { ProductDatabase, WorkerEnvironment } from '#worker';
import { HttpStatusCode } from '#source/http-status-code.ts';
import worker from '#worker';

const API_ORIGIN = 'https://atelie.test';
const PRODUCT_ROW = {
  category_id: 'aniversario',
  description: 'A personalized party product.',
  differential: 'Personalized with a name and theme.',
  dimensions_json: JSON.stringify({ height: 15, length: 10, width: 2 }),
  finishing: 'Satin bow.',
  id: 'girlsLuxuryKit',
  images_json: JSON.stringify([
    { alt: 'Front view', src: '/assets/products/01-girls-luxury-kit.svg' },
    { alt: 'Side view', src: '/assets/products/02-girls-bags.svg' },
    { alt: 'Detail view', src: '/assets/products/05-baptism-kit.svg' },
  ]),
  includes: 'Personalized boxes.',
  is_featured: 1,
  page_path: '/produtos/kit-festa-luxo-meninas',
  piece_mix_json: null,
  piece_price_in_reais: 5.5,
  route_slug: 'kit-festa-luxo-meninas',
  title: 'Luxury Party Kit',
  weight_in_grams_per_piece: 55,
};
const MINIMUM_GALLERY_IMAGE_COUNT = 3;
const MAXIMUM_GALLERY_IMAGE_COUNT = 6;

type ProductDetailResponse = { product: ProductApiRecord };
type ProductListResponse = Record<'products', ProductApiRecord[]>;

function databaseEnvironment(): WorkerEnvironment {
  const database = {
    prepare: () => ({
      all: <Value>() => ({ results: [PRODUCT_ROW as Value] }),
      bind: (...values: (number | string)[]) => ({
        first: <Value>() => (values[0] === PRODUCT_ROW.route_slug ? PRODUCT_ROW : null) as Value,
      }),
      first: <Value>() => PRODUCT_ROW as Value,
    }),
  };
  return {
    ...({} as WorkerEnvironment),
    ASSETS: {
      fetch: async (request: Request) => {
        const url = new URL(request.url);
        return Promise.resolve(
          new Response(
            url.pathname === '/404.html'
              ? 'not found'
              : '<!doctype html><html><head><title>Product</title><meta content="Product" name="description"/><link href="/template" rel="canonical"/></head><body><figure data-product-route-slug=""></figure></body></html>',
            { headers: { 'Content-Type': 'text/html' }, status: 200 },
          ),
        );
      },
    },
    PRODUCT_DATABASE: database as unknown as ProductDatabase,
  };
}

test('serves the product catalog from the Worker API', async () => {
  const response = await worker.fetch(
    new Request(`${API_ORIGIN}/api/products`),
    databaseEnvironment(),
  );
  const payload = (await response.json()) as ProductListResponse;
  expect(response.status).toBe(HttpStatusCode.OK);
  expect(response.headers.get('Cache-Control')).toContain('s-maxage=300');
  expect(payload.products).toHaveLength(1);
  expect(payload.products[0]).toMatchObject({
    categoryId: expect.any(String),
    description: expect.any(String),
    differential: expect.any(String),
    dimensionsInCentimeters: expect.any(Object),
    finishing: expect.any(String),
    id: expect.any(String),
    images: expect.arrayContaining([
      { alt: expect.any(String), src: expect.stringContaining('/assets/products/') },
    ]),
    includes: expect.any(String),
    isFeatured: true,
    pagePath: expect.stringContaining('/produtos/'),
    pieceMix: null,
    piecePriceInReais: expect.any(Number),
    routeSlug: expect.any(String),
    title: expect.any(String),
    weightInGramsPerPiece: expect.any(Number),
  });
  for (const product of payload.products) {
    expect(product.images.length).toBeGreaterThanOrEqual(MINIMUM_GALLERY_IMAGE_COUNT);
    expect(product.images.length).toBeLessThanOrEqual(MAXIMUM_GALLERY_IMAGE_COUNT);
  }
});

test('serves a product by its route slug and rejects missing products', async () => {
  const productResponse = await worker.fetch(
    new Request(`${API_ORIGIN}/api/products/kit-festa-luxo-meninas`),
    databaseEnvironment(),
  );
  const productPayload = (await productResponse.json()) as ProductDetailResponse;
  expect(productResponse.status).toBe(HttpStatusCode.OK);
  expect(productPayload.product.routeSlug).toBe('kit-festa-luxo-meninas');
  expect(productPayload.product.images).toHaveLength(MINIMUM_GALLERY_IMAGE_COUNT);
  const missingResponse = await worker.fetch(
    new Request(`${API_ORIGIN}/api/products/unknown-product`),
    databaseEnvironment(),
  );
  expect(missingResponse.status).toBe(HttpStatusCode.NOT_FOUND);
});

test('allows only GET for product API routes', async () => {
  const listResponse = await worker.fetch(
    new Request(`${API_ORIGIN}/api/products`, { method: 'POST' }),
    databaseEnvironment(),
  );
  const detailResponse = await worker.fetch(
    new Request(`${API_ORIGIN}/api/products/kit-festa-luxo-meninas`, { method: 'POST' }),
    databaseEnvironment(),
  );
  expect(listResponse.status).toBe(HttpStatusCode.METHOD_NOT_ALLOWED);
  expect(detailResponse.status).toBe(HttpStatusCode.METHOD_NOT_ALLOWED);
});

test('serves arbitrary product slugs from the D1-backed generic page', async () => {
  const response = await worker.fetch(
    new Request(`${API_ORIGIN}/produtos/kit-festa-luxo-meninas`),
    databaseEnvironment(),
  );
  const html = await response.text();
  expect(response.status).toBe(HttpStatusCode.OK);
  expect(html).toContain('data-product-route-slug="kit-festa-luxo-meninas"');
  expect(html).toContain('Luxury Party Kit | Ateliê Espaço Criativo');
  expect(html).toContain('rel="canonical"');
  expect(html).not.toContain('name="robots"');
});

test('returns a not-found page for a slug that is absent from D1', async () => {
  const response = await worker.fetch(
    new Request(`${API_ORIGIN}/produtos/unknown-product`),
    databaseEnvironment(),
  );
  expect(response.status).toBe(HttpStatusCode.NOT_FOUND);
  await expect(response.text()).resolves.toBe('not found');
});

test('builds the product sitemap from active D1 records', async () => {
  const response = await worker.fetch(
    new Request(`${API_ORIGIN}/sitemap.xml`),
    databaseEnvironment(),
  );
  const sitemap = await response.text();
  expect(response.status).toBe(HttpStatusCode.OK);
  expect(response.headers.get('Content-Type')).toContain('application/xml');
  expect(sitemap).toContain('/produtos/kit-festa-luxo-meninas');
});
