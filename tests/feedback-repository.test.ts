import { afterEach, expect, test, vi } from 'vitest';
import { getFeedbacks } from '#source/feedback-repository.ts';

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
