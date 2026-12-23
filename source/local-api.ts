import type { IncomingMessage, ServerResponse } from 'node:http';
import { readdirSync, readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import type { StoreDatabase, WorkerEnvironment } from '#worker/shared.ts';
import { HttpStatusCode } from '#source/http-status-code.ts';
import worker from '#worker';

const MIGRATIONS_FOLDER = 'migrations';

export async function answerWithLocalApi(
  message: IncomingMessage,
  serverResponse?: ServerResponse,
): Promise<string> {
  const { method = 'GET', url = '/' } = message;
  if (serverResponse == null) {
    return url;
  }
  const address = new URL(url, localOrigin(message));
  const request = new Request(address, { method });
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
  return {
    prepare: (query) => ({
      all: () => Promise.resolve({ results: database.prepare(query).all() }),
      first: () => Promise.resolve(database.prepare(query).get() ?? null),
    }),
  };
}

function localOrigin(message: IncomingMessage): string {
  const host = message.headers.host ?? 'localhost';
  return `http://${host}`;
}

function localEnvironment(): WorkerEnvironment {
  return { ASSETS: { fetch: missing }, STORE_DATA_DATABASE: migratedDatabase() };
}

function missing(): Promise<Response> {
  return Promise.resolve(new Response(null, { status: HttpStatusCode.NOT_FOUND }));
}
