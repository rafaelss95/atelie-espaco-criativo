import type { WorkerEnvironment } from '#worker/shared.ts';
import { HttpStatusCode } from '#source/http-status-code.ts';

const FILE_NAME_PATTERN = /\.(?!html$)[^./]+$/u;
const MISSING_STATUS: number = HttpStatusCode.NOT_FOUND;

export async function assetOrHome(
  request: Request,
  environment: WorkerEnvironment,
): Promise<Response> {
  const response = await environment.ASSETS.fetch(request);
  return response.status === MISSING_STATUS && isPageRequest(request)
    ? redirectToHome(request)
    : response;
}

function redirectToHome(request: Request): Response {
  return Response.redirect(new URL('/', request.url).href, HttpStatusCode.TEMPORARY_REDIRECT);
}

function isPageRequest({ method, url }: Request): boolean {
  const { pathname } = new URL(url);
  return (
    ['GET', 'HEAD'].includes(method) &&
    !pathname.startsWith('/api/') &&
    !FILE_NAME_PATTERN.test(pathname)
  );
}
