import { defineMiddleware } from 'astro:middleware';

const LATE_MODULE_SCRIPT = '<script fetchpriority="low" type="module" src=';
const MODULE_SCRIPT = '<script type="module" src=';
export const onRequest = defineMiddleware(async (_context, next) => {
  const response = await next();
  if (response.headers.get('Content-Type')?.startsWith('text/html') !== true) {
    return response;
  }
  const page = await response.text();
  return new Response(page.replaceAll(MODULE_SCRIPT, LATE_MODULE_SCRIPT), response);
});
