import { afterEach, expect, test, vi } from 'vitest';
import { getFeedbacks } from '#source/feedback-repository.ts';
import { HttpStatusCode } from '#source/http-status-code.ts';

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

test('loads feedback records from the API', async () => {
  const feedbacks = [
    {
      city: 'Aracaju',
      countryDivision: 'SE',
      name: 'Customer',
      productName: 'Box',
      quantity: 12,
      rating: 5,
      text: 'Excellent experience.',
    },
  ];
  const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(Response.json({ feedbacks }));
  vi.stubGlobal('fetch', fetchMock);
  await expect(getFeedbacks()).resolves.toEqual(feedbacks);
  const [[address] = []] = fetchMock.mock.calls;
  expect(address).toBe('/api/feedbacks');
});

test('shows no feedback when the API fails', async () => {
  const fetchMock = vi
    .fn<typeof fetch>()
    .mockResolvedValueOnce(new Response(null, { status: HttpStatusCode.SERVICE_DOWN }))
    .mockResolvedValueOnce(Response.json('unexpected'))
    .mockRejectedValueOnce(new TypeError('The network is offline.'));
  vi.stubGlobal('fetch', fetchMock);
  await expect(getFeedbacks()).resolves.toEqual([]);
  await expect(getFeedbacks()).resolves.toEqual([]);
  await expect(getFeedbacks()).resolves.toEqual([]);
});
