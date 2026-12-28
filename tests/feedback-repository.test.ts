import { afterEach, expect, test, vi } from 'vitest';
import { getFeedbacks } from '#source/feedback-repository';
import { HttpStatusCode } from '#source/http-status-code';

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
      rating: 5,
      text: 'Excellent experience.',
    },
    {
      city: null,
      countryDivision: null,
      name: 'Customer',
      productName: null,
      rating: 5,
      text: 'Excellent experience.',
    },
  ];
  const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(Response.json({ feedbacks }));
  vi.stubGlobal('fetch', fetchMock);
  await expect(getFeedbacks()).resolves.toStrictEqual(feedbacks);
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
  await expect(getFeedbacks()).resolves.toStrictEqual([]);
  await expect(getFeedbacks()).resolves.toStrictEqual([]);
  await expect(getFeedbacks()).resolves.toStrictEqual([]);
});
