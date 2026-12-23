export function cachedJsonResponse(body: unknown, status: number): Response {
  return Response.json(body, {
    headers: { 'Cache-Control': 'public, max-age=0, s-maxage=300, stale-while-revalidate=3600' },
    status,
  });
}

type AssetFetcher = { fetch: (request: Request) => Promise<Response> };

export type DatabaseRow = Record<string, unknown>;

type DatabaseRows = { results: ReadonlyArray<DatabaseRow> };

type DatabaseStatement = {
  all: () => Promise<DatabaseRows>;
  first: () => Promise<DatabaseRow | null>;
};

export type StoreDatabase = { prepare: (query: string) => DatabaseStatement };

export type WorkerEnvironment = { ASSETS: AssetFetcher; STORE_DATA_DATABASE?: StoreDatabase };
