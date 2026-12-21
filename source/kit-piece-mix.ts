import type { ProductPieceMix } from '#source/product-repository.ts';

const QUANTITY_PLACEHOLDER = '{quantity}';
const listFormat = new Intl.ListFormat('pt-BR', { style: 'long', type: 'conjunction' });

export function mixDivision(quantity: number, mix: ProductPieceMix): string | null {
  if (mix.kind === 'easy-assembly') {
    return assemblyDivision(quantity, mix);
  }
  const parts = mix.parts ?? [];
  const counts = splitLargestRemainder(quantity, mix);
  const segments: Array<string> = [];
  for (const [index, part] of parts.entries()) {
    const count = counts[index];
    if (count == null) {
      continue;
    }
    segments.push(`${String(count)} ${count === 1 ? part.singularName : part.pluralName}`);
  }
  return segments.length === 0 ? null : listFormat.format(segments);
}

export function splitLargestRemainder(
  quantity: number,
  mix: ProductPieceMix,
): ReadonlyArray<number> {
  const parts = mix.parts ?? [];
  const referenceTotal = mix.referenceTotal ?? 0;
  if (parts.length === 0 || referenceTotal <= 0) {
    return [];
  }
  const shares = parts.map((part, index) => {
    const ideal = (quantity * part.weight) / referenceTotal;
    return { count: Math.floor(ideal), fraction: ideal - Math.floor(ideal), index };
  });
  const remainder = quantity - shares.reduce((accumulator, share) => accumulator + share.count, 0);
  const winners = shares
    .toSorted((one, other) => other.fraction - one.fraction || one.index - other.index)
    .slice(0, remainder);
  for (const winner of winners) {
    winner.count += 1;
  }
  return shares.map((share) => share.count);
}

function assemblyDivision(quantity: number, mix: ProductPieceMix): string | null {
  const text = mix.assemblyText ?? '';
  return text.length === 0 ? null : text.replace(QUANTITY_PLACEHOLDER, String(quantity));
}
