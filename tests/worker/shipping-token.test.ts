import { expect, test } from 'vitest';
import { HttpStatusCode } from '#source/http-status-code.ts';
import { ShippingTokenStore } from '#worker';

test('keeps the store of the shipping token without an answer', () => {
  expect(new ShippingTokenStore().fetch().status).toBe(HttpStatusCode.NOT_FOUND);
});
