import type { ProductPieceMix } from "#source/product-repository.ts";

export type MixPart = ProductPieceMix["parts"] extends readonly (infer Part)[] | undefined
  ? Part
  : never;

export function splitLargestRemainder(quantity: number, mix: ProductPieceMix): number[] {
  const parts = mix.parts ?? [];
  const referenceTotal = mix.referenceTotal ?? 0;
  if (parts.length === 0 || referenceTotal <= 0) {
    return [];
  }
  const ideals = parts.map((part) => (quantity * part.weight) / referenceTotal);
  const floors = ideals.map((value) => Math.floor(value));
  const remainder = quantity - floors.reduce((sum, value) => sum + value, 0);
  const order = ideals
    .map((value, index) => ({ fraction: value - (floors[index] ?? 0), index }))
    .sort((left, right) => {
      if (right.fraction !== left.fraction) {
        return right.fraction - left.fraction;
      }
      return left.index - right.index;
    });
  const counts = [...floors];
  for (const winner of order.slice(0, remainder)) {
    const bucket = counts[winner.index] ?? 0;
    counts[winner.index] = bucket + 1;
  }
  return counts;
}

export function formatMixDivision(
  quantity: number,
  mix: ProductPieceMix,
  comma: string,
  lastJoin: string,
): string {
  const parts = mix.parts ?? [];
  const counts = splitLargestRemainder(quantity, mix);
  const segments = parts.map((part, index) => {
    const count = counts[index] ?? 0;
    const label = count === 1 ? part.singularName : part.pluralName;
    return `${count} ${label}`;
  });
  if (segments.length === 1) {
    return segments[0] ?? "";
  }
  const head = segments.slice(0, -1).join(comma);
  const last = segments[segments.length - 1] ?? "";
  return `${head}${lastJoin}${last}`;
}

export function easyAssemblyDivision(quantity: number, mix: ProductPieceMix): string {
  const text = mix.assemblyText;
  if (!text) {
    return "";
  }
  return text.replace("{quantity}", String(quantity));
}
