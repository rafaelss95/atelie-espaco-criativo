import { expect, test, vi } from 'vitest';
import { HttpStatusCode } from '#source/http-status-code.ts';
import {
  API_ORIGIN,
  fakeDatabase,
  fakeEnvironment,
  getRequest,
  postRequest,
} from '#tests/worker-environment.ts';
import worker from '#worker';

const COUPON_ROW = { code: 'BEMVINDO', discountPercentage: 5 };
const COUPONS_PATH = '/api/coupons';
const INVALID_CODE = 12;

test('does not return coupons when the database binding is missing', async () => {
  const response = await worker.fetch(
    postRequest(COUPONS_PATH, { code: ' bem-vindo ' }),
    fakeEnvironment(),
  );
  expect(response.status).toBe(HttpStatusCode.OK);
  await expect(response.json()).resolves.toStrictEqual({ coupon: null });
});

test('looks up coupon records in D1 when the database binding is present', async () => {
  const rowsFor = vi.fn<Parameters<typeof fakeDatabase>[0]>().mockReturnValue([COUPON_ROW]);
  const response = await worker.fetch(
    postRequest(COUPONS_PATH, { code: 'bemvindo' }),
    fakeEnvironment({ COUPON_DATABASE: fakeDatabase(rowsFor) }),
  );
  expect(rowsFor).toHaveBeenCalledWith(
    'SELECT code, discount_percentage AS discountPercentage FROM coupons WHERE code = ? AND is_active = 1',
    ['BEMVINDO'],
  );
  expect(response.status).toBe(HttpStatusCode.OK);
  await expect(response.json()).resolves.toStrictEqual({ coupon: COUPON_ROW });
});

test('refuses a coupon lookup with another method or a broken body', async () => {
  const environment = fakeEnvironment();
  const broken = new Request(`${API_ORIGIN}${COUPONS_PATH}`, { body: '{', method: 'POST' });
  const invalid = postRequest(COUPONS_PATH, { code: INVALID_CODE });
  const methodResponse = await worker.fetch(getRequest(COUPONS_PATH), environment);
  const brokenResponse = await worker.fetch(broken, environment);
  const invalidResponse = await worker.fetch(invalid, environment);
  expect(methodResponse.status).toBe(HttpStatusCode.METHOD_NOT_ALLOWED);
  expect(brokenResponse.status).toBe(HttpStatusCode.BAD_REQUEST);
  expect(invalidResponse.status).toBe(HttpStatusCode.BAD_REQUEST);
});
