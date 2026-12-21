const SMALLEST_PACK_QUANTITY = 10;
const MEDIUM_PACK_QUANTITY = 25;
const LARGE_PACK_QUANTITY = 50;
const BULK_PACK_QUANTITY = 100;
const packs: ReadonlyArray<number> = [
  SMALLEST_PACK_QUANTITY,
  MEDIUM_PACK_QUANTITY,
  LARGE_PACK_QUANTITY,
  BULK_PACK_QUANTITY,
];

export enum PackStep {
  DOWN = 'down',
  UP = 'up',
}

export function packQuantities(): ReadonlyArray<number> {
  return packs;
}

export function packQuantity(units: string): number {
  const value = Number(units);
  return packs.includes(value) ? value : SMALLEST_PACK_QUANTITY;
}

export function steppedPackQuantity(units: string, step: PackStep): number | null {
  const index = packs.indexOf(packQuantity(units));
  const next = packs[step === PackStep.UP ? index + 1 : index - 1];
  return next ?? null;
}

export function smallestPackQuantity(): number {
  return SMALLEST_PACK_QUANTITY;
}
