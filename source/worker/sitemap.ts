import type { StoreDatabase, WorkerEnvironment } from '#worker/shared.ts';
import { HttpStatusCode } from '#source/http-status-code.ts';
import { SCHOOL_LABELS_PATH } from '#source/school-label-path.ts';
import { partyProductsAreOpen } from '#worker/party-products.ts';

export const SITEMAP_PATH = '/sitemap.xml';

export async function productSitemap(
  request: Request,
  environment: WorkerEnvironment,
): Promise<Response> {
  if (request.method !== 'GET') {
    return new Response(null, { status: HttpStatusCode.WRONG_METHOD });
  }
  const isOpen = partyProductsAreOpen(environment);
  if (isOpen && environment.PRODUCT_DATABASE == null) {
    return new Response('Product database unavailable', {
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
      status: HttpStatusCode.SERVICE_DOWN,
    });
  }
  const { origin } = new URL(request.url);
  const partyPaths =
    isOpen && environment.PRODUCT_DATABASE != null
      ? await partyPagePaths(environment.PRODUCT_DATABASE)
      : [];
  const locations = ['/', SCHOOL_LABELS_PATH, ...partyPaths].map(
    (path) => `<url><loc>${origin}${path}</loc></url>`,
  );
  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...locations,
    '</urlset>',
  ].join('');
  return new Response(body, {
    headers: {
      'Cache-Control': 'public, max-age=0, s-maxage=300, stale-while-revalidate=3600',
      'Content-Type': 'application/xml; charset=utf-8',
    },
    status: HttpStatusCode.OK,
  });
}

async function partyPagePaths(database: StoreDatabase): Promise<ReadonlyArray<string>> {
  const { results } = await database
    .prepare('SELECT route_slug FROM products WHERE is_active = 1 ORDER BY sort_order, title')
    .all();
  const productPaths = results.map(
    (row) => `/produtos/${encodeURIComponent(String(row.route_slug))}`,
  );
  return ['/catalogo', ...productPaths];
}
