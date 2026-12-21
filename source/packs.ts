const PACK_QUANTITIES = [10, 25, 50, 100] as const;
const [SMALLEST_PACK_QUANTITY] = PACK_QUANTITIES;

export enum PackStep {
  DOWN = 'down',
  UP = 'up',
}

export function packQuantities(): ReadonlyArray<number> {
  return PACK_QUANTITIES;
}

export function packQuantity(units: string): number {
  const value = Number(units);
  return PACK_QUANTITIES.find((quantity) => quantity === value) ?? SMALLEST_PACK_QUANTITY;
}

export function steppedPackQuantity(units: string, step: PackStep): number | null {
  const index = PACK_QUANTITIES.indexOf(packQuantity(units) as (typeof PACK_QUANTITIES)[number]);
  const next = PACK_QUANTITIES[step === PackStep.UP ? index + 1 : index - 1];
  return next ?? null;
}

export function smallestPackQuantity(): number {
  return SMALLEST_PACK_QUANTITY;
}
