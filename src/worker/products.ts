import type { ProductApiRecord, ProductRecord } from "#source/product-repository.ts";
import type { WorkerEnvironment } from "#worker/shared.ts";
import { HttpStatusCode } from "#source/http-status-code.ts";
import { jsonResponse, productJsonResponse } from "#worker/shared.ts";

type SitemapProductRow = { route_slug: string };

export const PRODUCTS_API_PATH = "/api/products";
export const CATEGORIES_API_PATH = "/api/categories";
export const FEEDBACKS_API_PATH = "/api/feedbacks";
export const PROMOTIONS_API_PATH = "/api/promotions";
export const SHIPPING_REGIONS_API_PATH = "/api/shipping-regions";
export const PRODUCT_PAGE_TEMPLATE_PATH = "/produtos/_modelo.html";
export const SITEMAP_PATH = "/sitemap.xml";

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/gu, (character) => {
    switch (character) {
      case "&": {
        return "&amp;";
      }
      case "<": {
        return "&lt;";
      }
      case ">": {
        return "&gt;";
      }
      case '"': {
        return "&quot;";
      }
      default: {
        return "&#39;";
      }
    }
  });
}

export function productDatabaseRecord(row: Record<string, unknown>): ProductApiRecord | null {
  try {
    const dimensions = JSON.parse(
      String(row.dimensions_json),
    ) as ProductRecord["dimensionsInCentimeters"];
    const images = JSON.parse(String(row.images_json)) as ProductRecord["images"];
    const pieceMix = row.piece_mix_json
      ? (JSON.parse(String(row.piece_mix_json)) as ProductRecord["pieceMix"])
      : null;
    if (
      !Array.isArray(images) ||
      typeof row.id !== "string" ||
      typeof row.route_slug !== "string"
    ) {
      return null;
    }
    return {
      categoryId: String(row.category_id),
      description: String(row.description),
      differential: String(row.differential),
      dimensionsInCentimeters: dimensions,
      finishing: String(row.finishing),
      id: row.id as ProductRecord["id"],
      images,
      includes: String(row.includes),
      isFeatured: Number(row.is_featured) === 1,
      pagePath: String(row.page_path),
      pieceMix,
      piecePriceInReais: Number(row.piece_price_in_reais),
      routeSlug: row.route_slug,
      title: String(row.title),
      weightInGramsPerPiece: Number(row.weight_in_grams_per_piece),
    };
  } catch {
    return null;
  }
}

export async function listProducts(
  request: Request,
  environment: WorkerEnvironment,
): Promise<Response> {
  if (request.method !== "GET") {
    return productJsonResponse({ error: "method_not_allowed" }, HttpStatusCode.METHOD_NOT_ALLOWED);
  }
  if (!environment.PRODUCT_DATABASE) {
    return productJsonResponse(
      { error: "product_database_unavailable" },
      HttpStatusCode.SERVICE_UNAVAILABLE,
    );
  }
  const result = await environment.PRODUCT_DATABASE.prepare(
    "SELECT id, route_slug, category_id, page_path, title, description, includes, finishing, differential, piece_price_in_reais, weight_in_grams_per_piece, dimensions_json, images_json, piece_mix_json, is_featured FROM products WHERE is_active = 1 ORDER BY sort_order, title",
  ).all<Record<string, unknown>>();
  const products = result.results.map(productDatabaseRecord).filter((product) => product !== null);
  return productJsonResponse({ products }, HttpStatusCode.OK);
}

export async function listStoreRecords(
  request: Request,
  environment: WorkerEnvironment,
  path: string,
): Promise<Response> {
  if (request.method !== "GET") {
    return productJsonResponse({ error: "method_not_allowed" }, HttpStatusCode.METHOD_NOT_ALLOWED);
  }
  if (!environment.STORE_DATA_DATABASE) {
    return productJsonResponse(
      { error: "store_data_database_unavailable" },
      HttpStatusCode.SERVICE_UNAVAILABLE,
    );
  }
  const statements = {
    [CATEGORIES_API_PATH]:
      "SELECT id, label FROM categories WHERE is_active = 1 ORDER BY sort_order, id",
    [FEEDBACKS_API_PATH]:
      "SELECT city, country_division AS countryDivision, name, product_name AS productName, quantity, rating, text FROM feedbacks WHERE is_active = 1 ORDER BY sort_order, id",
    [PROMOTIONS_API_PATH]:
      "SELECT id, ends_at AS endsAt, scope_kind AS scopeKind, scope_values_json AS scopeValuesJson, starts_at AS startsAt, type, value FROM promotion_rules WHERE is_active = 1 ORDER BY id",
    [SHIPPING_REGIONS_API_PATH]:
      "SELECT id, label, minimum_postal_code AS minimumPostalCode, maximum_postal_code AS maximumPostalCode FROM shipping_regions WHERE is_active = 1 ORDER BY sort_order, id",
  };
  const statement = statements[path as keyof typeof statements];
  const result =
    await environment.STORE_DATA_DATABASE.prepare(statement).all<Record<string, unknown>>();
  if (path === CATEGORIES_API_PATH) {
    return productJsonResponse({ categories: result.results }, HttpStatusCode.OK);
  }
  if (path === FEEDBACKS_API_PATH) {
    return productJsonResponse({ feedbacks: result.results }, HttpStatusCode.OK);
  }
  if (path === SHIPPING_REGIONS_API_PATH) {
    return productJsonResponse({ regions: result.results }, HttpStatusCode.OK);
  }
  const promotions = result.results.map((row) => {
    let values: string[] = [];
    try {
      const parsedValues: unknown = JSON.parse(String(row.scopeValuesJson ?? "[]"));
      if (Array.isArray(parsedValues) && parsedValues.every((value) => typeof value === "string")) {
        values = parsedValues;
      }
    } catch {
      values = [];
    }
    let scope: Record<string, unknown> = { kind: row.scopeKind };
    if (row.scopeKind === "allExcept" || row.scopeKind === "only") {
      scope = { kind: row.scopeKind, productIds: values };
    } else if (row.scopeKind === "categories") {
      scope = { categoryIds: values, kind: row.scopeKind };
    }
    return {
      endsAt: row.endsAt,
      id: row.id,
      scope,
      startsAt: row.startsAt,
      type: row.type,
      value: row.value,
    };
  });
  return productJsonResponse({ promotions }, HttpStatusCode.OK);
}

export async function productSitemap(
  request: Request,
  environment: WorkerEnvironment,
): Promise<Response> {
  if (request.method !== "GET") {
    return new Response(null, { status: HttpStatusCode.METHOD_NOT_ALLOWED });
  }
  if (!environment.PRODUCT_DATABASE) {
    return new Response("Product database unavailable", {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
      status: HttpStatusCode.SERVICE_UNAVAILABLE,
    });
  }
  const products = await environment.PRODUCT_DATABASE.prepare(
    "SELECT route_slug FROM products WHERE is_active = 1 ORDER BY sort_order, title",
  ).all<SitemapProductRow>();
  const origin = new URL(request.url).origin;
  const locations = products.results.map(
    (product) =>
      `<url><loc>${origin}/produtos/${encodeURIComponent(product.route_slug)}</loc></url>`,
  );
  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    `<url><loc>${origin}/</loc></url>`,
    `<url><loc>${origin}/catalogo</loc></url>`,
    ...locations,
    "</urlset>",
  ].join("");
  return new Response(body, {
    headers: {
      "Cache-Control": "public, max-age=0, s-maxage=300, stale-while-revalidate=3600",
      "Content-Type": "application/xml; charset=utf-8",
    },
    status: HttpStatusCode.OK,
  });
}

export async function productBySlug(
  request: Request,
  pathname: string,
  environment: WorkerEnvironment,
): Promise<Response> {
  if (request.method !== "GET") {
    return productJsonResponse({ error: "method_not_allowed" }, HttpStatusCode.METHOD_NOT_ALLOWED);
  }
  let routeSlug: string;
  try {
    routeSlug = decodeURIComponent(pathname.slice(PRODUCTS_API_PATH.length + 1));
  } catch {
    return productJsonResponse({ error: "invalid_product_path" }, HttpStatusCode.BAD_REQUEST);
  }
  if (!environment.PRODUCT_DATABASE) {
    return productJsonResponse(
      { error: "product_database_unavailable" },
      HttpStatusCode.SERVICE_UNAVAILABLE,
    );
  }
  const row = await environment.PRODUCT_DATABASE.prepare(
    "SELECT id, route_slug, category_id, page_path, title, description, includes, finishing, differential, piece_price_in_reais, weight_in_grams_per_piece, dimensions_json, images_json, piece_mix_json, is_featured FROM products WHERE route_slug = ? AND is_active = 1",
  )
    .bind(routeSlug)
    .first<Record<string, unknown>>();
  const product = row ? productDatabaseRecord(row) : null;
  if (!product) {
    return productJsonResponse({ error: "product_not_found" }, HttpStatusCode.NOT_FOUND);
  }
  return productJsonResponse({ product }, HttpStatusCode.OK);
}

export async function productPage(
  request: Request,
  pathname: string,
  environment: WorkerEnvironment,
): Promise<Response> {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return environment.ASSETS.fetch(request);
  }
  let routeSlug: string;
  try {
    routeSlug = decodeURIComponent(pathname.slice("/produtos/".length));
  } catch {
    return unmatchedProductPageResponse(request, environment);
  }
  if (!routeSlug || routeSlug === "_modelo") {
    return environment.ASSETS.fetch(request);
  }
  if (!environment.PRODUCT_DATABASE) {
    return jsonResponse(
      { error: "product_database_unavailable" },
      HttpStatusCode.SERVICE_UNAVAILABLE,
    );
  }
  const row = await environment.PRODUCT_DATABASE.prepare(
    "SELECT id, route_slug, category_id, page_path, title, description, includes, finishing, differential, piece_price_in_reais, weight_in_grams_per_piece, dimensions_json, images_json, piece_mix_json, is_featured FROM products WHERE route_slug = ? AND is_active = 1",
  )
    .bind(routeSlug)
    .first<Record<string, unknown>>();
  if (!row) {
    return unmatchedProductPageResponse(request, environment);
  }
  const templateUrl = new URL(PRODUCT_PAGE_TEMPLATE_PATH, request.url);
  const templateResponse = await environment.ASSETS.fetch(new Request(templateUrl, request));
  if (!templateResponse.ok) {
    return templateResponse;
  }
  const product = productDatabaseRecord(row);
  if (!product) {
    return unmatchedProductPageResponse(request, environment);
  }
  const html = await templateResponse.text();
  const safeTitle = escapeHtml(product.title);
  const safeDescription = escapeHtml(product.description);
  const safeCanonical = escapeHtml(new URL(product.pagePath, request.url).href);
  const safeImage = escapeHtml(
    new URL(product.images[0]?.src || "/assets/open-graph.png", request.url).href,
  );
  const renderedHtml = html
    .replace('data-product-route-slug=""', `data-product-route-slug="${escapeHtml(routeSlug)}"`)
    .replace(/<title>[^<]*<\/title>/u, `<title>${safeTitle} | Ateliê Espaço Criativo</title>`)
    .replace(/(<meta content=")[^"]*(" name="description"\s*\/?>)/u, `$1${safeDescription}$2`)
    .replace(/(<link href=")[^"]*(" rel="canonical"\s*\/?>)/u, `$1${safeCanonical}$2`)
    .replace(/(<meta content=")[^"]*(" property="og:title"\s*\/?>)/u, `$1${safeTitle}$2`)
    .replace(
      /(<meta content=")[^"]*(" property="og:description"\s*\/?>)/u,
      `$1${safeDescription}$2`,
    )
    .replace(/(<meta content=")[^"]*(" property="og:url"\s*\/?>)/u, `$1${safeCanonical}$2`)
    .replace(/(<meta content=")[^"]*(" property="og:image"\s*\/?>)/u, `$1${safeImage}$2`)
    .replace(/(<meta content=")[^"]*(" name="twitter:title"\s*\/?>)/u, `$1${safeTitle}$2`)
    .replace(
      /(<meta content=")[^"]*(" name="twitter:description"\s*\/?>)/u,
      `$1${safeDescription}$2`,
    )
    .replace(/(<meta content=")[^"]*(" name="twitter:image"\s*\/?>)/u, `$1${safeImage}$2`);
  const indexedHtml = renderedHtml.replace(/<meta content="noindex" name="robots"\s*\/?>/u, "");
  const responseHeaders = new Headers(templateResponse.headers);
  responseHeaders.delete("Content-Encoding");
  responseHeaders.delete("Content-Length");
  responseHeaders.delete("ETag");
  responseHeaders.set(
    "Cache-Control",
    "public, max-age=0, s-maxage=300, stale-while-revalidate=3600",
  );
  return new Response(indexedHtml, { headers: responseHeaders, status: templateResponse.status });
}

export async function unmatchedProductPageResponse(
  request: Request,
  environment: WorkerEnvironment,
): Promise<Response> {
  const assetResponse = await environment.ASSETS.fetch(
    new Request(new URL("/404.html", request.url)),
  );
  return new Response(assetResponse.body, {
    headers: assetResponse.headers,
    status: HttpStatusCode.NOT_FOUND,
  });
}
