import type { ProductApiRecord } from '#source/product-repository.ts';
import type { WorkerEnvironment } from '#worker/shared.ts';
import { HttpStatusCode } from '#source/http-status-code.ts';
import { productDatabaseRecord } from '#worker/product-row.ts';
import { findProductRow } from '#worker/products.ts';
import { decodedPath, jsonResponse } from '#worker/shared.ts';

const MISSING_PAGE_PATH = '/404';
export const PRODUCT_PAGES_PATH = '/produtos/';
const htmlEntityByCharacter: ReadonlyMap<string, string> = new Map([
  ['"', '&quot;'],
  ['&', '&amp;'],
  ["'", '&#39;'],
  ['<', '&lt;'],
  ['>', '&gt;'],
]);
const TEMPLATE_PATH = '/produtos/_modelo';
const TEMPLATE_SLUG = '_modelo';

export async function productPage(
  request: Request,
  pathname: string,
  environment: WorkerEnvironment,
): Promise<Response> {
  const routeSlug = decodedPath(pathname.slice(PRODUCT_PAGES_PATH.length));
  if (routeSlug == null) {
    return missingProductPage(request, environment);
  }
  const isPageRequest = ['GET', 'HEAD'].includes(request.method);
  if (!isPageRequest || ['', TEMPLATE_SLUG].includes(routeSlug)) {
    return environment.ASSETS.fetch(request);
  }
  if (environment.PRODUCT_DATABASE == null) {
    return jsonResponse({ error: 'product_database_unavailable' }, HttpStatusCode.SERVICE_DOWN);
  }
  const row = await findProductRow(environment.PRODUCT_DATABASE, routeSlug);
  const product = row == null ? null : productDatabaseRecord(row);
  return product == null
    ? missingProductPage(request, environment)
    : filledTemplate(request, product, environment);
}

function escapeHtml(value: string): string {
  return value.replaceAll(
    /[&<>"']/gu,
    (character) => htmlEntityByCharacter.get(character) ?? character,
  );
}

async function filledTemplate(
  request: Request,
  product: ProductApiRecord,
  environment: WorkerEnvironment,
): Promise<Response> {
  const template = await environment.ASSETS.fetch(
    new Request(new URL(TEMPLATE_PATH, request.url), request),
  );
  if (!template.ok) {
    return template;
  }
  const headers = new Headers(template.headers);
  for (const name of ['Content-Encoding', 'Content-Length', 'ETag']) {
    headers.delete(name);
  }
  headers.set('Cache-Control', 'public, max-age=0, s-maxage=300, stale-while-revalidate=3600');
  const html = withProductMetadata(await template.text(), product, request.url);
  return new Response(html, { headers, status: template.status });
}

async function missingProductPage(
  request: Request,
  environment: WorkerEnvironment,
): Promise<Response> {
  const page = await environment.ASSETS.fetch(new Request(new URL(MISSING_PAGE_PATH, request.url)));
  return new Response(page.body, { headers: page.headers, status: HttpStatusCode.NOT_FOUND });
}

function withMetaContent(html: string, attribute: string, content: string): string {
  const pattern = new RegExp(`(<meta content=")[^"]*(" ${attribute}\\s*/?>)`, 'u');
  return html.replace(
    pattern,
    (_match, before: string, after: string) => `${before}${content}${after}`,
  );
}

function withProductMetadata(html: string, product: ProductApiRecord, address: string): string {
  const [image] = product.images;
  const canonical = escapeHtml(new URL(product.pagePath, address).href);
  const description = escapeHtml(product.description);
  const imageAddress = escapeHtml(new URL(image?.src ?? '/assets/open-graph.png', address).href);
  const title = escapeHtml(product.title);
  const contentByAttribute = {
    'name="description"': description,
    'name="twitter:description"': description,
    'name="twitter:image"': imageAddress,
    'name="twitter:title"': title,
    'property="og:description"': description,
    'property="og:image"': imageAddress,
    'property="og:title"': title,
    'property="og:url"': canonical,
  };
  const page = html
    .replace(
      'data-product-route-slug=""',
      () => `data-product-route-slug="${escapeHtml(product.routeSlug)}"`,
    )
    .replace(/<title>[^<]*<\/title>/u, () => `<title>${title} | Ateliê Espaço Criativo</title>`)
    .replace(
      /(?<before><link href=")[^"]*(?<after>" rel="canonical"\s*\/?>)/u,
      (_match, before: string, after: string) => `${before}${canonical}${after}`,
    )
    .replace(/<meta content="noindex" name="robots"\s*\/?>/u, '');
  return Object.entries(contentByAttribute).reduce(
    (accumulator, [attribute, content]) => withMetaContent(accumulator, attribute, content),
    page,
  );
}
