export type ShippingEstimate = {
  highInReais: number;
  lowInReais: number;
  region: string;
};

export type ShippingProduct = {
  productId: string;
  quantity: number;
};

type PostalRegionBand = {
  id: string;
  label: string;
  maximumPostalCode: number;
  minimumPostalCode: number;
};

type PostalRegionApiPayload = {
  regions?: unknown;
};

type PostalRegionApiRecords = {
  regions: unknown[];
};

export type ShippingRequest = {
  destinationPostalCode: string;
  products: readonly ShippingProduct[];
};

type MelhorEnvioQuote = {
  custom_price?: number | string;
  price?: number | string;
};

const MINIMUM_SHIPPING_PRICE_IN_REAIS = 0;
function estimateFromProviderQuotes(
  request: ShippingRequest,
  payload: unknown,
  regions: readonly PostalRegionBand[],
): ShippingEstimate | null {
  if (!Array.isArray(payload)) {
    return null;
  }
  const postalCode = Number(request.destinationPostalCode);
  const band = regions.find(
    (entry) => postalCode >= entry.minimumPostalCode && postalCode <= entry.maximumPostalCode,
  );
  if (!band) {
    return null;
  }
  const prices = payload
    .filter((quote): quote is MelhorEnvioQuote => typeof quote === "object" && quote !== null)
    .map((quote) => Number(quote.custom_price ?? quote.price))
    .filter((price) => Number.isFinite(price) && price > MINIMUM_SHIPPING_PRICE_IN_REAIS);
  if (prices.length === 0) {
    return null;
  }
  return {
    highInReais: Math.max(...prices),
    lowInReais: Math.min(...prices),
    region: band.label,
  };
}

export async function getShippingEstimate(
  request: ShippingRequest,
): Promise<ShippingEstimate | null> {
  try {
    const [quoteResponse, regionResponse] = await Promise.all([
      fetch("/api/shipping-quotes", {
        body: JSON.stringify(request),
        headers: { "Content-Type": "application/json" },
        method: "POST",
      }),
      fetch("/api/shipping-regions", { headers: { Accept: "application/json" } }),
    ]);
    if (!quoteResponse.ok || !regionResponse.ok) {
      return null;
    }
    const [payload, regionPayload] = await Promise.all([
      quoteResponse.json(),
      regionResponse.json(),
    ]);
    if (
      typeof regionPayload !== "object" ||
      regionPayload === null ||
      !("regions" in regionPayload) ||
      !Array.isArray(regionPayload.regions)
    ) {
      return null;
    }
    const regionPayloadRecord = regionPayload as PostalRegionApiPayload;
    if (!Array.isArray(regionPayloadRecord.regions)) {
      return null;
    }
    const regionRecords = (regionPayloadRecord as PostalRegionApiRecords).regions;
    const regions = regionRecords.filter((region): region is PostalRegionBand => {
      if (typeof region !== "object" || region === null) {
        return false;
      }
      const band = region as Partial<PostalRegionBand>;
      return (
        typeof band.id === "string" &&
        typeof band.label === "string" &&
        typeof band.minimumPostalCode === "number" &&
        typeof band.maximumPostalCode === "number"
      );
    });
    return estimateFromProviderQuotes(request, payload, regions);
  } catch {
    return null;
  }
}
