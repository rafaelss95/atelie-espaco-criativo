import { expect, test } from "vitest";
import type { WorkerEnvironment } from "#worker";
import worker from "#worker";

const API_ORIGIN = "https://atelie.test";
const HTTP_OK = 200;
const STORE_DATA_ERROR_STATUS = 503;
const FEEDBACK_ROWS = [
  {
    city: "Aracaju",
    countryDivision: "SE",
    name: "Client",
    productName: "Box",
    quantity: 12,
    rating: 5,
    text: "Great.",
  },
];
const CATEGORY_ROWS = [{ id: "aniversario", label: "Birthday" }];
const PROMOTION_ROWS = [
  {
    endsAt: null,
    id: "promo",
    scopeKind: "all",
    scopeValuesJson: "[]",
    startsAt: null,
    type: "percentage",
    value: 5,
  },
];
const SHIPPING_REGION_ROWS = [
  { id: "SP", label: "São Paulo", maximumPostalCode: 19_999_999, minimumPostalCode: 1_000_000 },
];

function workerEnvironment(): WorkerEnvironment {
  return {
    ASSETS: { fetch: async () => new Response() },
    SHIPPING_TOKEN_STORE: {
      get: () => ({ fetch: async () => new Response() }),
      idFromName: (name: string) => name,
    },
    STORE_DATA_DATABASE: {
      prepare(query: string) {
        let results: readonly unknown[] = PROMOTION_ROWS;
        if (query.includes("FROM categories")) {
          results = CATEGORY_ROWS;
        } else if (query.includes("FROM feedbacks")) {
          results = FEEDBACK_ROWS;
        } else if (query.includes("FROM shipping_regions")) {
          results = SHIPPING_REGION_ROWS;
        }
        return { all: async <Value>() => ({ results: results as Value[] }) };
      },
    },
  } as unknown as WorkerEnvironment;
}

test("returns feedback, categories, and promotion records from D1", async () => {
  const responses: [string, string, unknown][] = [
    ["/api/feedbacks", "feedbacks", FEEDBACK_ROWS],
    ["/api/categories", "categories", CATEGORY_ROWS],
    [
      "/api/promotions",
      "promotions",
      [
        {
          endsAt: null,
          id: "promo",
          scope: { kind: "all" },
          startsAt: null,
          type: "percentage",
          value: 5,
        },
      ],
    ],
    ["/api/shipping-regions", "regions", SHIPPING_REGION_ROWS],
  ];
  for (const [path, property, expected] of responses) {
    const response = await worker.fetch(new Request(`${API_ORIGIN}${path}`), workerEnvironment());
    expect(response.status).toBe(HTTP_OK);
    await expect(response.json()).resolves.toHaveProperty(property, expected);
  }
});

test("returns a service error when the store data database is unavailable", async () => {
  const environment = workerEnvironment();
  Reflect.deleteProperty(environment, "STORE_DATA_DATABASE");
  const response = await worker.fetch(new Request(`${API_ORIGIN}/api/feedbacks`), environment);
  expect(response.status).toBe(STORE_DATA_ERROR_STATUS);
});
