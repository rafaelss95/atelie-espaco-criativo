import type { DurableObjectState, WorkerEnvironment } from '#worker/shared.ts';
import { hasNumbers, hasTexts, isPayload } from '#source/api-payload.ts';
import { HttpStatusCode } from '#source/http-status-code.ts';
import { MELHOR_ENVIO_USER_AGENT, melhorEnvioUrl } from '#worker/melhor-envio.ts';
import { jsonResponse } from '#worker/shared.ts';

const MILLISECONDS_PER_SECOND = 1000;
const OAUTH_STATE_STORAGE_KEY = 'oauth-state';
const OAUTH_TOKEN_ENDPOINT = '/oauth/token';
const TOKEN_REFRESH_EARLY_IN_MILLISECONDS = 300_000;
const TOKEN_STORAGE_KEY = 'oauth-token';

export class ShippingTokenStore {
  private readonly environment: WorkerEnvironment;
  private refreshPromise: Promise<MelhorEnvioToken | null> | null = null;
  private readonly state: DurableObjectState;

  constructor(state: DurableObjectState, environment: WorkerEnvironment) {
    this.state = state;
    this.environment = environment;
  }

  async fetch(request: Request): Promise<Response> {
    const response = await this.answer(request);
    return response ?? jsonResponse({ error: 'not_found' }, HttpStatusCode.NOT_FOUND);
  }

  private answer(request: Request): Promise<Response> | null {
    const url = new URL(request.url);
    switch (`${request.method} ${url.pathname}`) {
      case 'DELETE /oauth-state':
        return this.consumeOAuthState(url.searchParams.get('state'));
      case 'POST /token/valid':
        return this.readValidToken();
      case 'PUT /oauth-state':
        return this.storeValue(OAUTH_STATE_STORAGE_KEY, request);
      case 'PUT /token':
        return this.storeValue(TOKEN_STORAGE_KEY, request);
    }
    return null;
  }

  private async consumeOAuthState(state: string | null): Promise<Response> {
    const stored = await this.state.storage.get(OAUTH_STATE_STORAGE_KEY);
    await this.state.storage.delete(OAUTH_STATE_STORAGE_KEY);
    return isOAuthState(stored) && stored.state === state && stored.expiresAt > Date.now()
      ? jsonResponse({ valid: true }, HttpStatusCode.OK)
      : jsonResponse({ error: 'invalid_oauth_state' }, HttpStatusCode.BAD_REQUEST);
  }

  private async performTokenRefresh(token: MelhorEnvioToken): Promise<MelhorEnvioToken | null> {
    const refreshed = await requestToken(this.environment, {
      grant_type: 'refresh_token',
      refresh_token: token.refreshToken,
    });
    if (refreshed != null) {
      await this.state.storage.put(TOKEN_STORAGE_KEY, refreshed);
    }
    return refreshed;
  }

  private async readValidToken(): Promise<Response> {
    const token = await this.state.storage.get(TOKEN_STORAGE_KEY);
    if (!isMelhorEnvioToken(token)) {
      return jsonResponse({ error: 'token_missing' }, HttpStatusCode.NOT_FOUND);
    }
    if (token.expiresAt > Date.now() + TOKEN_REFRESH_EARLY_IN_MILLISECONDS) {
      return jsonResponse(token, HttpStatusCode.OK);
    }
    this.refreshPromise ??= this.performTokenRefresh(token);
    const refreshed = await this.refreshPromise;
    this.refreshPromise = null;
    return refreshed == null
      ? jsonResponse({ error: 'token_refresh_failed' }, HttpStatusCode.UNAUTHORIZED)
      : jsonResponse(refreshed, HttpStatusCode.OK);
  }

  private async storeValue(key: string, request: Request): Promise<Response> {
    const value: unknown = await request.json();
    await this.state.storage.put(key, value);
    return jsonResponse({ stored: true }, HttpStatusCode.OK);
  }
}

export function isMelhorEnvioToken(value: unknown): value is MelhorEnvioToken {
  return (
    isPayload(value) &&
    hasTexts(value, ['accessToken', 'refreshToken']) &&
    hasNumbers(value, ['expiresAt'])
  );
}

export async function requestToken(
  environment: WorkerEnvironment,
  grant: Readonly<Record<string, string>>,
): Promise<MelhorEnvioToken | null> {
  const {
    MELHOR_ENVIO_CLIENT_ID: clientId = '',
    MELHOR_ENVIO_CLIENT_SECRET: clientSecret = '',
    MELHOR_ENVIO_REDIRECT_URI: redirectUri = '',
  } = environment;
  if ([clientId, clientSecret, redirectUri].includes('')) {
    return null;
  }
  const response = await fetch(melhorEnvioUrl(OAUTH_TOKEN_ENDPOINT, environment), {
    body: new URLSearchParams({
      ...grant,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
    }),
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/x-www-form-urlencoded',
      'User-Agent': MELHOR_ENVIO_USER_AGENT,
    },
    method: 'POST',
  });
  return response.ok ? tokenFrom(await response.json()) : null;
}

function isOAuthState(value: unknown): value is OAuthState {
  return isPayload(value) && hasTexts(value, ['state']) && hasNumbers(value, ['expiresAt']);
}

function tokenFrom(payload: unknown): MelhorEnvioToken | null {
  if (!isPayload(payload)) {
    return null;
  }
  const {
    access_token: accessToken,
    expires_in: lifetimeInSeconds,
    refresh_token: refreshToken,
  } = payload;
  if (
    typeof accessToken !== 'string' ||
    typeof refreshToken !== 'string' ||
    typeof lifetimeInSeconds !== 'number' ||
    [accessToken, refreshToken].includes('')
  ) {
    return null;
  }
  return {
    accessToken,
    expiresAt: Date.now() + lifetimeInSeconds * MILLISECONDS_PER_SECOND,
    refreshToken,
  };
}

export type MelhorEnvioToken = { accessToken: string; expiresAt: number; refreshToken: string };

type OAuthState = { expiresAt: number; state: string };
