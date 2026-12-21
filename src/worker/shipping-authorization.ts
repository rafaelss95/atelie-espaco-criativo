import type { WorkerEnvironment } from '#worker/shared.ts';
import { HttpStatusCode } from '#source/http-status-code.ts';
import { melhorEnvioUrl, tokenStore } from '#worker/melhor-envio.ts';
import { jsonResponse } from '#worker/shared.ts';
import { requestToken } from '#worker/shipping-token.ts';

const OAUTH_AUTHORIZE_ENDPOINT = '/oauth/authorize';
const OAUTH_STATE_LIFETIME_IN_MILLISECONDS = 600_000;
const SHIPPING_SCOPE = 'shipping-calculate';

export async function beginAuthorization(
  request: Request,
  environment: WorkerEnvironment,
): Promise<Response> {
  if (request.method !== 'GET') {
    return jsonResponse({ error: 'method_not_allowed' }, HttpStatusCode.METHOD_NOT_ALLOWED);
  }
  const {
    MELHOR_ENVIO_CLIENT_ID: clientId = '',
    MELHOR_ENVIO_REDIRECT_URI: redirectUri = '',
    OWNER_EMAIL: ownerEmail = '',
  } = environment;
  const visitorEmail = request.headers.get('cf-access-authenticated-user-email');
  if (ownerEmail.length === 0 || visitorEmail !== ownerEmail) {
    return jsonResponse({ error: 'forbidden' }, HttpStatusCode.FORBIDDEN);
  }
  if (clientId.length === 0 || redirectUri.length === 0) {
    return jsonResponse({ error: 'oauth_not_configured' }, HttpStatusCode.SERVICE_UNAVAILABLE);
  }
  const state = crypto.randomUUID();
  await storeInTokenStore(environment, 'oauth-state', {
    expiresAt: Date.now() + OAUTH_STATE_LIFETIME_IN_MILLISECONDS,
    state,
  });
  const authorizationUrl = melhorEnvioUrl(OAUTH_AUTHORIZE_ENDPOINT, environment);
  authorizationUrl.search = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: SHIPPING_SCOPE,
    state,
  }).toString();
  return Response.redirect(authorizationUrl, HttpStatusCode.TEMPORARY_REDIRECT);
}

export async function completeAuthorization(
  request: Request,
  environment: WorkerEnvironment,
): Promise<Response> {
  if (request.method !== 'GET') {
    return jsonResponse({ error: 'method_not_allowed' }, HttpStatusCode.METHOD_NOT_ALLOWED);
  }
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code') ?? '';
  const state = searchParams.get('state') ?? '';
  if (code.length === 0 || state.length === 0) {
    return jsonResponse({ error: 'authorization_code_missing' }, HttpStatusCode.BAD_REQUEST);
  }
  const stateUrl = `https://token-store/oauth-state?state=${encodeURIComponent(state)}`;
  const stateResponse = await tokenStore(environment).fetch(
    new Request(stateUrl, { method: 'DELETE' }),
  );
  if (!stateResponse.ok) {
    return jsonResponse({ error: 'invalid_oauth_state' }, HttpStatusCode.BAD_REQUEST);
  }
  const token = await requestToken(environment, { code, grant_type: 'authorization_code' });
  if (token == null) {
    return jsonResponse({ error: 'oauth_token_exchange_failed' }, HttpStatusCode.BAD_GATEWAY);
  }
  await storeInTokenStore(environment, 'token', token);
  return Response.redirect(new URL('/', request.url), HttpStatusCode.TEMPORARY_REDIRECT);
}

async function storeInTokenStore(
  environment: WorkerEnvironment,
  name: string,
  value: unknown,
): Promise<void> {
  await tokenStore(environment).fetch(
    new Request(`https://token-store/${name}`, {
      body: JSON.stringify(value),
      headers: { 'Content-Type': 'application/json' },
      method: 'PUT',
    }),
  );
}
