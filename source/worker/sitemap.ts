import type { ShopDatabase, WorkerEnvironment } from '#worker/shared';
import { HttpStatusCode } from '#source/http-status-code';
import { PRIVACY_PATH } from '#source/privacy-path';
import { schoolLabelPath } from '#source/school-label-path';

export const SITEMAP_PATH = '/sitemap.xml';

export async function labelSitemap(
  request: Request,
  environment: WorkerEnvironment,
): Promise<Response> {
  if (request.method !== 'GET') {
    return new Response(null, { status: HttpStatusCode.WRONG_METHOD });
  }
  const database = environment.STORE_DATA_DATABASE;
  if (database == null) {
    return new Response('Shop database unavailable', {
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
      status: HttpStatusCode.SERVICE_DOWN,
    });
  }
  const { origin } = new URL(request.url);
  const locations = ['/', ...(await schoolLabelPaths(database)), PRIVACY_PATH].map(
    (path) => `<url><loc>${new URL(path, origin).href}</loc></url>`,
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

async function schoolLabelPaths(database: ShopDatabase): Promise<ReadonlyArray<string>> {
  const labelsTable = await database
    .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'school_labels'")
    .first();
  if (labelsTable == null) {
    return [];
  }
  const { results } = await database
    .prepare('SELECT slug FROM school_labels WHERE is_active = 1 ORDER BY sort_order')
    .all();
  return results.map((row) => schoolLabelPath(encodeURIComponent(String(row.slug))));
}
