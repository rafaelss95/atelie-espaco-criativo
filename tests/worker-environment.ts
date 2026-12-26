import type { DatabaseRow, ShopDatabase, WorkerEnvironment } from '#worker/shared';

export const API_ORIGIN = 'https://atelie.test';

export function fakeDatabase(rows: ReadonlyArray<DatabaseRow>): ShopDatabase {
  return {
    prepare: () => ({
      all: () => Promise.resolve({ results: rows }),
      first: () => Promise.resolve(rows.at(0) ?? null),
    }),
  };
}

export function fakeEnvironment(bindings: Partial<WorkerEnvironment> = {}): WorkerEnvironment {
  return { ASSETS: { fetch: () => Promise.resolve(new Response('asset')) }, ...bindings };
}

export function getRequest(path: string): Request {
  return new Request(`${API_ORIGIN}${path}`);
}

export function postRequest(path: string): Request {
  return new Request(`${API_ORIGIN}${path}`, { method: 'POST' });
}
