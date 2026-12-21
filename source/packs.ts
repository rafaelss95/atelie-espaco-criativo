const SMALLEST_PACK_QUANTITY = 10;
const MEDIUM_PACK_QUANTITY = 25;
const LARGE_PACK_QUANTITY = 50;
const BULK_PACK_QUANTITY = 100;
const packs = [
  SMALLEST_PACK_QUANTITY,
  MEDIUM_PACK_QUANTITY,
  LARGE_PACK_QUANTITY,
  BULK_PACK_QUANTITY,
] as const;

export enum PackStep {
  DOWN = 'down',
  UP = 'up',
}

export function packQuantities(): ReadonlyArray<number> {
  return packs;
}

export function packQuantity(units: string): PackQuantity {
  const value = Number(units);
  return packs.find((pack) => pack === value) ?? SMALLEST_PACK_QUANTITY;
}

export function steppedPackQuantity(units: string, step: PackStep): number | null {
  const index = packs.indexOf(packQuantity(units));
  switch (step) {
    case PackStep.DOWN:
      return packs[index - 1] ?? null;
    case PackStep.UP:
      return packs[index + 1] ?? null;
  }
}

export function smallestPackQuantity(): number {
  return SMALLEST_PACK_QUANTITY;
}

type PackQuantity = (typeof packs)[number];
