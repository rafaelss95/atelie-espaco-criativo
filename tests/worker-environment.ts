import type { WorkerEnvironment } from '#worker';
import type { DatabaseRow, StoreDatabase } from '#worker/shared.ts';

export const API_ORIGIN = 'https://atelie.test';

export function fakeDatabase(rowsFor: RowsFor): StoreDatabase {
  return {
    prepare: (query) => ({
      all: () => Promise.resolve({ results: rowsFor(query) }),
      first: () => {
        const [row = null] = rowsFor(query);
        return Promise.resolve(row);
      },
    }),
  };
}

export function fakeEnvironment(bindings: Partial<WorkerEnvironment> = {}): WorkerEnvironment {
  return { ASSETS: { fetch: () => Promise.resolve(new Response('asset')) }, ...bindings };
}

export function getRequest(path: string): Request {
  return new Request(`${API_ORIGIN}${path}`);
}

export function postRequest(path: string, body: unknown): Request {
  return new Request(`${API_ORIGIN}${path}`, { body: JSON.stringify(body), method: 'POST' });
}

type RowsFor = (query: string) => ReadonlyArray<DatabaseRow>;
