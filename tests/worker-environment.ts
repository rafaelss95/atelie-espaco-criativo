import type { WorkerEnvironment } from '#worker';
import type { DatabaseRow, DurableObjectState, StoreDatabase } from '#worker/shared.ts';
import { ShippingTokenStore } from '#worker';

export const API_ORIGIN = 'https://atelie.test';

export function fakeDatabase(rowsFor: RowsFor): StoreDatabase {
  const statementFor = (query: string, values: ReadonlyArray<number | string>): Statement => ({
    all: () => Promise.resolve({ results: rowsFor(query, values) }),
    bind: (...bound) => statementFor(query, bound),
    first: () => {
      const [row = null] = rowsFor(query, values);
      return Promise.resolve(row);
    },
  });
  return { prepare: (query) => statementFor(query, []) };
}

export function fakeEnvironment(bindings: Partial<WorkerEnvironment> = {}): WorkerEnvironment {
  const state = fakeState();
  const environment: WorkerEnvironment = {
    ASSETS: { fetch: () => Promise.resolve(new Response('asset')) },
    SHIPPING_TOKEN_STORE: {
      get: () => new ShippingTokenStore(state, environment),
      idFromName: (name) => name,
    },
    ...bindings,
  };
  return environment;
}

export function getRequest(path: string): Request {
  return new Request(`${API_ORIGIN}${path}`);
}

export function postRequest(path: string, body: unknown): Request {
  return new Request(`${API_ORIGIN}${path}`, { body: JSON.stringify(body), method: 'POST' });
}

function fakeState(): DurableObjectState {
  const values = new Map<string, unknown>();
  return {
    storage: {
      delete: (key) => Promise.resolve(values.delete(key)),
      get: (key) => Promise.resolve(values.get(key)),
      put: async (key, value) => {
        values.set(key, value);
        await Promise.resolve();
      },
    },
  };
}

type RowsFor = (
  query: string,
  values: ReadonlyArray<number | string>,
) => ReadonlyArray<DatabaseRow>;

type Statement = ReturnType<StoreDatabase['prepare']>;
