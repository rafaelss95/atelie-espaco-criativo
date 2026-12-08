import { simulateApiRequest } from "#source/api.ts";
import { HttpStatusCode } from "#source/http-status-code.ts";
import { productShippingDataById } from "#source/product-repository.ts";

export type ShippingEstimate = {
  highInReais: number;
  lowInReais: number;
  region: ShippingRegion;
};

export type ShippingProduct = {
  productId: string;
  quantity: number;
};

export enum ShippingRegion {
  BAHIA = "BAHIA",
  CENTRAL_WEST = "CENTRAL_WEST",
  MINAS_GERAIS = "MINAS_GERAIS",
  NORTHEAST_COAST = "NORTHEAST_COAST",
  NORTH_NORTHEAST = "NORTH_NORTHEAST",
  PARANA_SANTA_CATARINA = "PARANA_SANTA_CATARINA",
  RIO_ESPIRITO_SANTO = "RIO_ESPIRITO_SANTO",
  RIO_GRANDE_DO_SUL = "RIO_GRANDE_DO_SUL",
  SAO_PAULO = "SAO_PAULO",
  SERGIPE = "SERGIPE",
}

type ShippingBand = {
  highInReais: number;
  lowInReais: number;
  maximumPostalCode: number;
  minimumPostalCode: number;
  region: ShippingRegion;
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
const MINIMUM_SHIPPING_PRODUCT_QUANTITY = 1;
const inlineShippingBands: readonly ShippingBand[] = [
  {
    highInReais: 46,
    lowInReais: 26,
    maximumPostalCode: 48_999_999,
    minimumPostalCode: 40_000_000,
    region: ShippingRegion.BAHIA,
  },
  {
    highInReais: 64,
    lowInReais: 36,
    maximumPostalCode: 79_999_999,
    minimumPostalCode: 70_000_000,
    region: ShippingRegion.CENTRAL_WEST,
  },
  {
    highInReais: 60,
    lowInReais: 34,
    maximumPostalCode: 39_999_999,
    minimumPostalCode: 30_000_000,
    region: ShippingRegion.MINAS_GERAIS,
  },
  {
    highInReais: 52,
    lowInReais: 30,
    maximumPostalCode: 59_999_999,
    minimumPostalCode: 50_000_000,
    region: ShippingRegion.NORTHEAST_COAST,
  },
  {
    highInReais: 64,
    lowInReais: 36,
    maximumPostalCode: 69_999_999,
    minimumPostalCode: 60_000_000,
    region: ShippingRegion.NORTH_NORTHEAST,
  },
  {
    highInReais: 70,
    lowInReais: 40,
    maximumPostalCode: 89_999_999,
    minimumPostalCode: 80_000_000,
    region: ShippingRegion.PARANA_SANTA_CATARINA,
  },
  {
    highInReais: 62,
    lowInReais: 36,
    maximumPostalCode: 29_999_999,
    minimumPostalCode: 20_000_000,
    region: ShippingRegion.RIO_ESPIRITO_SANTO,
  },
  {
    highInReais: 74,
    lowInReais: 42,
    maximumPostalCode: 99_999_999,
    minimumPostalCode: 90_000_000,
    region: ShippingRegion.RIO_GRANDE_DO_SUL,
  },
  {
    highInReais: 68,
    lowInReais: 38,
    maximumPostalCode: 19_999_999,
    minimumPostalCode: 1_000_000,
    region: ShippingRegion.SAO_PAULO,
  },
  {
    highInReais: 36,
    lowInReais: 20,
    maximumPostalCode: 49_999_999,
    minimumPostalCode: 49_000_000,
    region: ShippingRegion.SERGIPE,
  },
];

function inlineShippingApi(request: ShippingRequest): ShippingEstimate | null {
  const postalCode = Number(request.destinationPostalCode);
  const band = inlineShippingBands.find(
    (entry) => postalCode >= entry.minimumPostalCode && postalCode <= entry.maximumPostalCode,
  );
  const hasInvalidProduct = request.products.some((product) => {
    const hasProductRecord = Object.hasOwn(productShippingDataById, product.productId);
    return !hasProductRecord || product.quantity < MINIMUM_SHIPPING_PRODUCT_QUANTITY;
  });
  if (!band || request.products.length === 0 || hasInvalidProduct) {
    return null;
  }
  return {
    highInReais: band.highInReais,
    lowInReais: band.lowInReais,
    region: band.region,
  };
}

function estimateFromProviderQuotes(
  request: ShippingRequest,
  payload: unknown,
): ShippingEstimate | null {
  if (!Array.isArray(payload)) {
    return null;
  }
  const postalCode = Number(request.destinationPostalCode);
  const band = inlineShippingBands.find(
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
    region: band.region,
  };
}

export async function getShippingEstimate(
  request: ShippingRequest,
): Promise<ShippingEstimate | null> {
  try {
    const response = await fetch("/api/shipping-quotes", {
      body: JSON.stringify(request),
      headers: { "Content-Type": "application/json" },
      method: "POST",
    });
    if (response.status === HttpStatusCode.NOT_FOUND) {
      return simulateApiRequest(inlineShippingApi(request));
    }
    const payload: unknown = await response.json();
    if (
      response.status === HttpStatusCode.SERVICE_UNAVAILABLE &&
      typeof payload === "object" &&
      payload !== null &&
      "error" in payload &&
      payload.error === "shipping_not_configured"
    ) {
      return simulateApiRequest(inlineShippingApi(request));
    }
    if (!response.ok) {
      return null;
    }
    return estimateFromProviderQuotes(request, payload);
  } catch {
    return simulateApiRequest(inlineShippingApi(request));
  }
}
