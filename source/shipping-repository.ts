import { getApiList, hasNumbers, hasTexts, isPayload } from '#source/api-payload.ts';

const MINIMUM_SHIPPING_PRICE_IN_REAIS = 0;

function estimateFromProviderQuotes(
  request: ShippingRequest,
  payload: unknown,
  regions: ReadonlyArray<PostalRegionBand>,
): ShippingEstimate | null {
  if (!Array.isArray(payload)) {
    return null;
  }
  const postalCode = Number(request.destinationPostalCode);
  const band = regions.find(
    (entry) => postalCode >= entry.minimumPostalCode && postalCode <= entry.maximumPostalCode,
  );
  if (band == null) {
    return null;
  }
  const prices = quotedPrices(payload);
  if (prices.length === 0) {
    return null;
  }
  return { highInReais: Math.max(...prices), lowInReais: Math.min(...prices), region: band.label };
}

export async function getShippingEstimate(
  request: ShippingRequest,
): Promise<ShippingEstimate | null> {
  const [quotes, regions] = await Promise.all([
    getProviderQuotes(request),
    getApiList('/api/shipping-regions', 'regions', isPostalRegionBand),
  ]);
  return regions == null ? null : estimateFromProviderQuotes(request, quotes, regions);
}

async function getProviderQuotes(request: ShippingRequest): Promise<unknown> {
  try {
    const response = await fetch('/api/shipping-quotes', {
      body: JSON.stringify(request),
      headers: { 'Content-Type': 'application/json' },
      method: 'POST',
    });
    return response.ok ? await response.json() : null;
  } catch {
    return null;
  }
}

function isPostalRegionBand(value: unknown): value is PostalRegionBand {
  return (
    isPayload(value) &&
    hasTexts(value, ['id', 'label']) &&
    hasNumbers(value, ['maximumPostalCode', 'minimumPostalCode'])
  );
}

function quotedPrices(quotes: ReadonlyArray<unknown>): ReadonlyArray<number> {
  const prices: number[] = [];
  for (const quote of quotes) {
    const price = isPayload(quote) ? Number(quote.custom_price ?? quote.price) : Number.NaN;
    if (Number.isFinite(price) && price > MINIMUM_SHIPPING_PRICE_IN_REAIS) {
      prices.push(price);
    }
  }
  return prices;
}

type PostalRegionBand = {
  id: string;
  label: string;
  maximumPostalCode: number;
  minimumPostalCode: number;
};

export type ShippingEstimate = { highInReais: number; lowInReais: number; region: string };

export type ShippingProduct = { productId: string; quantity: number };

export type ShippingRequest = {
  destinationPostalCode: string;
  products: ReadonlyArray<ShippingProduct>;
};
