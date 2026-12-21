import type { DurableObjectStub, WorkerEnvironment } from '#worker/shared.ts';

export const MELHOR_ENVIO_USER_AGENT = 'Atelie Espaco Criativo (milenefontes2001@icloud.com)';

const PRODUCTION_BASE_URL = 'https://melhorenvio.com.br';
const TOKEN_STORE_NAME = 'melhor-envio';

export function melhorEnvioUrl(path: string, environment: WorkerEnvironment): URL {
  return new URL(path, environment.MELHOR_ENVIO_BASE_URL ?? PRODUCTION_BASE_URL);
}

export function tokenStore(environment: WorkerEnvironment): DurableObjectStub {
  const { SHIPPING_TOKEN_STORE: namespace } = environment;
  return namespace.get(namespace.idFromName(TOKEN_STORE_NAME));
}
