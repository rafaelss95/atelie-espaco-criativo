import { expect, test, vi } from "vitest";
import type { WorkerEnvironment } from "#worker";
import { HttpStatusCode } from "#source/http-status-code.ts";
import worker from "#worker";

type CouponDatabase = {
  prepare: (query: string) => CouponStatement;
};

type CouponRecord = {
  code: string;
  discountPercentage: number;
};

type CouponStatement = {
  bind: (code: string) => CouponStatementResult;
};

type CouponStatementResult = {
  first: () => Promise<CouponRecord>;
};

const workerEnvironment = {} as WorkerEnvironment;

test("serves valid and unknown coupons through the backend route", async () => {
  const validResponse = await worker.fetch(
    new Request("https://atelie.test/api/coupons", {
      body: JSON.stringify({ code: " bem-vindo " }),
      method: "POST",
    }),
    workerEnvironment,
  );
  expect(validResponse.status).toBe(HttpStatusCode.OK);
  await expect(validResponse.json()).resolves.toEqual({
    coupon: { code: "BEMVINDO", discountPercentage: 5 },
  });
  const unknownResponse = await worker.fetch(
    new Request("https://atelie.test/api/coupons", {
      body: JSON.stringify({ code: "NOTFOUND" }),
      method: "POST",
    }),
    workerEnvironment,
  );
  expect(unknownResponse.status).toBe(HttpStatusCode.OK);
  await expect(unknownResponse.json()).resolves.toEqual({ coupon: null });
});

test("looks up coupon records in D1 when the database binding is present", async () => {
  const first = vi
    .fn<CouponStatementResult["first"]>()
    .mockResolvedValue({ code: "BEMVINDO", discountPercentage: 5 });
  const bind = vi.fn<CouponStatement["bind"]>().mockReturnValue({ first });
  const prepare = vi.fn<CouponDatabase["prepare"]>().mockReturnValue({ bind });
  const environment = { ...workerEnvironment, COUPON_DATABASE: { prepare } } as WorkerEnvironment;
  const response = await worker.fetch(
    new Request("https://atelie.test/api/coupons", {
      body: JSON.stringify({ code: "bemvindo" }),
      method: "POST",
    }),
    environment,
  );
  expect(prepare).toHaveBeenCalledWith(
    "SELECT code, discount_percentage AS discountPercentage FROM coupons WHERE code = ? AND is_active = 1",
  );
  expect(bind).toHaveBeenCalledWith("BEMVINDO");
  expect(response.status).toBe(HttpStatusCode.OK);
  await expect(response.json()).resolves.toEqual({
    coupon: { code: "BEMVINDO", discountPercentage: 5 },
  });
});

test("validates coupon lookup methods and payloads", async () => {
  const methodResponse = await worker.fetch(
    new Request("https://atelie.test/api/coupons"),
    workerEnvironment,
  );
  expect(methodResponse.status).toBe(HttpStatusCode.METHOD_NOT_ALLOWED);
  const malformedResponse = await worker.fetch(
    new Request("https://atelie.test/api/coupons", { body: "{", method: "POST" }),
    workerEnvironment,
  );
  expect(malformedResponse.status).toBe(HttpStatusCode.BAD_REQUEST);
  const invalidPayloadResponse = await worker.fetch(
    new Request("https://atelie.test/api/coupons", {
      body: JSON.stringify({ code: 12 }),
      method: "POST",
    }),
    workerEnvironment,
  );
  expect(invalidPayloadResponse.status).toBe(HttpStatusCode.BAD_REQUEST);
});
