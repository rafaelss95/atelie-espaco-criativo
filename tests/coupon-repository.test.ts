import { afterEach, expect, test, vi } from 'vitest';
import { getCoupon } from '#source/coupon-repository.ts';
import { OfflineError } from '#tests/errors/offline-error.ts';

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

test('returns normalized coupon data and null for an unknown coupon', async () => {
  const fetchMock = vi
    .fn<typeof fetch>()
    .mockResolvedValueOnce(Response.json({ coupon: { code: 'BEMVINDO', discountPercentage: 5 } }))
    .mockResolvedValueOnce(Response.json({ coupon: null }));
  vi.stubGlobal('fetch', fetchMock);
  await expect(getCoupon(' bem-vindo ')).resolves.toEqual({
    code: 'BEMVINDO',
    discountPercentage: 5,
  });
  const [[address, options] = []] = fetchMock.mock.calls;
  expect(address).toBe('/api/coupons');
  expect(options?.body).toBe(JSON.stringify({ code: 'BEMVINDO' }));
  await expect(getCoupon('DESCONHECIDO')).resolves.toBeNull();
});

test('handles blank coupon codes, invalid API responses, and request failures', async () => {
  const fetchMock = vi
    .fn<typeof fetch>()
    .mockResolvedValueOnce(Response.json({ coupon: { code: 'BAD', discountPercentage: 101 } }))
    .mockResolvedValueOnce(new Response('{}', { status: 503 }))
    .mockRejectedValueOnce(new OfflineError());
  vi.stubGlobal('fetch', fetchMock);
  await expect(getCoupon('---')).resolves.toBeNull();
  expect(fetchMock).not.toHaveBeenCalled();
  await expect(getCoupon('BAD')).resolves.toBeNull();
  await expect(getCoupon('OFFLINE')).resolves.toBeNull();
  await expect(getCoupon('FAILED')).resolves.toBeNull();
});
