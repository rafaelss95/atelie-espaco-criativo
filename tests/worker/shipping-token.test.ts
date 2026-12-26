import { expect, test } from 'vitest';
import { HttpStatusCode } from '#source/http-status-code';
import { ShippingTokenStore } from '#worker';

test('keeps the shipping token store without an answer', () => {
  expect(new ShippingTokenStore().fetch().status).toBe(HttpStatusCode.NOT_FOUND);
});
