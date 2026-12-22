import { expect, test } from 'vitest';
import type { WorkerEnvironment } from '#worker';
import { HttpStatusCode } from '#source/http-status-code.ts';
import {
  API_ORIGIN,
  fakeDatabase,
  fakeEnvironment,
  getRequest,
} from '#tests/worker-environment.ts';
import worker from '#worker';

const PAGE_TEMPLATE =
  '<!doctype html><html><head><title>Product</title><meta content="Product" name="description"/><link href="/template" rel="canonical"/><meta content="noindex" name="robots"/></head><body><figure data-product-route-slug=""></figure></body></html>';
const productRow = {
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
const product = {
  categoryId: 'aniversario',
  description: 'A personalized party product.',
  differential: 'Personalized with a name and theme.',
  dimensionsInCentimeters: { height: 15, length: 10, width: 2 },
  finishing: 'Satin bow.',
  id: 'girlsLuxuryKit',
  images: [
    { alt: 'Front view', src: '/assets/products/01-girls-luxury-kit.svg' },
    { alt: 'Side view', src: '/assets/products/02-girls-bags.svg' },
    { alt: 'Detail view', src: '/assets/products/05-baptism-kit.svg' },
  ],
  includes: 'Personalized boxes.',
  isFeatured: true,
  pagePath: '/produtos/kit-festa-luxo-meninas',
  pieceMix: null,
  piecePriceInReais: 5.5,
  routeSlug: 'kit-festa-luxo-meninas',
  title: 'Luxury Party Kit',
  weightInGramsPerPiece: 55,
};

function sitemapRows(
  query: string,
  slug: number | string | undefined,
): ReadonlyArray<Record<string, unknown>> {
  if (query.includes('school_labels')) {
    return [{ slug: 'kit-basico' }];
  }
  return slug == null || slug === productRow.route_slug ? [productRow] : [];
}

function databaseEnvironment(): WorkerEnvironment {
  return fakeEnvironment({
    ASSETS: {
      fetch: (request) => {
        const { origin, pathname } = new URL(request.url);
        if (pathname.endsWith('.html')) {
          const location = `${origin}${pathname.slice(0, -'.html'.length)}`;
          return Promise.resolve(Response.redirect(location, HttpStatusCode.TEMPORARY_REDIRECT));
        }
        const isMissingPage = pathname === '/404';
        return Promise.resolve(
          new Response(isMissingPage ? 'not found' : PAGE_TEMPLATE, {
            headers: { 'Content-Type': 'text/html' },
          }),
        );
      },
    },
    PARTY_PRODUCTS_OPEN: 'true',
    PRODUCT_DATABASE: fakeDatabase((query, [slug]) => sitemapRows(query, slug)),
  });
}

test('serves the product catalog from the Worker API', async () => {
  const response = await worker.fetch(getRequest('/api/products'), databaseEnvironment());
  expect(response.status).toBe(HttpStatusCode.OK);
  expect(response.headers.get('Cache-Control')).toContain('s-maxage=300');
  await expect(response.json()).resolves.toStrictEqual({ products: [product] });
});

test('serves a product by its route slug and rejects missing products', async () => {
  const environment = databaseEnvironment();
  const found = await worker.fetch(getRequest('/api/products/kit-festa-luxo-meninas'), environment);
  const missing = await worker.fetch(getRequest('/api/products/unknown-product'), environment);
  const broken = await worker.fetch(getRequest('/api/products/%E0%A4%A'), environment);
  expect(found.status).toBe(HttpStatusCode.OK);
  await expect(found.json()).resolves.toStrictEqual({ product });
  expect(missing.status).toBe(HttpStatusCode.NOT_FOUND);
  expect(broken.status).toBe(HttpStatusCode.BAD_REQUEST);
});

test('leaves out a product whose saved data is broken', async () => {
  const row = { ...productRow, images_json: '[' };
  const environment = fakeEnvironment({ PRODUCT_DATABASE: fakeDatabase(() => [row]) });
  const response = await worker.fetch(getRequest('/api/products'), environment);
  await expect(response.json()).resolves.toStrictEqual({ products: [] });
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
  expect(listResponse.status).toBe(HttpStatusCode.WRONG_METHOD);
  expect(detailResponse.status).toBe(HttpStatusCode.WRONG_METHOD);
});

test('serves arbitrary product slugs from the D1-backed generic page', async () => {
  const response = await worker.fetch(
    getRequest('/produtos/kit-festa-luxo-meninas'),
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
    getRequest('/produtos/unknown-product'),
    databaseEnvironment(),
  );
  expect(response.status).toBe(HttpStatusCode.NOT_FOUND);
  await expect(response.text()).resolves.toBe('not found');
});

test('builds the product sitemap from active D1 records', async () => {
  const response = await worker.fetch(getRequest('/sitemap.xml'), databaseEnvironment());
  const sitemap = await response.text();
  expect(response.status).toBe(HttpStatusCode.OK);
  expect(response.headers.get('Content-Type')).toContain('application/xml');
  expect(sitemap).toContain('/etiquetas</loc>');
  expect(sitemap).toContain('/etiquetas/kit-basico</loc>');
  expect(sitemap).toContain('/produtos/kit-festa-luxo-meninas');
});

test.each(['/api/products', '/api/products/tubete', '/produtos/tubete', '/sitemap.xml'])(
  'says that the product database is missing on %s',
  async (path) => {
    const response = await worker.fetch(
      getRequest(path),
      fakeEnvironment({ PARTY_PRODUCTS_OPEN: 'true' }),
    );
    expect(response.status).toBe(HttpStatusCode.SERVICE_DOWN);
  },
);

test('refuses a product address that cannot be read', async () => {
  const api = await worker.fetch(getRequest('/api/products/%E0%A4%A'), databaseEnvironment());
  expect(api.status).toBe(HttpStatusCode.BAD_REQUEST);
  const page = await worker.fetch(getRequest('/produtos/%E0%A4%A'), databaseEnvironment());
  expect(page.status).toBe(HttpStatusCode.NOT_FOUND);
});

test('serves the sitemap only to a GET request', async () => {
  const response = await worker.fetch(
    new Request(`${API_ORIGIN}/sitemap.xml`, { method: 'POST' }),
    databaseEnvironment(),
  );
  expect(response.status).toBe(HttpStatusCode.WRONG_METHOD);
});
