import type { IncomingMessage, ServerResponse } from 'node:http';
import { readdirSync, readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import type { DatabaseRow, StoreDatabase, WorkerEnvironment } from '#worker/shared.ts';
import { HttpStatusCode } from '#source/http-status-code.ts';
import worker from '#worker';
import { jsonResponse } from '#worker/shared.ts';

const MIGRATIONS_FOLDER = 'migrations';

export async function answerWithLocalApi(
  message: IncomingMessage,
  serverResponse?: ServerResponse,
): Promise<string> {
  const { method = 'GET', url = '/' } = message;
  if (serverResponse == null) {
    return url;
  }
  const hasBody = method !== 'GET' && method !== 'HEAD';
  const address = new URL(url, localOrigin(message));
  const request = new Request(address, { body: hasBody ? await bodyOf(message) : null, method });
  const response = await worker.fetch(request, localEnvironment());
  serverResponse.writeHead(response.status, Object.fromEntries(response.headers));
  serverResponse.end(await response.text());
  return url;
}

export function migratedDatabase(): StoreDatabase {
  const database = new DatabaseSync(':memory:');
  for (const fileName of readdirSync(MIGRATIONS_FOLDER).toSorted()) {
    database.exec(readFileSync(`${MIGRATIONS_FOLDER}/${fileName}`, 'utf8'));
  }
  return { prepare: (query) => statementOf(database, query, []) };
}

async function bodyOf(message: AsyncIterable<Uint8Array>): Promise<Uint8Array<ArrayBuffer>> {
  const chunks: Uint8Array[] = [];
  for await (const chunk of message) {
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

function localOrigin(message: IncomingMessage): string {
  const host = message.headers.host ?? 'localhost';
  return `http://${host}`;
}

function localEnvironment(): WorkerEnvironment {
  const database = migratedDatabase();
  return {
    ASSETS: { fetch: missing },
    COUPON_DATABASE: database,
    PRODUCT_DATABASE: database,
    SHIPPING_TOKEN_STORE: { get: () => ({ fetch: missing }), idFromName: (name) => name },
    STORE_DATA_DATABASE: database,
  };
}

function missing(): Promise<Response> {
  return Promise.resolve(jsonResponse({ error: 'not_found' }, HttpStatusCode.NOT_FOUND));
}

function statementOf(
  database: DatabaseSync,
  query: string,
  values: ReadonlyArray<number | string>,
): Statement {
  const rows = (): ReadonlyArray<DatabaseRow> => database.prepare(query).all(...values);
  return {
    all: () => Promise.resolve({ results: rows() }),
    bind: (...bound) => statementOf(database, query, bound),
    first: () => {
      const [row = null] = rows();
      return Promise.resolve(row);
    },
  };
}

type Statement = ReturnType<StoreDatabase['prepare']>;
