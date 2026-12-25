import type { WorkerEnvironment } from '#worker/shared';
import { HttpStatusCode } from '#source/http-status-code';
import { schoolLabelPath } from '#source/school-label-path';

const FILE_NAME_PATTERN = /\.(?!html$)[^./]+$/u;
const FORMER_LABEL_PATTERN = /^\/etiquetas\/(?<slug>[^/]+)$/u;
const MISSING_STATUS: number = HttpStatusCode.NOT_FOUND;

export async function assetOrHome(
  request: Request,
  environment: WorkerEnvironment,
): Promise<Response> {
  const response = await environment.ASSETS.fetch(request);
  if (response.status !== MISSING_STATUS) {
    return response;
  }
  return isPageRequest(request) ? redirectToPage(request) : missingFile();
}

function missingFile(): Response {
  return new Response(null, {
    headers: { 'Cache-Control': 'no-store' },
    status: HttpStatusCode.NOT_FOUND,
  });
}

function redirectToPage({ url }: Request): Response {
  const address = new URL(url);
  const slug = FORMER_LABEL_PATTERN.exec(address.pathname)?.groups?.slug;
  if (slug == null) {
    return Response.redirect(new URL('/', url).href, HttpStatusCode.TEMPORARY_REDIRECT);
  }
  address.pathname = schoolLabelPath(slug);
  return Response.redirect(address.href, HttpStatusCode.PERMANENT_REDIRECT);
}

function isPageRequest({ method, url }: Request): boolean {
  const { pathname } = new URL(url);
  return (
    ['GET', 'HEAD'].includes(method) &&
    !pathname.startsWith('/api/') &&
    !FILE_NAME_PATTERN.test(pathname)
  );
}
